interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  className = '',
  showWordmark = true,
  inverted = false,
}: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
          inverted
            ? 'bg-white text-[#0d0d0d]'
            : 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d]'
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3C7.029 3 3 6.582 3 11c0 2.02.842 3.865 2.232 5.272-.127 1.186-.563 2.482-1.158 3.443a.5.5 0 0 0 .518.754c1.694-.32 3.196-.872 4.303-1.456A9.86 9.86 0 0 0 12 19c4.971 0 9-3.582 9-8s-4.029-8-9-8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.2" cy="11" r="1.15" fill="currentColor" />
          <circle cx="14.8" cy="11" r="1.15" fill="currentColor" />
          <path
            d="M9.6 13.9c.7.6 1.5.9 2.4.9s1.7-.3 2.4-.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <span
          className={`text-[17px] font-semibold tracking-tight ${
            inverted ? 'text-white' : 'text-[#0d0d0d] dark:text-[#ececec]'
          }`}
        >
          Companious
        </span>
      )}
    </div>
  );
}
