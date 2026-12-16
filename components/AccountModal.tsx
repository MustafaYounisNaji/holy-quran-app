import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  UserCheck,
  LogIn,
  LogOut,
  UserPlus,
  Users,
  ShieldCheck,
  Trash2,
  Check,
  RefreshCw,
} from 'lucide-react';
import { LocalProfile } from '../services/userStorageService';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  authUser: User | null;
  profileDisplayName?: string;
  authBusy: boolean;
  authError: string | null;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
  onOpenAuthPage: () => void;
  localProfiles: LocalProfile[];
  activeLocalProfileId: string;
  onSelectLocalProfile: (profileId: string) => void;
  onCreateLocalProfile: (name: string) => void;
  onDeleteLocalProfile: (profileId: string) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  authUser,
  profileDisplayName,
  authBusy,
  authError,
  onSignInWithGoogle,
  onSignOut,
  onOpenAuthPage,
  localProfiles,
  activeLocalProfileId,
  onSelectLocalProfile,
  onCreateLocalProfile,
  onDeleteLocalProfile,
}) => {
  const [newProfileName, setNewProfileName] = useState('');

  if (!isOpen) return null;

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newProfileName.trim();
    if (!clean) return;
    onCreateLocalProfile(clean);
    setNewProfileName('');
  };

  return (
    <div
      className="fixed inset-0 z-[130] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="w-full max-w-lg max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
              <Users size={18} />
            </span>
            <div>
              <h2
                id="account-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                حسابات القراء وعزل البيانات
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                فصل تام بين تقدم القراءة وعلامات الوصول والأرشيف لكل مستخدم
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="إغلاق نافذة الحسابات"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-5 space-y-5 custom-scrollbar">
          {/* Privacy Isolation Guarantee Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
            <ShieldCheck size={18} className="shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
            <p className="leading-relaxed">
              كل مستخدم يمتلك مساحة مستقلة تماماً لا تتقاطع مع غيره؛ سواء بتسجيل الدخول بحساب Google للمزامنة السحابية عبر الأجهزة أو بإنشاء ملف قارئ مستقل على هذا الجهاز.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-medium">
              {authError}
            </div>
          )}

          {/* Cloud Google Account Section */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400">
              الحساب السحابي (حفظ مستقل لكل مستخدم عبر الأجهزة)
            </h3>

            {authUser ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {authUser.photoURL ? (
                      <img
                        src={authUser.photoURL}
                        alt={authUser.displayName || 'صورة المستخدم'}
                        className="w-11 h-11 rounded-full border border-emerald-500/40 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0">
                        {(authUser.displayName || 'م').slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {profileDisplayName || authUser.displayName || 'مستخدم'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {authUser.email}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 shrink-0">
                    <UserCheck size={12} /> متصل ومعزول
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignInWithGoogle}
                    className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw size={13} /> التبديل لحساب Google آخر
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuthPage();
                    }}
                    className="py-2 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs font-bold text-slate-800 dark:text-slate-200"
                  >
                    صفحة الحسابات
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignOut}
                    className="py-2 px-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 hover:bg-red-100 text-xs font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5"
                  >
                    <LogOut size={13} /> تسجيل الخروج
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  سجّل الدخول بحسابك لحفظ علامات الوصول والأرشفة وتقدم الأجزاء في حساب خاص بك تماماً دون تداخل مع أي مستخدم آخر.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignInWithGoogle}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogIn size={15} />
                    <span>{authBusy ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول بحساب Google'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuthPage();
                    }}
                    className="py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs font-bold text-slate-800 dark:text-slate-200"
                  >
                    صفحة الدخول والتسجيل
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Local Browser Profiles (when using shared device offline / without Google sign-in) */}
          {!authUser && (
            <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  ملفات القراء المحلية على هذا الجهاز
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  للاستخدام المشترك على نفس الجهاز دون تسجيل دخول؛ لكل قارئ ملف وسجل مستقل.
                </p>
              </div>

              <div className="space-y-2">
                {localProfiles.map((profile) => {
                  const isActive = profile.id === activeLocalProfileId;
                  return (
                    <div
                      key={profile.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                        isActive
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectLocalProfile(profile.id)}
                        className="flex-1 flex items-center gap-2.5 text-right"
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isActive
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {isActive ? <Check size={14} /> : profile.name.slice(0, 1)}
                        </span>
                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {profile.name}
                          </div>
                          {isActive && (
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                              الملف النشط حالياً
                            </div>
                          )}
                        </div>
                      </button>

                      {localProfiles.length > 1 && profile.id !== 'guest_default' && (
                        <button
                          type="button"
                          onClick={() => onDeleteLocalProfile(profile.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                          title="حذف الملف المحلي"
                          aria-label={`حذف ملف ${profile.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddProfile} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  maxLength={32}
                  placeholder="اسم قارئ جديد (مثلاً: أحمد)..."
                  className="flex-grow px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!newProfileName.trim()}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  <UserPlus size={14} /> إضافة
                </button>
              </form>
            </section>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end bg-slate-50/70 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
