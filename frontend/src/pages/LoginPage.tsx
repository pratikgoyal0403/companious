import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { InputField } from "../components/InputField";
import { SocialButtons } from "../components/SocialButtons";
import { getApiErrorMessage } from "../api/auth.api";
import { useLoginMutation } from "../hooks/useAuth";

interface LoginPageProps {
  onNotify: (message: string) => void;
}

interface FormErrors {
  email?: string;
  password?: string;
}

export function LoginPage({ onNotify }: LoginPageProps) {
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    loginMutation.mutate(
      { email: email.trim(), password },
      {
        onSuccess: () => {
          navigate("/dashboard", { replace: true });
        },
      },
    );
  };

  const apiError = loginMutation.isError
    ? getApiErrorMessage(loginMutation.error, "Invalid email or password.")
    : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center lg:text-left">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec]">
          Welcome back
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Sign in to pick up where you left off in Companious.
        </p>
      </div>

      <SocialButtons
        onProviderClick={(provider) =>
          onNotify(
            `${provider} sign-in button preview — connect OAuth when ready.`,
          )
        }
      />

      <div className="relative flex items-center py-1">
        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          or continue with email
        </span>
        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
      </div>

      {apiError && (
        <div
          role="alert"
          className="animate-fade-in-up flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <InputField
          id="login-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(val) => {
            setEmail(val);
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
            if (loginMutation.isError) loginMutation.reset();
          }}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <InputField
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (errors.password)
              setErrors((prev) => ({ ...prev, password: undefined }));
            if (loginMutation.isError) loginMutation.reset();
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
          labelAction={
            <button
              type="button"
              onClick={() =>
                onNotify("Password reset flow is a UI placeholder for now.")
              }
              className="text-xs font-medium text-neutral-500 transition-colors hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
            >
              Forgot password?
            </button>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 accent-[#0d0d0d] dark:border-neutral-700 dark:accent-white"
          />
          <span className="text-xs text-neutral-600 dark:text-neutral-400">
            Keep me signed in on this device
          </span>
        </label>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0d0d0d] px-4 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-[#0d0d0d] dark:hover:bg-neutral-200 cursor-pointer"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="font-medium text-[#0d0d0d] underline-offset-4 transition-colors hover:underline dark:text-white"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
