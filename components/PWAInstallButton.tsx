import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'navbar' | 'header';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'navbar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClasses =
    variant === 'navbar'
      ? 'px-3.5 py-2 rounded-lg border border-[#0f6848] bg-white hover:bg-emerald-50 text-[#0f6848] dark:bg-slate-900 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-950/50 transition-colors inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0'
      : 'px-3 py-2 rounded-lg border border-emerald-400/50 bg-white/95 hover:bg-emerald-50 text-[#0f6848] dark:bg-slate-900 dark:border-emerald-600 dark:text-emerald-300 dark:hover:bg-emerald-950/60 transition-colors inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={buttonClasses}
        title="تثبيت مصحف الأجزاء كتطبيق على جهازك"
      >
        <Download size={15} />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClasses}
          title="إضافة التطبيق إلى الشاشة الرئيسية"
        >
          <Download size={15} />
          <span>تثبيت التطبيق</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[150] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              dir="rtl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl text-right space-y-4 text-slate-900 dark:text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="text-base font-bold">
                  تثبيت التطبيق على iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  aria-label="إغلاق"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2.5 leading-relaxed list-decimal list-inside">
                <li>
                  اضغط على أيقونة المشاركة{' '}
                  <Share size={14} className="inline mx-1 text-[#0f6848] dark:text-emerald-400" />{' '}
                  في أسفل المتصفح.
                </li>
                <li>
                  اختر <strong>«إضافة إلى الصفحة الرئيسية»</strong> (Add to Home Screen).
                </li>
                <li>
                  اضغط <strong>إضافة</strong> لتثبيت مصحف الأجزاء على جهازك.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#0f6848] hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
