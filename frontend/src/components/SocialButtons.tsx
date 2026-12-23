interface SocialButtonsProps {
  onProviderClick: (provider: 'Google' | 'GitHub') => void;
  actionLabel?: string;
}

export function SocialButtons({
  onProviderClick,
  actionLabel = 'Continue with',
}: SocialButtonsProps) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onProviderClick('Google')}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 transition-all hover:border-neutral-300 hover:bg-neutral-50 active:scale-[0.99] dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100 dark:hover:border-neutral-700 dark:hover:bg-[#1f1f1f] cursor-pointer"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
            fill="#EA4335"
          />
        </svg>
        <span>
          <span className="sr-only sm:not-sr-only sm:hidden">{actionLabel} </span>
          Google
        </span>
      </button>

      <button
        type="button"
        onClick={() => onProviderClick('GitHub')}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 transition-all hover:border-neutral-300 hover:bg-neutral-50 active:scale-[0.99] dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100 dark:hover:border-neutral-700 dark:hover:bg-[#1f1f1f] cursor-pointer"
      >
        <svg
          className="h-4 w-4 shrink-0 fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12 .5C5.648.5.5 5.648.5 12c0 5.084 3.292 9.397 7.863 10.918.575.106.785-.25.785-.555 0-.274-.01-1-.015-1.963-3.198.695-3.873-1.541-3.873-1.541-.523-1.328-1.277-1.682-1.277-1.682-1.044-.714.079-.7.079-.7 1.155.082 1.763 1.186 1.763 1.186 1.026 1.758 2.692 1.25 3.347.956.104-.743.402-1.25.73-1.538-2.553-.29-5.238-1.277-5.238-5.681 0-1.255.448-2.281 1.184-3.085-.119-.291-.513-1.46.112-3.044 0 0 .966-.309 3.164 1.179a11.01 11.01 0 0 1 2.88-.387c.977.005 1.962.132 2.88.387 2.196-1.488 3.161-1.179 3.161-1.179.627 1.584.233 2.753.114 3.044.737.804 1.182 1.83 1.182 3.085 0 4.415-2.689 5.388-5.25 5.673.413.356.781 1.057.781 2.13 0 1.538-.014 2.779-.014 3.157 0 .308.207.667.791.554C20.211 21.393 23.5 17.082 23.5 12 23.5 5.648 18.352.5 12 .5Z" />
        </svg>
        <span>
          <span className="sr-only sm:not-sr-only sm:hidden">{actionLabel} </span>
          GitHub
        </span>
      </button>
    </div>
  );
}
