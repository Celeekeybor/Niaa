import React from 'react';

interface NiaLogoProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export const NiaLogo: React.FC<NiaLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl';
  const wordSize = size === 'sm' ? 'text-xl' : 'text-[1.45rem]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconBox} bg-[#0B4F4A] dark:bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none">
          <path
            d="M5.5 20.5C9 20.5 11.5 14 15.5 14C19.5 14 21 17 22.5 19"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="15.5" cy="8.5" r="2.75" fill="#F97316" />
          <path
            d="M5.5 22.5H22.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`font-display ${wordSize} font-extrabold tracking-tight text-[#111827] dark:text-white block`}
        >
          Nia
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mt-1 tracking-normal">
            Nairobi Accessible Mobility
          </span>
        )}
      </span>
    </span>
  );
};
