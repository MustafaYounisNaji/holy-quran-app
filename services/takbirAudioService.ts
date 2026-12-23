const TAKBIR_AUDIO_SRC = '/audio/takbir.mp3';

type PlaybackListener = (isPlaying: boolean) => void;

let takbirAudio: HTMLAudioElement | null = null;
let currentIsPlaying = false;
let audioUnlocked = false;
let unlockingInProgress = false;
const listeners = new Set<PlaybackListener>();

const notifyListeners = (playing: boolean) => {
  currentIsPlaying = playing;
  listeners.forEach((cb) => {
    try {
      cb(playing);
    } catch {
      // Ignore subscriber errors
    }
  });
};

const getOrCreateAudio = (): HTMLAudioElement => {
  if (!takbirAudio) {
    takbirAudio = new Audio(TAKBIR_AUDIO_SRC);
    takbirAudio.preload = 'auto';
    takbirAudio.addEventListener('play', () => {
      if (!takbirAudio?.muted) notifyListeners(true);
    });
    takbirAudio.addEventListener('pause', () => {
      if (!takbirAudio?.muted) notifyListeners(false);
    });
    takbirAudio.addEventListener('ended', () => {
      if (takbirAudio) takbirAudio.currentTime = 0;
      notifyListeners(false);
    });
    takbirAudio.addEventListener('error', () => notifyListeners(false));
  }
  return takbirAudio;
};

/**
 * Unlocks the Takbir HTMLAudioElement on the first user tap so mobile browsers
 * (Samsung Browser, Chrome Android, Safari) allow scheduled playback at prayer time.
 */
export const unlockTakbirAudio = async (): Promise<boolean> => {
  if (audioUnlocked) return true;
  if (unlockingInProgress || currentIsPlaying) return audioUnlocked;
  unlockingInProgress = true;
  try {
    const audio = getOrCreateAudio();
    const prevMuted = audio.muted;
    const prevVolume = audio.volume;
    audio.muted = true;
    audio.volume = 0;
    await audio.play();
    audio.pause();
    audio.currentTime = 0;
    audio.muted = prevMuted;
    audio.volume = prevVolume;
    audioUnlocked = true;
    return true;
  } catch {
    return false;
  } finally {
    unlockingInProgress = false;
  }
};

export const isTakbirAudioUnlocked = (): boolean => audioUnlocked;

export const subscribeTakbirPlayback = (listener: PlaybackListener): (() => void) => {
  listeners.add(listener);
  listener(currentIsPlaying);
  return () => {
    listeners.delete(listener);
  };
};

export const isTakbirPlaying = (): boolean => currentIsPlaying;

export const setTakbirVolume = (volume: number): void => {
  const safe = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.7));
  if (takbirAudio) {
    takbirAudio.volume = safe;
  }
};

export const playTakbir = async (
  volume: number
): Promise<{ played: boolean; blocked: boolean }> => {
  const safeVolume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.7));
  if (safeVolume <= 0) {
    return { played: false, blocked: false };
  }

  try {
    const audio = getOrCreateAudio();
    audio.muted = false;
    audio.volume = safeVolume;
    audio.currentTime = 0;
    await audio.play();
    audioUnlocked = true;
    return { played: true, blocked: false };
  } catch (err: any) {
    const isBlocked =
      err?.name === 'NotAllowedError' ||
      String(err?.message || '').toLowerCase().includes('not allowed') ||
      String(err?.message || '').toLowerCase().includes('interact');
    notifyListeners(false);
    return { played: false, blocked: isBlocked };
  }
};

export const stopTakbir = (): void => {
  if (!takbirAudio) return;
  try {
    takbirAudio.pause();
    takbirAudio.currentTime = 0;
    takbirAudio.muted = false;
  } catch {
    // Ignore pause errors
  }
  notifyListeners(false);
};

export const getBrowserNotificationPermission = (): NotificationPermission | 'unsupported' => {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
};

export const requestBrowserNotificationPermission = async (): Promise<
  NotificationPermission | 'unsupported'
> => {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
};

export interface BrowserNotificationResult {
  shown: boolean;
  reason?: 'unsupported' | 'denied' | 'default' | 'error';
}

type ExtendedNotificationOptions = NotificationOptions & {
  vibrate?: number[];
  renotify?: boolean;
};

export const showBrowserPrayerNotification = async ({
  prayerLabel,
  time12,
  locationName,
  waqfLabel,
  silent = false,
}: {
  prayerLabel: string;
  time12: string;
  locationName: string;
  waqfLabel: string;
  silent?: boolean;
}): Promise<BrowserNotificationResult> => {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return { shown: false, reason: 'unsupported' };
  }
  if (Notification.permission === 'denied') {
    return { shown: false, reason: 'denied' };
  }
  if (Notification.permission !== 'granted') {
    return { shown: false, reason: 'default' };
  }

  const title = `الله أكبر · حان وقت صلاة ${prayerLabel}`;
  const body = `${time12} · ${locationName} (${waqfLabel})`;
  const options: ExtendedNotificationOptions = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: `prayer-${prayerLabel}-${time12}`,
    renotify: true,
    requireInteraction: true,
    vibrate: [300, 150, 300, 150, 400],
    dir: 'rtl',
    lang: 'ar',
    silent,
  };

  try {
    if ('serviceWorker' in navigator) {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1200)),
        ]);
      }
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, options);
        return { shown: true };
      }
    }
    new Notification(title, options);
    return { shown: true };
  } catch {
    return { shown: false, reason: 'error' };
  }
};

