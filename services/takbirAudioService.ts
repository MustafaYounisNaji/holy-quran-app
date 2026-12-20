const TAKBIR_AUDIO_SRC = '/audio/takbir.mp3';

type PlaybackListener = (isPlaying: boolean) => void;

let takbirAudio: HTMLAudioElement | null = null;
let currentIsPlaying = false;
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
    takbirAudio.preload = 'metadata';
    takbirAudio.addEventListener('play', () => notifyListeners(true));
    takbirAudio.addEventListener('pause', () => notifyListeners(false));
    takbirAudio.addEventListener('ended', () => {
      if (takbirAudio) takbirAudio.currentTime = 0;
      notifyListeners(false);
    });
    takbirAudio.addEventListener('error', () => notifyListeners(false));
  }
  return takbirAudio;
};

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
    audio.volume = safeVolume;
    audio.currentTime = 0;
    await audio.play();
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

export const showBrowserPrayerNotification = async ({
  prayerLabel,
  time12,
  locationName,
  waqfLabel,
}: {
  prayerLabel: string;
  time12: string;
  locationName: string;
  waqfLabel: string;
}): Promise<void> => {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;

  const title = `الله أكبر · حان وقت صلاة ${prayerLabel}`;
  const body = `${time12} · ${locationName} (${waqfLabel})`;
  const options: NotificationOptions = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: `prayer-${prayerLabel}`,
    dir: 'rtl',
    lang: 'ar',
    silent: true, // Audio is handled by Takbir player with user volume control
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    // Fallback ignored if browser blocks notifications inside iframe
  }
};
