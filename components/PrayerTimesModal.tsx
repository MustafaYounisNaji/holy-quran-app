import React, { useEffect, useState } from 'react';
import {
  Clock,
  LocateFixed,
  MapPin,
  Search,
  Sunrise,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Bell,
  BellOff,
  Pencil,
  RotateCcw,
  Plus,
  Minus,
  Volume2,
  Volume1,
  VolumeX,
  Play,
  Square,
} from 'lucide-react';
import {
  DEFAULT_PRAYER_OFFSETS,
  FivePrayerId,
  MAX_PRAYER_OFFSET_MINUTES,
  PRESET_PRAYER_CITIES,
  PrayerLocation,
  PrayerPrefs,
  PrayerTimeEntry,
  PrayerTimesResult,
  WaqfAuthority,
  applyPrayerOffsets,
  clampOffsetMinutes,
  computeOffsetForCustomTime,
  fetchPrayerTimes,
  formatOffsetLabel,
  getNextPrayerCountdown,
  reverseGeocodeLocation,
  searchPrayerCities,
} from '../services/prayerTimesService';
import {
  BrowserNotificationResult,
  getBrowserNotificationPermission,
  playTakbir,
  requestBrowserNotificationPermission,
  setTakbirVolume,
  stopTakbir,
} from '../services/takbirAudioService';

interface PrayerTimesModalProps {
  isOpen: boolean;
  onClose: () => void;
  prayerPrefs: PrayerPrefs;
  onChangePrayerPrefs: (next: PrayerPrefs) => void;
  isTakbirPlaying: boolean;
  onTestPrayerAlert?: (prayer: PrayerTimeEntry) => Promise<BrowserNotificationResult>;
}

export const PrayerTimesModal: React.FC<PrayerTimesModalProps> = ({
  isOpen,
  onClose,
  prayerPrefs,
  onChangePrayerPrefs,
  isTakbirPlaying,
  onTestPrayerAlert,
}) => {
  const {
    waqf,
    location,
    takbirEnabled,
    takbirVolume,
    desktopNotificationEnabled,
    prayerAlerts,
    prayerOffsets,
  } = prayerPrefs;

  const [prayerResult, setPrayerResult] = useState<PrayerTimesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState<PrayerLocation[]>([]);
  const [searchingCities, setSearchingCities] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [editingPrayerId, setEditingPrayerId] = useState<FivePrayerId | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => getBrowserNotificationPermission()
  );
  const [now, setNow] = useState(() => new Date());

  const updatePrefs = (partial: Partial<PrayerPrefs>) => {
    onChangePrayerPrefs({ ...prayerPrefs, ...partial });
  };

  useEffect(() => {
    if (isOpen) {
      setNotifPermission(getBrowserNotificationPermission());
      setNotifFeedback(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const loadTimes = async (loc: PrayerLocation, authority: WaqfAuthority) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPrayerTimes({
        latitude: loc.latitude,
        longitude: loc.longitude,
        waqf: authority,
      });
      setPrayerResult(result);
    } catch (err: any) {
      setError(
        typeof err?.message === 'string'
          ? err.message
          : 'تعذر جلب أوقات الصلاة، يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    loadTimes(location, waqf);
  }, [isOpen, location, waqf]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = cityQuery.trim();
    if (trimmed.length < 2) {
      setCityResults([]);
      setSearchingCities(false);
      return;
    }

    let cancelled = false;
    setSearchingCities(true);
    const timer = setTimeout(async () => {
      const found = await searchPrayerCities(trimmed);
      if (!cancelled) {
        setCityResults(found);
        setSearchingCities(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cityQuery, isOpen]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setLocationError('متصفحك لا يدعم تحديد الموقع الجغرافي تلقائياً.');
      return;
    }
    setLocatingGps(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const detected = await reverseGeocodeLocation(
          pos.coords.latitude,
          pos.coords.longitude
        );
        updatePrefs({ location: detected });
        setCityQuery('');
        setCityResults([]);
        setLocatingGps(false);
      },
      (geoErr) => {
        setLocatingGps(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError('تم رفض إذن الموقع. يمكنك اختيار المدينة من القائمة أو البحث عنها.');
        } else {
          setLocationError('تعذر تحديد الموقع حالياً. يمكنك اختيار المدينة يدوياً.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  };

  const handleSelectCity = (loc: PrayerLocation) => {
    updatePrefs({ location: loc });
    setLocationError(null);
    setCityQuery('');
    setCityResults([]);
  };

  const handleVolumeChange = (nextVolume: number) => {
    const safe = Math.max(0, Math.min(1, nextVolume));
    setTakbirVolume(safe);
    updatePrefs({ takbirVolume: safe });
  };

  const handleToggleTakbir = () => {
    const next = !takbirEnabled;
    if (!next && isTakbirPlaying) {
      stopTakbir();
    }
    updatePrefs({ takbirEnabled: next });
  };

  const handlePreviewTakbir = async () => {
    if (isTakbirPlaying) {
      stopTakbir();
      return;
    }
    if (takbirVolume <= 0) {
      setNotifFeedback('ارفع مستوى الصوت أولاً لسماع التكبير.');
      return;
    }
    setNotifFeedback(null);
    const res = await playTakbir(takbirVolume);
    if (!res.played) {
      setNotifFeedback('تعذر تشغيل صوت التكبير في المتصفح حالياً.');
    }
  };

  const handleToggleBrowserNotification = async () => {
    if (desktopNotificationEnabled && notifPermission === 'granted') {
      updatePrefs({ desktopNotificationEnabled: false });
      setNotifFeedback('تم إيقاف إشعارات المتصفح.');
      return;
    }
    const perm = await requestBrowserNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      updatePrefs({ desktopNotificationEnabled: true });
      setNotifFeedback('تم تفعيل إشعارات المتصفح بنجاح. يمكنك تجربتها بالزر أدناه.');
    } else if (perm === 'denied') {
      updatePrefs({ desktopNotificationEnabled: false });
      setNotifFeedback(
        'إذن الإشعارات مرفوض من المتصفح. افتح إعدادات الموقع في المتصفح واسمح بالإشعارات.'
      );
    } else {
      setNotifFeedback('متصفحك لا يدعم إشعارات سطح المكتب هنا.');
    }
  };

  const handleFullTestAlert = async () => {
    const sample =
      countdown?.nextPrayer ||
      displayedPrayers[0] || {
        id: 'Dhuhr' as FivePrayerId,
        order: 2,
        label: 'الظهر',
        time24: '12:00',
        time12: '12:00 م',
        minutesFromMidnight: 720,
      };
    if (!onTestPrayerAlert) {
      await handlePreviewTakbir();
      return;
    }
    setNotifFeedback(null);
    const notifRes = await onTestPrayerAlert(sample);
    if (notifRes.shown) {
      setNotifFeedback('تم إرسال إشعار تجريبي وتشغيل التكبير — إذا ظهر لديك فالإشعارات جاهزة.');
    } else if (notifRes.reason === 'denied') {
      setNotifFeedback(
        'تم تشغيل التنبيه داخل التطبيق فقط لأن إذن إشعارات المتصفح مرفوض في إعدادات هاتفك.'
      );
    } else if (notifRes.reason === 'default') {
      setNotifFeedback(
        'تم تشغيل التنبيه داخل التطبيق فقط — اضغط «تفعيل إشعار المتصفح» ليظهر على شاشة الهاتف.'
      );
    } else {
      setNotifFeedback('تم تشغيل التنبيه داخل التطبيق مع التكبير.');
    }
  };

  const handleToggleSinglePrayerAlert = (id: FivePrayerId) => {
    const currentlyActive = takbirEnabled && Boolean(prayerAlerts[id]);
    const nextAlerts = { ...prayerAlerts, [id]: !currentlyActive };
    updatePrefs({
      takbirEnabled: !currentlyActive ? true : takbirEnabled,
      prayerAlerts: nextAlerts,
    });
  };

  const handleAdjustPrayerOffset = (id: FivePrayerId, nextOffset: number) => {
    const clamped = clampOffsetMinutes(nextOffset);
    updatePrefs({
      prayerOffsets: {
        ...prayerOffsets,
        [id]: clamped,
      },
    });
  };

  const handleResetAllOffsets = () => {
    updatePrefs({
      prayerOffsets: { ...DEFAULT_PRAYER_OFFSETS },
    });
    setEditingPrayerId(null);
  };

  if (!isOpen) return null;

  const displayedPrayers = prayerResult
    ? applyPrayerOffsets(prayerResult.prayers, prayerOffsets)
    : [];
  const hasAnyOffset = Object.values(prayerOffsets).some((v) => v !== 0);
  const enabledAlertsCount = takbirEnabled
    ? Object.values(prayerAlerts).filter(Boolean).length
    : 0;
  const countdown = displayedPrayers.length
    ? getNextPrayerCountdown(displayedPrayers, now)
    : null;
  const presetMatchIndex = PRESET_PRAYER_CITIES.findIndex(
    (c) =>
      c.name === location.name &&
      Math.abs(c.latitude - location.latitude) < 0.05 &&
      Math.abs(c.longitude - location.longitude) < 0.05
  );

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="prayer-times-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl text-slate-900 dark:text-slate-100 flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Clock size={18} />
            </div>
            <div>
              <h2 id="prayer-times-title" className="text-base font-bold leading-snug">
                أوقات الصلوات الخمس
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                حسب الموقع الجغرافي ونوع الوقف
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="إغلاق أوقات الصلاة"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Waqf Authority Two-Option Selector */}
          <div className="space-y-2">
            <div
              role="radiogroup"
              aria-label="اختر جهة حساب أوقات الصلاة"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
            >
              <button
                type="button"
                role="radio"
                aria-checked={waqf === 'sunni'}
                onClick={() => updatePrefs({ waqf: 'sunni' })}
                className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  waqf === 'sunni'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                أوقات الوقف السني
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={waqf === 'shia'}
                onClick={() => updatePrefs({ waqf: 'shia' })}
                className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  waqf === 'shia'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                أوقات الوقف الشيعي
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              {waqf === 'sunni'
                ? 'حساب الوقف السني (الفجر 18° · المغرب عند غروب الشمس · العشاء 17°)'
                : 'حساب الوقف الشيعي / الجعفري (الفجر 16° · المغرب عند ذهاب الحمرة 4° · العشاء 14°)'}
            </p>
          </div>

          {/* Location Selector */}
          <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
                <MapPin size={15} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>
                  {location.name}
                  {location.country ? ` · ${location.country}` : ''}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locatingGps}
                className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {locatingGps ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <LocateFixed size={13} />
                )}
                <span>{locatingGps ? 'جاري التحديد...' : 'تحديد موقعي'}</span>
              </button>
            </div>

            {locationError && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{locationError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Quick Preset Cities Select */}
              <select
                aria-label="اختر مدينة من القائمة"
                value={presetMatchIndex >= 0 ? String(presetMatchIndex) : ''}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  if (!Number.isNaN(idx) && PRESET_PRAYER_CITIES[idx]) {
                    handleSelectCity(PRESET_PRAYER_CITIES[idx]);
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {presetMatchIndex < 0 && (
                  <option value="">{location.name} (محدد)</option>
                )}
                {PRESET_PRAYER_CITIES.map((city, idx) => (
                  <option key={`${city.name}-${idx}`} value={idx}>
                    {city.name} - {city.country}
                  </option>
                ))}
              </select>

              {/* Search Any City */}
              <div className="relative">
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="ابحث عن أي مدينة..."
                  aria-label="ابحث عن مدينة لحساب أوقات الصلاة"
                  className="w-full pr-9 pl-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <Search
                  size={14}
                  className="absolute right-3 top-2.5 text-slate-400 pointer-events-none"
                />
                {cityQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setCityQuery('');
                      setCityResults([]);
                    }}
                    className="absolute left-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="مسح بحث المدينة"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {(searchingCities || cityResults.length > 0 || cityQuery.trim().length >= 2) && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 max-h-40 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-700/70">
                {searchingCities ? (
                  <div className="p-3 text-xs text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 size={14} className="animate-spin text-emerald-600" />
                    <span>جاري البحث عن المدينة...</span>
                  </div>
                ) : cityResults.length > 0 ? (
                  cityResults.map((item, idx) => (
                    <button
                      key={`${item.name}-${item.latitude}-${idx}`}
                      type="button"
                      onClick={() => handleSelectCity(item)}
                      className="w-full text-right px-3.5 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </span>
                      {item.country && (
                        <span className="text-slate-500 dark:text-slate-400">{item.country}</span>
                      )}
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-xs text-slate-500 text-center">
                    لم يتم العثور على مدينة مطابقة
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date, Sunrise & Next Prayer Metadata */}
          {prayerResult && !loading && !error && (
            <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-2">
                  {prayerResult.weekdayAr && <span>{prayerResult.weekdayAr}</span>}
                  {prayerResult.hijriDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {prayerResult.hijriDate}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{prayerResult.gregorianDate}</span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium tabular-nums">
                  <Sunrise size={13} />
                  <span>الشروق {prayerResult.sunrise12}</span>
                </div>
              </div>

              {countdown && (
                <div className="px-4 py-3 rounded-xl bg-emerald-700 text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                    <Clock size={16} className="shrink-0 opacity-90" />
                    <span>الصلاة القادمة: {countdown.nextPrayer.label}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap">
                    {countdown.nextPrayer.time12} · {countdown.remainingText}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Five Prayers List */}
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
              <Loader2 size={24} className="animate-spin text-emerald-600" />
              <span className="text-xs font-medium">جاري حساب أوقات الصلوات الخمس...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadTimes(location, waqf)}
                className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold inline-flex items-center gap-1 shrink-0"
              >
                <RefreshCw size={12} /> إعادة المحاولة
              </button>
            </div>
          ) : prayerResult ? (
            <div className="space-y-2" aria-label="الصلوات الخمس المفروضة">
              {displayedPrayers.map((prayer) => {
                const isNext = countdown?.nextPrayer.id === prayer.id;
                const isAlertOn = takbirEnabled && Boolean(prayerAlerts[prayer.id]);
                const offset = prayer.offsetMinutes ?? 0;
                const isEditing = editingPrayerId === prayer.id;
                const originalTime24 = prayer.originalTime24 || prayer.time24;

                return (
                  <div
                    key={prayer.id}
                    className={`rounded-xl border transition-colors overflow-hidden ${
                      isNext
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                        : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center tabular-nums shrink-0 ${
                            isNext
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {prayer.order}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                              {prayer.label}
                            </span>
                            {isNext && (
                              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                · التالية
                              </span>
                            )}
                            {offset !== 0 && (
                              <span
                                className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 tabular-nums"
                                dir="ltr"
                              >
                                {formatOffsetLabel(offset)}
                              </span>
                            )}
                          </div>
                          {offset !== 0 && prayer.originalTime12 && (
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                              التلقائي: {prayer.originalTime12}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <div className="flex flex-col items-end tabular-nums leading-tight ml-0.5">
                          <span
                            className={`text-sm sm:text-base font-bold ${
                              isNext
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {prayer.time12}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {prayer.time24}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setEditingPrayerId((prev) => (prev === prayer.id ? null : prayer.id))
                          }
                          className={`p-2 rounded-lg border transition-colors ${
                            isEditing
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : offset !== 0
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700 hover:bg-amber-100'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:text-emerald-700'
                          }`}
                          title={`تعديل وقت صلاة ${prayer.label}`}
                          aria-label={`تعديل وقت صلاة ${prayer.label}`}
                          aria-expanded={isEditing}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSinglePrayerAlert(prayer.id)}
                          className={`p-2 rounded-lg border transition-colors ${
                            isAlertOn
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-200/70'
                              : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:text-slate-700 dark:hover:text-slate-300'
                          }`}
                          title={
                            isAlertOn
                              ? `إيقاف إشعار صلاة ${prayer.label}`
                              : `تفعيل إشعار صلاة ${prayer.label}`
                          }
                          aria-label={
                            isAlertOn
                              ? `إيقاف إشعار صلاة ${prayer.label}`
                              : `تفعيل إشعار صلاة ${prayer.label}`
                          }
                          aria-pressed={isAlertOn}
                        >
                          {isAlertOn ? <Bell size={15} /> : <BellOff size={15} />}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="px-3 sm:px-4 py-3 border-t border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            تعديل وقت صلاة {prayer.label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <label
                              htmlFor={`custom-time-${prayer.id}`}
                              className="text-[11px] text-slate-500 dark:text-slate-400"
                            >
                              الوقت المخصص:
                            </label>
                            <input
                              id={`custom-time-${prayer.id}`}
                              type="time"
                              value={prayer.time24}
                              onChange={(e) => {
                                if (!e.target.value) return;
                                const nextOffset = computeOffsetForCustomTime(
                                  originalTime24,
                                  e.target.value
                                );
                                handleAdjustPrayerOffset(prayer.id, nextOffset);
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                              dir="ltr"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustPrayerOffset(prayer.id, offset - 5)}
                              disabled={offset <= -MAX_PRAYER_OFFSET_MINUTES}
                              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 tabular-nums"
                              dir="ltr"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustPrayerOffset(prayer.id, offset - 1)}
                              disabled={offset <= -MAX_PRAYER_OFFSET_MINUTES}
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                              aria-label="إنقاص دقيقة واحدة"
                              title="إنقاص دقيقة"
                            >
                              <Minus size={13} />
                            </button>
                            <span
                              className="min-w-[3.8rem] text-center text-xs font-bold text-emerald-800 dark:text-emerald-300 tabular-nums"
                              dir="ltr"
                            >
                              {formatOffsetLabel(offset)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustPrayerOffset(prayer.id, offset + 1)}
                              disabled={offset >= MAX_PRAYER_OFFSET_MINUTES}
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                              aria-label="زيادة دقيقة واحدة"
                              title="زيادة دقيقة"
                            >
                              <Plus size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustPrayerOffset(prayer.id, offset + 5)}
                              disabled={offset >= MAX_PRAYER_OFFSET_MINUTES}
                              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 tabular-nums"
                              dir="ltr"
                            >
                              +5
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAdjustPrayerOffset(prayer.id, 0)}
                            disabled={offset === 0}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 inline-flex items-center gap-1"
                          >
                            <RotateCcw size={11} />
                            <span>إعادة للتلقائي</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span>اضغط على أيقونة الجرس بجانب كل صلاة لتفعيل أو إيقاف إشعارها منفردة.</span>
                {hasAnyOffset && (
                  <button
                    type="button"
                    onClick={handleResetAllOffsets}
                    className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <RotateCcw size={11} />
                    <span>إعادة ضبط الأوقات</span>
                  </button>
                )}
              </div>
            </div>
          ) : null}

          {/* Takbir Notification & Volume Control Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Bell size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    إشعار التكبير بوقت الصلاة
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {takbirEnabled
                      ? `مفعّل لـ ${enabledAlertsCount} من 5 صلوات — يمكنك تخصيص كل صلاة من الأعلى`
                      : 'الإشعارات الصوتية متوقفة لجميع الصلوات'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={takbirEnabled}
                aria-label="تفعيل إشعار التكبير بوقت الصلاة"
                onClick={handleToggleTakbir}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  takbirEnabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    takbirEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {takbirEnabled && (
              <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                {/* Volume slider row */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      ارتفاع صوت التكبير
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {Math.round(takbirVolume * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleVolumeChange(takbirVolume > 0 ? 0 : 0.7)}
                      className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60 transition-colors shrink-0"
                      aria-label={takbirVolume > 0 ? 'كتم صوت التكبير' : 'إلغاء كتم صوت التكبير'}
                      title={takbirVolume > 0 ? 'كتم' : 'إلغاء الكتم'}
                    >
                      {takbirVolume === 0 ? (
                        <VolumeX size={17} />
                      ) : takbirVolume < 0.5 ? (
                        <Volume1 size={17} />
                      ) : (
                        <Volume2 size={17} />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(takbirVolume * 100)}
                      onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
                      aria-label="التحكم بارتفاع صوت إشعار التكبير"
                      className="flex-1 h-2 accent-emerald-700 dark:accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Test sound & browser notification actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={handlePreviewTakbir}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isTakbirPlaying
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    }`}
                  >
                    {isTakbirPlaying ? (
                      <>
                        <Square size={12} fill="currentColor" />
                        <span>إيقاف التجربة</span>
                      </>
                    ) : (
                      <>
                        <Play size={12} fill="currentColor" />
                        <span>تجربة صوت التكبير</span>
                      </>
                    )}
                  </button>

                  {notifPermission !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={handleToggleBrowserNotification}
                      className={`px-3 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        desktopNotificationEnabled && notifPermission === 'granted'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                          : notifPermission === 'denied'
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      <Bell size={13} />
                      <span>
                        {desktopNotificationEnabled && notifPermission === 'granted'
                          ? 'إشعار المتصفح مفعّل'
                          : notifPermission === 'denied'
                          ? 'الإذن مرفوض (راجع الإعدادات)'
                          : 'تفعيل إشعار المتصفح'}
                      </span>
                    </button>
                  )}

                  {onTestPrayerAlert && (
                    <button
                      type="button"
                      onClick={handleFullTestAlert}
                      className="px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Bell size={13} />
                      <span>اختبار الإشعار الآن</span>
                    </button>
                  )}
                </div>

                {notifFeedback && (
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 leading-relaxed">
                    {notifFeedback}
                  </p>
                )}

                <div className="p-2.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2 leading-relaxed">
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                  <span>
                    ملاحظة للهاتف: لأن التطبيق يعمل عبر المتصفح، يعمل التنبيه والتكبير تلقائياً طالما الصفحة مفتوحة (في المتصفح أو بعد تثبيت التطبيق) مع السماح بإشعارات المتصفح. المتصفحات توقف المنبهات عند إغلاق التطبيق بالكامل.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
