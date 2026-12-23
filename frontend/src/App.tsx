import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthLayout } from "./components/AuthLayout";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { me } from "./api/auth.api";

interface LocationState {
  notice?: string;
}

function AppRoutes() {
  const location = useLocation();
  const navigator = useNavigate();
  const [notice, setNotice] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = window.localStorage.getItem("companious-theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem("companious-theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    const state = location.state as LocationState | null;
    setNotice(state?.notice ?? null);

    if (location.pathname === "/signup") {
      document.title = "Companious — Create account";
    } else if (location.pathname === "/dashboard") {
      document.title = "Companious";
    } else {
      document.title = "Companious — Sign in";
    }
  }, [location.pathname, location.state]);

  useEffect(() => {
    me()
      .then(() => {
        navigator("/dashboard");
      })
      .catch(() => {
        navigator("/login");
      });
  }, []);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <AuthLayout
            isDark={isDark}
            onToggleTheme={toggleTheme}
            notice={notice}
            onDismissNotice={() => setNotice(null)}
          >
            <LoginPage onNotify={setNotice} />
          </AuthLayout>
        }
      />
      <Route
        path="/signup"
        element={
          <AuthLayout
            isDark={isDark}
            onToggleTheme={toggleTheme}
            notice={notice}
            onDismissNotice={() => setNotice(null)}
          >
            <SignupPage onNotify={setNotice} />
          </AuthLayout>
        }
      />
      <Route
        path="/dashboard"
        element={<DashboardPage isDark={isDark} onToggleTheme={toggleTheme} />}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
