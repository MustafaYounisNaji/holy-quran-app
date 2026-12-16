import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  LogOut,
  Moon,
  Sun,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { RECITERS } from '../constants';
import { CompletionColor, SignupOnboardingOptions } from '../types';
import { LocalProfile } from '../services/userStorageService';
import { BrandLogo } from './BrandLogo';

interface AuthPageProps {
  authUser: User | null;
  profileDisplayName: string;
  authBusy: boolean;
  authError: string | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignInWithGoogle: (
    signupOptions?: SignupOnboardingOptions,
    rememberMe?: boolean
  ) => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
  onContinueAsGuest: (profileId?: string, rememberMe?: boolean) => void;
  onCreateLocalProfileAndEnter: (name: string, rememberMe?: boolean) => void;
  onReturnToLanding: () => void;
  onReturnToApp?: () => void;
  localProfiles: LocalProfile[];
  activeLocalProfileId: string;
}

const COLOR_OPTIONS: { id: CompletionColor; label: string; swatchClass: string }[] = [
  { id: 'emerald', label: 'زمردي', swatchClass: 'bg-emerald-600' },
  { id: 'amber', label: 'ذهبي', swatchClass: 'bg-amber-500' },
  { id: 'teal', label: 'فيروزي', swatchClass: 'bg-teal-600' },
  { id: 'indigo', label: 'نيلي', swatchClass: 'bg-indigo-600' },
];

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.02 14.03c-.25-.74-.39-1.53-.39-2.34s.14-1.6.39-2.34V6.21H1.01A11.98 11.98 0 0 0 0 11.69c0 1.93.46 3.76 1.01 5.48l4.01-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({
  authUser,
  profileDisplayName,
  authBusy,
  authError,
  darkMode,
  onToggleDarkMode,
  onSignInWithGoogle,
  onSignOut,
  onContinueAsGuest,
  onCreateLocalProfileAndEnter,
  onReturnToLanding,
  onReturnToApp,
  localProfiles,
  activeLocalProfileId,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [readerName, setReaderName] = useState('');
  const [preferredReciterId, setPreferredReciterId] = useState(RECITERS[0].identifier);
  const [preferredColor, setPreferredColor] = useState<CompletionColor>('emerald');
  const [localError, setLocalError] = useState<string | null>(null);
  const [showLocalCreator, setShowLocalCreator] = useState(false);
  const [localProfileName, setLocalProfileName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleModeChange = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setLocalError(null);
  };

  const handleSignInSubmit = async () => {
    setLocalError(null);
    await onSignInWithGoogle(undefined, rememberMe);
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = readerName.trim();
    if (cleanName.length < 2) {
      setLocalError('يرجى إدخال اسم القارئ (حرفان على الأقل) لإتمام إنشاء الحساب.');
      return;
    }
    setLocalError(null);
    await onSignInWithGoogle(
      {
        displayName: cleanName,
        reciterId: preferredReciterId,
        completionColor: preferredColor,
      },
      rememberMe
    );
  };

  const handleCreateLocal = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = localProfileName.trim();
    if (!clean) return;
    onCreateLocalProfileAndEnter(clean, rememberMe);
    setLocalProfileName('');
    setShowLocalCreator(false);
  };

  const activeError = localError || authError;

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors"
    >
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onReturnToLanding}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-right"
          >
            <BrandLogo size="sm" />
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
              مصحف الأجزاء
            </span>
          </button>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onReturnToApp || onReturnToLanding}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{onReturnToApp ? 'العودة للمصحف' : 'الصفحة الرئيسية'}</span>
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع المظلم'}
              title={darkMode ? 'الوضع الفاتح' : 'الوضع المظلم'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-lg space-y-6">
          <div className="flex flex-col items-center text-center gap-3">
            <BrandLogo size="lg" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              مصحف الأجزاء
            </h1>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            <div className="space-y-6">
              {authUser && (
                <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {authUser.photoURL ? (
                      <img
                        src={authUser.photoURL}
                        alt={profileDisplayName || 'صورة القارئ'}
                        className="w-10 h-10 rounded-full border border-emerald-500/40 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0">
                        {(profileDisplayName || 'م').slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-1">
                        <UserCheck size={13} />
                        <span>الحساب المتصل حالياً</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {profileDisplayName || authUser.displayName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {authUser.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onReturnToApp && (
                      <button
                        type="button"
                        onClick={onReturnToApp}
                        className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        متابعة القراءة
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={onSignOut}
                      className="px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <LogOut size={13} /> خروج
                    </button>
                  </div>
                </div>
              )}

              {/* Segmented Sign In / Sign Up Switcher */}
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
                role="tablist"
                aria-label="اختيار تسجيل الدخول أو إنشاء حساب"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => handleModeChange('signin')}
                  className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  تسجيل الدخول · Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => handleModeChange('signup')}
                  className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  إنشاء حساب · Sign Up
                </button>
              </div>

              {activeError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{activeError}</span>
                </div>
              )}

              {mode === 'signin' ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSignInSubmit}
                    className="w-full py-3.5 px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-60 font-bold text-sm flex items-center justify-center gap-3 transition-colors shadow-xs"
                  >
                    <GoogleMark />
                    <span>
                      {authBusy
                        ? 'جاري الاتصال بحساب Google...'
                        : authUser
                        ? 'اختيار حساب Google آخر · Switch Account'
                        : 'تسجيل الدخول بحساب Google · Sign in'}
                    </span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignUpSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="signup-reader-name"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      اسم القارئ
                    </label>
                    <input
                      id="signup-reader-name"
                      type="text"
                      value={readerName}
                      onChange={(e) => setReaderName(e.target.value)}
                      maxLength={120}
                      placeholder="مثلاً: عبد الرحمن صالح"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-reciter"
                        className="block text-xs font-bold text-slate-700 dark:text-slate-300"
                      >
                        القارئ المفضل
                      </label>
                      <select
                        id="signup-reciter"
                        value={preferredReciterId}
                        onChange={(e) => setPreferredReciterId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      >
                        {RECITERS.map((rec) => (
                          <option key={rec.identifier} value={rec.identifier}>
                            {rec.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        لون إتمام الأجزاء
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {COLOR_OPTIONS.map((c) => {
                          const selected = preferredColor === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setPreferredColor(c.id)}
                              title={c.label}
                              aria-label={`لون ${c.label}`}
                              className={`h-10 rounded-xl border flex items-center justify-center transition-colors ${
                                selected
                                  ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800'
                                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-400'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full ${c.swatchClass} flex items-center justify-center text-white`}
                              >
                                {selected && <Check size={12} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-3.5 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-3 transition-colors shadow-xs"
                  >
                    <GoogleMark className="w-5 h-5 bg-white rounded-full p-0.5" />
                    <span>
                      {authBusy
                        ? 'جاري إنشاء الحساب وربطه بـ Google...'
                        : 'إنشاء الحساب وربطه بـ Google · Sign up'}
                    </span>
                  </button>
                </form>
              )}

              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-700 cursor-pointer"
                />
                <span>تذكرني على هذا الجهاز والدخول تلقائياً في المرات القادمة</span>
              </label>
            </div>

            {/* Local / Guest Device Option */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                  <Users size={15} />
                  <span>ملفات محلية على هذا الجهاز</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocalCreator((v) => !v)}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <UserPlus size={13} />
                  <span>{showLocalCreator ? 'إلغاء' : 'إضافة قارئ محلي'}</span>
                </button>
              </div>

              {showLocalCreator && (
                <form onSubmit={handleCreateLocal} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={localProfileName}
                    onChange={(e) => setLocalProfileName(e.target.value)}
                    maxLength={32}
                    placeholder="اكتب اسم القارئ المحلي..."
                    className="flex-grow px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="submit"
                    disabled={!localProfileName.trim()}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap"
                  >
                    دخول
                  </button>
                </form>
              )}

              <div className="flex flex-wrap gap-2">
                {localProfiles.map((profile) => {
                  const isActive = !authUser && profile.id === activeLocalProfileId;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => onContinueAsGuest(profile.id, rememberMe)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors flex items-center gap-2 ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{profile.name}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isActive ? '· نشط' : '· دخول'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
