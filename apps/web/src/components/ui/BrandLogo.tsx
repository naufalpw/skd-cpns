interface BrandIconProps {
  variant?: 'app' | 'outline';
  className?: string;
}

export function BrandIcon({ variant = 'app', className = 'h-9 w-9' }: BrandIconProps) {
  if (variant === 'outline') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 120"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M 96 52 V 90 A 16 16 0 0 1 80 106 H 32 A 16 16 0 0 1 16 90 V 30 A 16 16 0 0 1 32 14 H 76"
          fill="none"
          stroke="#2563EB"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 65 34 H 48 A 14 14 0 0 0 34 48 V 50"
          fill="none"
          stroke="#2563EB"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 73 66 A 13 13 0 0 1 60 85 H 37"
          fill="none"
          stroke="#2563EB"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 48 57 L 58 68 L 100 24"
          fill="none"
          stroke="#FF4A4A"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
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
      <rect width="64" height="64" rx="15" fill="#2563EB" />
      <g transform="translate(9.5, 9.5) scale(0.375)">
        <path
          d="M 96 52 V 90 A 16 16 0 0 1 80 106 H 32 A 16 16 0 0 1 16 90 V 30 A 16 16 0 0 1 32 14 H 76"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 65 34 H 48 A 14 14 0 0 0 34 48 V 50"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 73 66 A 13 13 0 0 1 60 85 H 37"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 48 57 L 58 68 L 100 24"
          fill="none"
          stroke="#FF4A4A"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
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
          <span className="text-[#FF4A4A]">cpns</span>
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
          <span className="text-[#FF4A4A]">cpns</span>
        </div>
        <div className="mt-0.5 whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#64748B] sm:text-[9.5px] sm:tracking-[0.2em]">
          SIMULASI CAT
        </div>
      </div>
    </div>
  );
}
