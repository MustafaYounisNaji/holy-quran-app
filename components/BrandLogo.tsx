import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Outer Rub el-Hizb geometric octagram */}
      <rect
        x="22"
        y="22"
        width="76"
        height="76"
        rx="8"
        className="fill-emerald-800 dark:fill-emerald-900 stroke-amber-400/90 dark:stroke-amber-400"
        strokeWidth="2.5"
      />
      <rect
        x="22"
        y="22"
        width="76"
        height="76"
        rx="8"
        transform="rotate(45 60 60)"
        className="fill-emerald-700 dark:fill-emerald-800 stroke-amber-400/90 dark:stroke-amber-400"
        strokeWidth="2.5"
      />
      {/* Inner sanctuary medallion */}
      <circle
        cx="60"
        cy="60"
        r="34"
        className="fill-emerald-950/70 dark:fill-slate-950/80 stroke-amber-300/60"
        strokeWidth="1.5"
      />
      {/* Open Mushaf pages silhouette */}
      <path
        d="M60 44C53 40.5 44.5 40 37.5 42.2C36.1 42.6 35 43.9 35 45.4V72.5C35 74.4 36.8 75.8 38.7 75.3C45.3 73.5 53.3 74.1 60 77.6C66.7 74.1 74.7 73.5 81.3 75.3C83.2 75.8 85 74.4 85 72.5V45.4C85 43.9 83.9 42.6 82.5 42.2C75.5 40 67 40.5 60 44Z"
        className="fill-white/95 dark:fill-slate-100"
      />
      {/* Center spine */}
      <path
        d="M60 44V77.6"
        className="stroke-emerald-700 dark:stroke-emerald-800"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Subtle calligraphic line accents on pages */}
      <path
        d="M42 52H54M42 59H54M42 66H51"
        className="stroke-emerald-700/60"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M66 52H78M66 59H78M69 66H78"
        className="stroke-emerald-700/60"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Top golden crescent-dot finial */}
      <circle cx="60" cy="34" r="2.6" className="fill-amber-300" />
    </svg>
  );
};
