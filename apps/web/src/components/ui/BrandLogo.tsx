interface BrandIconProps {
  variant?: 'app' | 'outline';
  className?: string;
}

/**
 * Minimalist Mochi Oren face brand icon tuned to stay sharp from 16px favicons
 * up to navbar and stacked lockups.
 */
export function BrandIcon({ variant = 'app', className = 'h-9 w-9' }: BrandIconProps) {
  if (variant === 'outline') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill="#FFF7ED"
          stroke="#EA580C"
          strokeWidth="3"
        />
        <path
          d="M13 31 L15 14 Q16 11.2 19 13.5 L28 21.5 Z"
          fill="#FB923C"
          stroke="#C2410C"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M51 31 L49 14 Q48 11.2 45 13.5 L36 21.5 Z"
          fill="#FB923C"
          stroke="#C2410C"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M16.5 26.5 L17.4 17 L24 22.2 Z" fill="#FDA4AF" />
        <path d="M47.5 26.5 L46.6 17 L40 22.2 Z" fill="#FDA4AF" />
        <rect
          x="11"
          y="20.5"
          width="42"
          height="32.5"
          rx="15.5"
          fill="#FB923C"
          stroke="#C2410C"
          strokeWidth="2.2"
        />
        <rect x="30.5" y="22" width="3" height="6" rx="1.5" fill="#C2410C" />
        <rect
          x="24.5"
          y="22.8"
          width="2.6"
          height="4.8"
          rx="1.3"
          fill="#C2410C"
          transform="rotate(-12 26 25)"
        />
        <rect
          x="36.9"
          y="22.8"
          width="2.6"
          height="4.8"
          rx="1.3"
          fill="#C2410C"
          transform="rotate(12 38 25)"
        />
        <ellipse cx="32" cy="43.8" rx="12.2" ry="7.6" fill="#FFF7ED" />
        <circle cx="23" cy="35.5" r="3.3" fill="#0F172A" />
        <circle cx="24" cy="34.2" r="1.15" fill="#FFFFFF" />
        <circle cx="41" cy="35.5" r="3.3" fill="#0F172A" />
        <circle cx="42" cy="34.2" r="1.15" fill="#FFFFFF" />
        <path d="M29.6 40.3 Q32 39.5 34.4 40.3 L32 43 Z" fill="#FB7185" />
        <path
          d="M27.4 44.3 Q29.7 47.2 32 44.3 Q34.3 47.2 36.6 44.3"
          fill="none"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#EA580C" />
      <path
        d="M12.5 31 L14.5 13.5 Q15.5 10.5 18.5 12.8 L28 21 Z"
        fill="#FB923C"
        stroke="#FFF7ED"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M51.5 31 L49.5 13.5 Q48.5 10.5 45.5 12.8 L36 21 Z"
        fill="#FB923C"
        stroke="#FFF7ED"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M16 26.5 L17 16.5 L24 22 Z" fill="#FDA4AF" />
      <path d="M48 26.5 L47 16.5 L40 22 Z" fill="#FDA4AF" />
      <rect
        x="10.5"
        y="20"
        width="43"
        height="33.5"
        rx="16"
        fill="#FB923C"
        stroke="#FFF7ED"
        strokeWidth="2.6"
      />
      <rect x="30.5" y="21.5" width="3" height="6.5" rx="1.5" fill="#C2410C" />
      <rect
        x="24.5"
        y="22.5"
        width="2.8"
        height="5.2"
        rx="1.4"
        fill="#C2410C"
        transform="rotate(-12 26 25)"
      />
      <rect
        x="36.7"
        y="22.5"
        width="2.8"
        height="5.2"
        rx="1.4"
        fill="#C2410C"
        transform="rotate(12 38 25)"
      />
      <ellipse cx="32" cy="44" rx="12.5" ry="7.8" fill="#FFF7ED" />
      <circle cx="23" cy="35.5" r="3.4" fill="#0F172A" />
      <circle cx="24.1" cy="34.2" r="1.2" fill="#FFFFFF" />
      <circle cx="41" cy="35.5" r="3.4" fill="#0F172A" />
      <circle cx="42.1" cy="34.2" r="1.2" fill="#FFFFFF" />
      <path d="M29.6 40.5 Q32 39.7 34.4 40.5 L32 43.2 Z" fill="#FB7185" />
      <path
        d="M27.4 44.5 Q29.7 47.4 32 44.5 Q34.3 47.4 36.6 44.5"
        fill="none"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BrandLockupProps {
  layout?: 'horizontal' | 'stacked';
}

export function BrandLockup({ layout = 'horizontal' }: BrandLockupProps) {
  if (layout === 'stacked') {
    return (
      <div className="flex flex-col items-center text-center">
        <BrandIcon variant="outline" className="h-16 w-16" />
        <div className="mt-2.5 text-2xl font-extrabold tracking-tight leading-none">
          <span className="text-[#0F172A]">skd </span>
          <span className="text-[#EA580C]">cpns</span>
        </div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#64748B]">
          SIMULASI CAT
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
      <BrandIcon variant="app" className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
      <div className="leading-none">
        <div className="whitespace-nowrap text-[15.5px] font-extrabold tracking-tight sm:text-[17px]">
          <span className="text-[#0F172A]">skd </span>
          <span className="text-[#EA580C]">cpns</span>
        </div>
        <div className="mt-0.5 whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#64748B] sm:text-[9.5px] sm:tracking-[0.2em]">
          SIMULASI CAT
        </div>
      </div>
    </div>
  );
}
