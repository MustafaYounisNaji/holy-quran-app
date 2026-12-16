import React from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  BookmarkCheck,
  Headphones,
  Moon,
  Search,
  Sun,
  Target,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingPageProps {
  authUser: User | null;
  profileDisplayName: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAuth: () => void;
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  authUser,
  profileDisplayName,
  darkMode,
  onToggleDarkMode,
  onOpenAuth,
  onEnterApp,
}) => {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors"
    >
      {/* Top Bar: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-slate-900 dark:text-slate-100"
          >
            <BrandLogo size="sm" />
            <span className="text-lg font-bold tracking-tight whitespace-nowrap">
              مصحف الأجزاء
            </span>
          </a>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="أقسام الصفحة"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#recitation"
              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              التلاوة
            </a>
            <a
              href="#memorization"
              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              نظام الحفظ
            </a>
            <a
              href="#tracking"
              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              خزن الوصول
            </a>
            <a
              href="#tafsir"
              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              التفسير والبحث
            </a>
          </nav>

          {/* Zone 3: Primary CTA + conditional PWA Install button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton variant="navbar" />
            <button
              type="button"
              onClick={authUser ? onEnterApp : onOpenAuth}
              className="px-4 py-2 rounded-lg bg-[#0f6848] hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {authUser
                ? `متابعة القراءة (${(profileDisplayName || authUser.displayName || 'حسابي').split(' ')[0]})`
                : 'تسجيل الدخول'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-grow">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.2] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                مصحف الأجزاء للقراءة والتدبر والحفظ المتقن
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                ثلاثون جزءاً منظمة للقراءة اليومية مع استماع متصل لأشهر القراء، تفاسير موثوقة، بحث فوري بالكلمة، وحفظ مستقل لتقدمك عبر حسابك.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={authUser ? onEnterApp : onOpenAuth}
                  className="px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{authUser ? 'الدخول إلى المصحف' : 'ابدأ بحساب Google'}</span>
                  <ArrowLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={onEnterApp}
                  className="text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 underline underline-offset-4 transition-colors whitespace-nowrap"
                >
                  {authUser ? 'استعراض الأجزاء' : 'المتابعة كضيف على هذا الجهاز'}
                </button>
              </div>
            </div>

            {/* Hero Focal Visual Emblem & Quranic Showcase */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-between text-center gap-6">
              <div className="pt-2">
                <BrandLogo size="xl" />
              </div>

              <div className="space-y-4 w-full border-t border-slate-200 dark:border-slate-800 pt-6">
                <p
                  className="quran-text text-2xl sm:text-3xl text-slate-900 dark:text-slate-100 leading-loose text-center"
                  style={{ textAlign: 'center' }}
                >
                  ﴿ وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ ﴾
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>سورة القمر</span>
                  <span aria-hidden="true">·</span>
                  <span>الآية ١٧</span>
                  <span aria-hidden="true">·</span>
                  <span>الجزء ٢٧</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <article
              id="recitation"
              className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  01. الاستماع المتصل وتعدد القراء
                </h2>
                <Headphones size={20} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                انتقال سلس بين الآيات دون تقطيع عبر التحميل المسبق للصوت، مع اختيار القارئ المفضل والتحكم الكامل بسرعة التلاوة وإعادة الآية أو الجزء.
              </p>
            </article>

            <article
              id="memorization"
              className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  02. نظام الحفظ والتسميع
                </h2>
                <Target size={20} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                تحديد نطاق البداية والنهاية، عدد مرات تكرار الآية والمقطع، مهلة للترديد بعد التلاوة، وإخفاء النص لاختبار الحفظ بسهولة.
              </p>
            </article>

            <article
              id="tracking"
              className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  03. خزن الوصول والأرشفة
                </h2>
                <BookmarkCheck size={20} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                خزن موضع الوقوف للرجوع لنفس الآية لاحقاً، وأرشفة الأجزاء المكتملة مع ألوان تمييز مخصصة ولكل مستخدم سجله المستقل.
              </p>
            </article>

            <article
              id="tafsir"
              className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  04. البحث الشامل والتفاسير الموثوقة
                </h2>
                <Search size={20} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                ابحث بأي كلمة قرآنية أو رقم سورة وآية للانتقال الفوري لموضعها، مع مطالعة التفسير الميسر وابن كثير والجلالين بجانب المصحف.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" className="w-7 h-7" />
            <span className="font-bold text-slate-700 dark:text-slate-200">مصحف الأجزاء</span>
            <span aria-hidden="true">·</span>
            <span>قراءة، استماع، تفسير وحفظ</span>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            <span>{darkMode ? 'الوضع الفاتح' : 'الوضع المظلم'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
