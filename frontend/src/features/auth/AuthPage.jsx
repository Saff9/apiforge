import { useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../app/AuthProvider";
import { api, getErrorMessage } from "../../shared/api/client";
import Brand from "../../shared/components/Brand";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.registered ? "Account created. Sign in to open your vault." : "",
  );
  const isSharedLink = location.state?.from?.pathname?.startsWith("/share/");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      if (isLogin) {
        await login(email, password);
        const from = location.state?.from;
        const destination = from
          ? `${from.pathname}${from.search || ""}${from.hash || ""}`
          : "/vault";
        navigate(destination, { replace: true });
        return;
      }

      await api.post("/users/register", { email, password });
      navigate("/login", {
        replace: true,
        state: { ...(location.state || {}), registered: true },
      });
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          isLogin
            ? "We couldn't sign you in. Check your details and try again."
            : "Your account couldn't be created. Please try again.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <Link className="text-[13px] font-medium text-muted transition hover:text-cobalt" to="/">
          Back to home
        </Link>
      </header>

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-6 sm:px-8 md:min-h-[calc(100vh-120px)] md:grid-cols-[1fr_420px] md:gap-16 md:pb-16 md:pt-8">
        <section className="max-w-[510px]">
          <h1 className="font-display text-[clamp(2.7rem,5vw,4.4rem)] font-semibold leading-[1.04] tracking-[-.045em]">
            {isLogin ? <>Welcome back<br /><span className="text-coral">to your vault.</span></> : <>A safer place<br /><span className="text-coral">to start.</span></>}
          </h1>
          <p className="mt-5 max-w-[410px] text-[15px] leading-7 text-muted">
            {isSharedLink
              ? "Log in or create an account to view the file shared with you."
              : "Sign in to manage your files, or create an account to make your first private share."}
          </p>
          <div className="mt-8 grid max-w-[390px] gap-3">
            {[
              "Files are encrypted before storage",
              "Uploads stay in your private vault",
              "Download access closes after one hour",
            ].map((item) => (
              <div className="flex items-center gap-2.5 text-xs text-muted" key={item}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-cobalt-pale text-coral"><Check size={12} /></span>
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-[0_18px_50px_#00000040] sm:p-8" aria-labelledby="form-title">
          <div className="mb-6">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-cobalt-pale text-cobalt"><LockKeyhole size={18} /></span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-cobalt">{isLogin ? "YOUR SPACE AWAITS" : "GET STARTED"}</p>
            <h2 id="form-title" className="mt-1.5 text-[25px] font-semibold tracking-[-.035em]">
              {isLogin ? "Sign in" : "Create account"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {isLogin ? "Use the email and password for your account." : "It only takes a moment to set up."}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-surface-raised p-1 text-xs font-medium">
            <Link className={`rounded-md px-3 py-2.5 text-center transition ${isLogin ? "bg-[#383838] text-ink shadow-sm" : "text-muted hover:text-ink"}`} to="/login" state={location.state}>
              Sign in
            </Link>
            <Link className={`rounded-md px-3 py-2.5 text-center transition ${!isLogin ? "bg-[#383838] text-ink shadow-sm" : "text-muted hover:text-ink"}`} to="/register" state={location.state}>
              Create account
            </Link>
          </div>

          <form className="grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-1.5 text-[11px] font-semibold text-muted">
              Email address
              <input
                autoComplete="email"
                autoFocus
                className="h-11 rounded-lg border border-border bg-field px-3 text-[13px] font-normal text-ink outline-none transition placeholder:text-[#8f8f8f] focus:border-cobalt/50 focus:ring-4 focus:ring-cobalt/10"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-muted">
              Password
              <span className="flex h-11 items-center gap-2 rounded-lg border border-border px-3 transition focus-within:border-cobalt/50 focus-within:ring-4 focus-within:ring-cobalt/10">
                <input
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  className="min-w-0 flex-1 border-0 bg-transparent text-[13px] font-normal text-ink outline-none placeholder:text-[#8f8f8f]"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  className="grid place-items-center p-1 text-muted hover:text-ink"
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>

            {error && <p className="rounded-lg bg-[#3a1c18] px-3 py-2.5 text-xs leading-5 text-[#ffb4a8]" role="alert">{error}</p>}
            {success && <p className="rounded-lg bg-[#1f3224] px-3 py-2.5 text-xs leading-5 text-[#a8d7b2]" role="status">{success}</p>}

            <button
              className="mt-1 flex h-11 items-center justify-between rounded-lg bg-cobalt px-4 text-xs font-semibold text-[#111111] transition hover:bg-cobalt-dark disabled:cursor-wait disabled:opacity-70"
              disabled={busy}
              type="submit"
            >
              {busy ? "One moment…" : isLogin ? "Sign in to your vault" : "Create my account"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck size={13} className="text-cobalt" /> Your files stay yours.
          </p>
        </section>
      </div>
      <footer className="border-t border-border px-5 py-4 text-center text-[11px] text-muted">
        APIForge <span className="px-1 text-muted">·</span> Private file sharing, with a clear end time.
      </footer>
    </main>
  );
}
