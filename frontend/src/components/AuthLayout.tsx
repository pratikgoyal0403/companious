import { AuthShowcase } from './AuthShowcase';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

interface AuthLayoutProps {
  children: React.ReactNode;
  isDark: boolean;
  onToggleTheme: () => void;
  notice?: string | null;
  onDismissNotice?: () => void;
}

export function AuthLayout({
  children,
  isDark,
  onToggleTheme,
  notice,
  onDismissNotice,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white text-[#0d0d0d] transition-colors duration-200 dark:bg-[#0d0d0d] dark:text-[#ececec] lg:grid-cols-[1.05fr_1fr]">
      <AuthShowcase />

      <main className="relative flex min-h-screen flex-col px-6 py-6 sm:px-10">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="lg:invisible">
            <BrandLogo />
          </div>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>

        {/* Centered auth container */}
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          {notice && (
            <div
              role="status"
              className="animate-fade-in-up mb-6 flex items-start justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs leading-relaxed text-neutral-700 dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-300"
            >
              <span>{notice}</span>
              {onDismissNotice && (
                <button
                  type="button"
                  onClick={onDismissNotice}
                  className="shrink-0 font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}

          <div className="animate-fade-in-up">{children}</div>
        </div>

        {/* Footer links */}
        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-neutral-400 dark:text-neutral-500">
          <span>&copy; {new Date().getFullYear()} Companious</span>
          <a
            href="#terms"
            onClick={(e) => e.preventDefault()}
            className="transition-colors hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            Terms
          </a>
          <a
            href="#privacy"
            onClick={(e) => e.preventDefault()}
            className="transition-colors hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            Privacy
          </a>
        </footer>
      </main>
    </div>
  );
}
