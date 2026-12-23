import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Check, Loader2 } from "lucide-react";
import { InputField } from "../components/InputField";
import { SocialButtons } from "../components/SocialButtons";
import { getApiErrorMessage } from "../api/auth.api";
import { useSignupMutation } from "../hooks/useAuth";

interface SignupPageProps {
  onNotify: (message: string) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const STRENGTH_LABELS = ["Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = [
  "bg-red-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-emerald-600",
];

export function SignupPage({ onNotify }: SignupPageProps) {
  const navigate = useNavigate();
  const signupMutation = useSignupMutation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const checks = useMemo(
    () => [
      { label: "8+ chars", met: password.length >= 8 },
      { label: "Uppercase", met: /[A-Z]/.test(password) },
      { label: "Number", met: /\d/.test(password) },
    ],
    [password]
  );

  const strengthScore = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;
    return score;
  }, [password]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }

    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Please create a password.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    signupMutation.mutate(
      {
        email: email.trim(),
        fullname: name.trim(),
        password,
        comparePassword: confirmPassword,
      },
      {
        onSuccess: (response) => {
          navigate("/login", {
            state: {
              notice:
                response?.message ||
                "Account created successfully. Please sign in.",
            },
          });
        },
      }
    );
  };

  const apiError = signupMutation.isError
    ? getApiErrorMessage(signupMutation.error, "Could not create your account.")
    : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center lg:text-left">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec]">
          Create your account
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Start thinking, writing, and building with Companious.
        </p>
      </div>

      <SocialButtons
        onProviderClick={(provider) =>
          onNotify(
            `${provider} sign-up button preview — connect OAuth when ready.`
          )
        }
      />

      <div className="relative flex items-center py-1">
        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          or sign up with email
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
          id="signup-name"
          label="Full name"
          type="text"
          value={name}
          onChange={(val) => {
            setName(val);
            if (errors.name)
              setErrors((prev) => ({ ...prev, name: undefined }));
            if (signupMutation.isError) signupMutation.reset();
          }}
          placeholder="Ada Lovelace"
          autoComplete="name"
          error={errors.name}
        />

        <InputField
          id="signup-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(val) => {
            setEmail(val);
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
            if (signupMutation.isError) signupMutation.reset();
          }}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <div className="space-y-2">
          <InputField
            id="signup-password"
            label="Password"
            type="password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (errors.password)
                setErrors((prev) => ({ ...prev, password: undefined }));
              if (signupMutation.isError) signupMutation.reset();
            }}
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={errors.password}
          />

          {password.length > 0 && (
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center gap-2">
                <div className="grid flex-1 grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map((segment) => (
                    <div
                      key={segment}
                      className={`h-1 rounded-full transition-colors ${
                        segment < strengthScore
                          ? STRENGTH_COLORS[Math.max(strengthScore - 1, 0)]
                          : "bg-neutral-200 dark:bg-neutral-800"
                      }`}
                    />
                  ))}
                </div>
                <span className="w-11 text-right text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  {STRENGTH_LABELS[Math.max(strengthScore - 1, 0)]}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {checks.map((item) => (
                  <span
                    key={item.label}
                    className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
                      item.met
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-neutral-400 dark:text-neutral-500"
                    }`}
                  >
                    <Check
                      className={`h-3 w-3 ${item.met ? "opacity-100" : "opacity-40"}`}
                    />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <InputField
          id="signup-confirm-password"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (errors.confirmPassword)
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            if (signupMutation.isError) signupMutation.reset();
          }}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        <button
          type="submit"
          disabled={signupMutation.isPending}
          className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0d0d0d] px-4 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-[#0d0d0d] dark:hover:bg-neutral-200 cursor-pointer"
        >
          {signupMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-neutral-400 dark:text-neutral-500">
          By creating an account, you agree to our{" "}
          <a
            href="#terms"
            onClick={(e) => e.preventDefault()}
            className="underline underline-offset-2 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            href="#privacy"
            onClick={(e) => e.preventDefault()}
            className="underline underline-offset-2 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            Privacy Policy
          </a>
          .
        </p>
      </form>

      <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-[#0d0d0d] underline-offset-4 transition-colors hover:underline dark:text-white"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
