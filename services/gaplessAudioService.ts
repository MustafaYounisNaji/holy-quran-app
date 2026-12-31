export interface TrimmedAyahAudio {
  key: string;
  buffer: AudioBuffer;
  startOffset: number;
  trimmedDuration: number;
}

interface ScheduledNodeEntry {
  key: string;
  ayahNumber: number;
  trimmed: TrimmedAyahAudio;
  source: AudioBufferSourceNode;
  gain: GainNode;
  startAtCtxTime: number;
  startOffset: number;
  durationOnTimeline: number;
  playbackRate: number;
}

const MAX_CACHED_BUFFERS = 20;
const RMS_WINDOW_SEC = 0.015; // 15ms analysis block
const SILENCE_RMS_THRESHOLD = 0.006; // ~ -44 dB: removes digital padding while preserving soft letters
const LEADING_PAD_SEC = 0.045; // 45ms breathing room before first audible sound
const TRAILING_PAD_SEC = 0.065; // 65ms breathing room after last audible sound (preserves madd/qalqalah)
const FADE_SEC = 0.008; // 8ms micro-fade to avoid any boundary click

const bufferCache = new Map<string, TrimmedAyahAudio>();
const inflightDecodes = new Map<string, Promise<TrimmedAyahAudio | null>>();

let audioCtx: AudioContext | null = null;
let silentAnchorEl: HTMLAudioElement | null = null;
let silentAnchorUrl: string | null = null;

/**
 * Generates a tiny 1-second silent PCM WAV blob used as an active media anchor
 * so Android/iOS browsers keep the Web Audio session and lock-screen MediaSession
 * controls alive continuously when the phone screen is turned off.
 */
const createSilentWavUrl = (): string => {
  const sampleRate = 8000;
  const numSamples = sampleRate; // 1 second
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  // PCM samples are already all zeros (digital silence)

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
};

export const supportsGaplessWebAudio = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.AudioContext || (window as any).webkitAudioContext);
};

export const getGaplessAudioContext = (): AudioContext | null => {
  if (!supportsGaplessWebAudio()) return null;
  if (!audioCtx || audioCtx.state === 'closed') {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new Ctx({ latencyHint: 'playback' });
  }
  return audioCtx;
};

const getSilentAnchor = (): HTMLAudioElement | null => {
  if (typeof window === 'undefined') return null;
  if (!silentAnchorEl) {
    silentAnchorUrl = createSilentWavUrl();
    silentAnchorEl = new Audio(silentAnchorUrl);
    silentAnchorEl.loop = true;
    silentAnchorEl.preload = 'auto';
    silentAnchorEl.volume = 1;
    silentAnchorEl.setAttribute('playsinline', 'true');
    silentAnchorEl.setAttribute('webkit-playsinline', 'true');
  }
  return silentAnchorEl;
};

export const startBackgroundAnchor = (): void => {
  const el = getSilentAnchor();
  if (!el) return;
  if (el.paused) {
    el.play().catch(() => {
      // Best-effort anchor; playback still proceeds on Web Audio
    });
  }
};

export const pauseBackgroundAnchor = (): void => {
  if (!silentAnchorEl) return;
  try {
    silentAnchorEl.pause();
  } catch {
    // Ignore pause errors
  }
};

export const unlockGaplessAudio = async (): Promise<boolean> => {
  const ctx = getGaplessAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx.state === 'running';
  } catch {
    return false;
  }
};

/**
 * Computes conservative leading/trailing silence trim offsets using 15ms RMS blocks
 * across all channels so dead MP3 padding is removed without clipping any Quranic sound.
 */
const computeTrimBounds = (
  buffer: AudioBuffer
): { startOffset: number; trimmedDuration: number } => {
  const sampleRate = buffer.sampleRate;
  const totalSamples = buffer.length;
  const numChannels = buffer.numberOfChannels;
  if (totalSamples === 0 || numChannels === 0 || buffer.duration < 0.35) {
    return { startOffset: 0, trimmedDuration: buffer.duration };
  }

  const windowSamples = Math.max(64, Math.floor(sampleRate * RMS_WINDOW_SEC));
  const numBlocks = Math.ceil(totalSamples / windowSamples);
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  const isBlockAudible = (blockIdx: number): boolean => {
    const start = blockIdx * windowSamples;
    const end = Math.min(totalSamples, start + windowSamples);
    const len = end - start;
    if (len <= 0) return false;
    let sumSq = 0;
    for (let c = 0; c < numChannels; c++) {
      const data = channels[c];
      for (let i = start; i < end; i++) {
        const s = data[i];
        sumSq += s * s;
      }
    }
    const rms = Math.sqrt(sumSq / (len * numChannels));
    return rms >= SILENCE_RMS_THRESHOLD;
  };

  let firstAudible = -1;
  for (let b = 0; b < numBlocks; b++) {
    if (isBlockAudible(b)) {
      firstAudible = b;
      break;
    }
  }

  if (firstAudible === -1) {
    return { startOffset: 0, trimmedDuration: buffer.duration };
  }

  let lastAudible = firstAudible;
  for (let b = numBlocks - 1; b >= firstAudible; b--) {
    if (isBlockAudible(b)) {
      lastAudible = b;
      break;
    }
  }

  const rawStartSec = (firstAudible * windowSamples) / sampleRate;
  const rawEndSec = Math.min(buffer.duration, ((lastAudible + 1) * windowSamples) / sampleRate);

  const startOffset = Math.max(0, rawStartSec - LEADING_PAD_SEC);
  const endOffset = Math.min(buffer.duration, rawEndSec + TRAILING_PAD_SEC);
  const trimmedDuration = Math.max(0.2, endOffset - startOffset);

  return { startOffset, trimmedDuration };
};

const putInCache = (entry: TrimmedAyahAudio) => {
  if (bufferCache.has(entry.key)) {
    bufferCache.delete(entry.key);
  } else if (bufferCache.size >= MAX_CACHED_BUFFERS) {
    const oldestKey = bufferCache.keys().next().value;
    if (oldestKey) bufferCache.delete(oldestKey);
  }
  bufferCache.set(entry.key, entry);
};

export const getCachedTrimmedAyah = (key: string): TrimmedAyahAudio | null => {
  const hit = bufferCache.get(key);
  if (!hit) return null;
  // Refresh LRU position
  bufferCache.delete(key);
  bufferCache.set(key, hit);
  return hit;
};

export const prepareTrimmedAyah = (
  key: string,
  urls: string[]
): Promise<TrimmedAyahAudio | null> => {
  const cached = getCachedTrimmedAyah(key);
  if (cached) return Promise.resolve(cached);

  const inflight = inflightDecodes.get(key);
  if (inflight) return inflight;

  const ctx = getGaplessAudioContext();
  if (!ctx) return Promise.resolve(null);

  const task = (async (): Promise<TrimmedAyahAudio | null> => {
    for (const url of urls) {
      try {
        const res = await fetch(url, { mode: 'cors' });
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        const { startOffset, trimmedDuration } = computeTrimBounds(decoded);
        const entry: TrimmedAyahAudio = {
          key,
          buffer: decoded,
          startOffset,
          trimmedDuration,
        };
        putInCache(entry);
        return entry;
      } catch {
        // Try next URL or fall back to HTMLAudioElement
      }
    }
    return null;
  })().finally(() => {
    inflightDecodes.delete(key);
  });

  inflightDecodes.set(key, task);
  return task;
};

export const clearGaplessBufferCache = (): void => {
  bufferCache.clear();
};

export class GaplessQuranPlayer {
  private current: ScheduledNodeEntry | null = null;
  private queued: ScheduledNodeEntry | null = null;
  private playbackRate = 1;
  private pausedOffset = 0;
  private pausedEntry: { ayahNumber: number; trimmed: TrimmedAyahAudio } | null = null;
  private isPlayingState = false;
  private isManualStop = false;
  private progressInterval: ReturnType<typeof setInterval> | null = null;

  private onAyahEnded: (ayahNumber: number, promotedQueued: boolean) => void;
  private onPositionUpdate: (position: number, duration: number, playbackRate: number) => void;

  constructor(callbacks: {
    onAyahEnded: (ayahNumber: number, promotedQueued: boolean) => void;
    onPositionUpdate: (position: number, duration: number, playbackRate: number) => void;
  }) {
    this.onAyahEnded = callbacks.onAyahEnded;
    this.onPositionUpdate = callbacks.onPositionUpdate;
  }

  private createNode(
    ctx: AudioContext,
    ayahNumber: number,
    trimmed: TrimmedAyahAudio,
    startAtCtxTime: number,
    offsetWithinTrim: number,
    rate: number
  ): ScheduledNodeEntry {
    const source = ctx.createBufferSource();
    source.buffer = trimmed.buffer;
    source.playbackRate.value = rate;

    const gain = ctx.createGain();
    const safeOffset = Math.max(0, Math.min(offsetWithinTrim, Math.max(0, trimmed.trimmedDuration - 0.05)));
    const remainingBufSec = Math.max(0.05, trimmed.trimmedDuration - safeOffset);
    const bufferStart = trimmed.startOffset + safeOffset;
    const durationOnTimeline = remainingBufSec / rate;

    // Gentle micro fade-in/out to prevent any digital click at trimmed boundaries
    const nowFadeInEnd = startAtCtxTime + Math.min(FADE_SEC, durationOnTimeline * 0.25);
    const fadeOutStart = Math.max(nowFadeInEnd, startAtCtxTime + durationOnTimeline - FADE_SEC);
    gain.gain.setValueAtTime(0.0001, startAtCtxTime);
    gain.gain.linearRampToValueAtTime(1, nowFadeInEnd);
    gain.gain.setValueAtTime(1, fadeOutStart);
    gain.gain.linearRampToValueAtTime(0.0001, startAtCtxTime + durationOnTimeline);

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(startAtCtxTime, bufferStart, remainingBufSec);

    const entry: ScheduledNodeEntry = {
      key: trimmed.key,
      ayahNumber,
      trimmed,
      source,
      gain,
      startAtCtxTime,
      startOffset: safeOffset,
      durationOnTimeline,
      playbackRate: rate,
    };

    source.onended = () => {
      if (this.isManualStop) return;
      if (this.current !== entry) return;

      const endedAyahNumber = entry.ayahNumber;
      if (this.queued) {
        const nextEntry = this.queued;
        this.queued = null;
        this.current = nextEntry;
        this.pausedEntry = null;
        this.pausedOffset = 0;
        this.isPlayingState = true;
        this.onAyahEnded(endedAyahNumber, true);
      } else {
        this.current = null;
        this.pausedEntry = null;
        this.pausedOffset = 0;
        this.stopProgressLoop();
        this.onAyahEnded(endedAyahNumber, false);
      }
    };

    return entry;
  }

  private safeStopEntry(entry: ScheduledNodeEntry | null) {
    if (!entry) return;
    try {
      entry.source.onended = null;
      entry.source.stop();
    } catch {
      // Ignore if already stopped
    }
    try {
      entry.source.disconnect();
      entry.gain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }

  private startProgressLoop() {
    this.stopProgressLoop();
    this.progressInterval = setInterval(() => {
      if (!this.current || !this.isPlayingState) return;
      const ctx = getGaplessAudioContext();
      if (!ctx) return;
      const elapsed = Math.max(0, (ctx.currentTime - this.current.startAtCtxTime) * this.current.playbackRate);
      const pos = Math.min(this.current.trimmed.trimmedDuration, this.current.startOffset + elapsed);
      this.onPositionUpdate(pos, this.current.trimmed.trimmedDuration, this.current.playbackRate);
    }, 500);
  }

  private stopProgressLoop() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  public isActive(): boolean {
    return Boolean(this.current || this.pausedEntry);
  }

  public isPlaying(): boolean {
    return this.isPlayingState;
  }

  public getCurrentAyahNumber(): number | null {
    return this.current?.ayahNumber ?? this.pausedEntry?.ayahNumber ?? null;
  }

  public getQueuedAyahNumber(): number | null {
    return this.queued?.ayahNumber ?? null;
  }

  public getCurrentKey(): string | null {
    return this.current?.key ?? this.pausedEntry?.trimmed.key ?? null;
  }

  public async playNow(
    ayahNumber: number,
    trimmed: TrimmedAyahAudio,
    rate: number,
    offsetWithinTrim = 0
  ): Promise<boolean> {
    const ctx = getGaplessAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    this.isManualStop = true;
    this.safeStopEntry(this.current);
    this.safeStopEntry(this.queued);
    this.current = null;
    this.queued = null;
    this.isManualStop = false;

    this.playbackRate = rate;
    this.pausedEntry = null;
    this.pausedOffset = 0;

    const startAt = ctx.currentTime + 0.015;
    this.current = this.createNode(ctx, ayahNumber, trimmed, startAt, offsetWithinTrim, rate);
    this.isPlayingState = true;
    startBackgroundAnchor();
    this.startProgressLoop();
    return true;
  }

  /**
   * Schedules the next ayah to start at the exact sample instant the current ayah finishes.
   * Zero gap, zero pause event, works uninterrupted while the phone screen is locked.
   */
  public queueNext(ayahNumber: number, trimmed: TrimmedAyahAudio): boolean {
    const ctx = getGaplessAudioContext();
    if (!ctx || !this.current || !this.isPlayingState) return false;
    if (this.queued && this.queued.ayahNumber === ayahNumber && this.queued.key === trimmed.key) {
      return true;
    }

    this.safeStopEntry(this.queued);
    this.queued = null;

    const endAt = this.current.startAtCtxTime + this.current.durationOnTimeline;
    if (endAt <= ctx.currentTime + 0.01) {
      return false;
    }

    this.queued = this.createNode(ctx, ayahNumber, trimmed, endAt, 0, this.playbackRate);
    return true;
  }

  public clearQueued(): void {
    this.safeStopEntry(this.queued);
    this.queued = null;
  }

  public pause(): void {
    if (!this.current) {
      this.isPlayingState = false;
      pauseBackgroundAnchor();
      this.stopProgressLoop();
      return;
    }
    const ctx = getGaplessAudioContext();
    const elapsed = ctx
      ? Math.max(0, (ctx.currentTime - this.current.startAtCtxTime) * this.current.playbackRate)
      : 0;
    this.pausedOffset = Math.min(
      Math.max(0, this.current.trimmed.trimmedDuration - 0.1),
      this.current.startOffset + elapsed
    );
    this.pausedEntry = {
      ayahNumber: this.current.ayahNumber,
      trimmed: this.current.trimmed,
    };

    this.isManualStop = true;
    this.safeStopEntry(this.current);
    this.safeStopEntry(this.queued);
    this.current = null;
    this.queued = null;
    this.isManualStop = false;
    this.isPlayingState = false;
    pauseBackgroundAnchor();
    this.stopProgressLoop();
  }

  public async resume(): Promise<boolean> {
    if (!this.pausedEntry) return false;
    return this.playNow(
      this.pausedEntry.ayahNumber,
      this.pausedEntry.trimmed,
      this.playbackRate,
      this.pausedOffset
    );
  }

  public async seekBy(deltaSec: number): Promise<boolean> {
    const ctx = getGaplessAudioContext();
    if (!ctx) return false;
    if (this.current) {
      const elapsed = Math.max(
        0,
        (ctx.currentTime - this.current.startAtCtxTime) * this.current.playbackRate
      );
      const nextPos = Math.max(
        0,
        Math.min(this.current.trimmed.trimmedDuration - 0.1, this.current.startOffset + elapsed + deltaSec)
      );
      return this.playNow(
        this.current.ayahNumber,
        this.current.trimmed,
        this.playbackRate,
        nextPos
      );
    }
    if (this.pausedEntry) {
      this.pausedOffset = Math.max(
        0,
        Math.min(this.pausedEntry.trimmed.trimmedDuration - 0.1, this.pausedOffset + deltaSec)
      );
      return true;
    }
    return false;
  }

  public setPlaybackRate(nextRate: number): void {
    const safeRate = Math.max(0.5, Math.min(2, Number.isFinite(nextRate) ? nextRate : 1));
    if (Math.abs(safeRate - this.playbackRate) < 0.001) return;
    this.playbackRate = safeRate;

    const ctx = getGaplessAudioContext();
    if (!ctx || !this.current || !this.isPlayingState) return;

    const oldCurrent = this.current;
    const oldQueued = this.queued;
    const elapsed = Math.max(
      0,
      (ctx.currentTime - oldCurrent.startAtCtxTime) * oldCurrent.playbackRate
    );
    const curOffset = Math.min(
      Math.max(0, oldCurrent.trimmed.trimmedDuration - 0.05),
      oldCurrent.startOffset + elapsed
    );

    this.isManualStop = true;
    this.safeStopEntry(oldCurrent);
    this.safeStopEntry(oldQueued);
    this.isManualStop = false;

    const startAt = ctx.currentTime + 0.01;
    this.current = this.createNode(
      ctx,
      oldCurrent.ayahNumber,
      oldCurrent.trimmed,
      startAt,
      curOffset,
      safeRate
    );

    if (oldQueued) {
      const nextEnd = this.current.startAtCtxTime + this.current.durationOnTimeline;
      this.queued = this.createNode(
        ctx,
        oldQueued.ayahNumber,
        oldQueued.trimmed,
        nextEnd,
        0,
        safeRate
      );
    } else {
      this.queued = null;
    }
  }

  public stop(): void {
    this.isManualStop = true;
    this.safeStopEntry(this.current);
    this.safeStopEntry(this.queued);
    this.current = null;
    this.queued = null;
    this.pausedEntry = null;
    this.pausedOffset = 0;
    this.isPlayingState = false;
    this.isManualStop = false;
    pauseBackgroundAnchor();
    this.stopProgressLoop();
  }
}
