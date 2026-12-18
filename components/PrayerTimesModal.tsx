import React, { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';
import {
  PRESET_PRAYER_CITIES,
  PrayerLocation,
  PrayerTimesResult,
  WaqfAuthority,
  fetchPrayerTimes,
  getNextPrayerCountdown,
  loadPrayerPrefs,
  reverseGeocodeLocation,
  savePrayerPrefs,
  searchPrayerCities,
} from '../services/prayerTimesService';

interface PrayerTimesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrayerTimesModal: React.FC<PrayerTimesModalProps> = ({ isOpen, onClose }) => {
  const initialPrefs = useMemo(() => loadPrayerPrefs(), []);
  const [waqf, setWaqf] = useState<WaqfAuthority>(initialPrefs.waqf);
  const [location, setLocation] = useState<PrayerLocation>(initialPrefs.location);

  const [prayerResult, setPrayerResult] = useState<PrayerTimesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState<PrayerLocation[]>([]);
  const [searchingCities, setSearchingCities] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    savePrayerPrefs({ waqf, location });
  }, [waqf, location]);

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
        setLocation(detected);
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
    setLocation(loc);
    setLocationError(null);
    setCityQuery('');
    setCityResults([]);
  };

  if (!isOpen) return null;

  const countdown = prayerResult ? getNextPrayerCountdown(prayerResult.prayers, now) : null;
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
                onClick={() => setWaqf('sunni')}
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
                onClick={() => setWaqf('shia')}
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
              {prayerResult.prayers.map((prayer) => {
                const isNext = countdown?.nextPrayer.id === prayer.id;
                return (
                  <div
                    key={prayer.id}
                    className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                      isNext
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                        : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center tabular-nums shrink-0 ${
                          isNext
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {prayer.order}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                          {prayer.label}
                        </span>
                        {isNext && (
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            · التالية
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2.5 tabular-nums">
                      <span
                        className={`text-base sm:text-lg font-bold ${
                          isNext
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {prayer.time12}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {prayer.time24}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
