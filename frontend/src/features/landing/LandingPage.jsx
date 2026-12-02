import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  FileText,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../app/AuthProvider";
import Brand from "../../shared/components/Brand";
import useUploadLimit from "../../shared/hooks/useUploadLimit";
import { formatBytes, getInitial } from "../../shared/lib/format";

const benefits = [
  {
    icon: LockKeyhole,
    title: "Encrypted before storage",
    description: "Files are encrypted by the service before they are stored.",
  },
  {
    icon: Clock3,
    title: "One hour, by default",
    description: "Downloads stop working after the file’s expiry time.",
  },
  {
    icon: ShieldCheck,
    title: "Sign-in required",
    description: "A valid account is required to upload or download files.",
  },
];

export default function LandingPage() {
  const { user, loading: isAuthLoading } = useAuth();
  const { maxFileSize, isLoading: isUploadLimitLoading, error: uploadLimitError } = useUploadLimit();
  const uploadLimitLabel = maxFileSize === null ? null : formatBytes(maxFileSize);
  const steps = [
    ["01", "Make your account", "A simple sign-in keeps your uploads tied to your vault."],
    [
      "02",
      "Add your file",
      uploadLimitLabel
        ? `Upload files up to ${uploadLimitLabel}. They’re encrypted before storage.`
        : "The upload size limit is temporarily unavailable.",
    ],
    ["03", "Share the link", "Send the private link. Downloads are available for one hour."],
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-paper text-ink">
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Brand />
          <nav className="hidden items-center gap-8 text-[14px] font-medium text-muted md:flex" aria-label="Main navigation">
            <a className="transition hover:text-ink" href="#how-it-works">How it works</a>
            <a className="transition hover:text-ink" href="#security">Security</a>
          </nav>
          {!isAuthLoading && (
            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-[13px] font-medium text-ink transition hover:border-cobalt/50 hover:text-cobalt"
                  to="/vault"
                  title={user.email}
                  aria-label="Open your vault"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-cobalt-pale text-[11px] font-semibold text-cobalt">
                    {getInitial(user.email)}
                  </span>
                  <span className="hidden sm:inline">My vault</span>
                </Link>
              ) : (
                <>
                  <Link className="hidden px-3 py-2 text-[14px] font-medium text-ink transition hover:text-cobalt sm:inline-flex" to="/login">
                    Sign in
                  </Link>
                  <Link
                    className="inline-flex items-center gap-2 rounded-lg bg-cobalt px-4 py-2.5 text-[13px] font-semibold text-[#111111] transition hover:bg-cobalt-dark"
                    to="/register"
                  >
                    Open your vault <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 md:grid-cols-[1.05fr_.95fr] md:gap-8 md:pb-24 md:pt-24">
          <div className="max-w-[570px]">
            <h1 className="font-display text-[clamp(3.2rem,7vw,5.55rem)] font-semibold leading-[1.02] tracking-[-.045em] text-ink">
              Send the file.
              <span className="mt-1 block text-coral">Keep the calm.</span>
            </h1>
            <p className="mt-6 max-w-[450px] text-base leading-7 text-muted">
              Share a file without leaving it in someone’s inbox forever.
              APIForge encrypts uploads before storage and closes downloads
              after one hour.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {!isAuthLoading && (
                <Link
                  className="group inline-flex min-h-12 items-center gap-3 rounded-lg bg-cobalt px-5 text-[14px] font-semibold text-[#111111] shadow-[0_8px_18px_#00000040] transition hover:-translate-y-0.5 hover:bg-cobalt-dark"
                  to={user ? "/vault" : "/register"}
                >
                  {user ? "Open your vault" : "Create a free account"}
                  <ArrowRight className="transition group-hover:translate-x-0.5" size={16} />
                </Link>
              )}
              <a className="inline-flex items-center gap-1.5 px-2 py-3 text-[13px] font-medium text-ink transition hover:text-cobalt" href="#how-it-works">
                See how it works <ArrowUpRight size={14} />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-coral" />
                {uploadLimitLabel
                  ? `Files up to ${uploadLimitLabel}`
                  : isUploadLimitLoading
                    ? "Checking file size limit…"
                    : "File size limit unavailable"}
              </span>
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-coral" /> One-hour expiry</span>
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-coral" /> Account protected</span>
            </div>
            {uploadLimitError && (
              <p className="mt-2 text-xs text-[#ffb4a8]" role="alert">
                Could not load the upload size limit: {uploadLimitError}
              </p>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[510px] px-3 py-4 sm:px-8">
            <div className="absolute inset-x-9 bottom-5 top-6 rotate-[4deg] rounded-[26px] border border-border bg-surface-raised" />
            <div className="absolute -right-1 top-10 hidden h-16 w-16 rounded-full border border-border sm:block" />
            <div className="absolute -left-2 bottom-12 hidden h-8 w-8 rounded-full bg-coral sm:block" />
            <div className="relative rounded-[22px] border border-border bg-surface p-5 shadow-[0_22px_60px_#00000040] sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-cobalt-pale text-cobalt"><ShieldCheck size={17} /></span>
                  <span className="text-[11px] font-semibold tracking-tight">Private delivery</span>
                </div>
                <span className="rounded-full bg-surface-raised px-2.5 py-1 text-[9px] font-medium text-muted">01 / 01</span>
              </div>

              <div className="mt-7 rounded-xl border border-border bg-field p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cobalt-pale text-ink">
                    <FileText size={21} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="truncate text-[12px] font-semibold text-ink">project-notes.pdf</p>
                    <p className="mt-1 text-[10px] text-muted">2.4 MB <span className="px-1">·</span> PDF document</p>
                  </div>
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1f3224] text-[#a8d7b2]"><Check size={13} /></span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-muted"><Clock3 size={13} /> Link closes in 58 min</span>
                  <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[.1em] text-coral"><LockKeyhole size={12} /> Encrypted</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-lg bg-surface-raised px-3.5 py-3">
                <span className="truncate text-[10px] text-muted">apiforge.app/share/••••••••</span>
                <span className="shrink-0 rounded-md bg-cobalt px-3 py-1.5 text-[9px] font-semibold text-[#111111]">Copy link</span>
              </div>
              <p className="mt-4 text-center text-[9px] text-muted">Access requires a signed-in account</p>
            </div>
          </div>
        </section>

        <section id="security" className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 md:grid-cols-3 md:gap-8 md:py-[72px]">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article className="flex gap-4 border-b border-border pb-5 last:border-0 sm:pb-0 md:border-b-0 md:border-r md:pr-7 md:last:border-0" key={title}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${index === 1 ? "bg-[#332b17] text-coral" : "bg-cobalt-pale text-cobalt"}`}>
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
                  <p className="mt-1.5 max-w-[280px] text-xs leading-5 text-muted">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-[610px] text-center">
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-cobalt">Simple by design</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-[-.04em] sm:text-[47px]">Three steps. One less thing to worry about.</h2>
            <p className="mx-auto mt-4 max-w-[460px] text-sm leading-6 text-muted">
              No complicated setup or confusing controls. Just a clear path from your file to its recipient.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <article className="rounded-xl border border-border bg-surface p-6 sm:p-7" key={number}>
                <span className="font-display text-[26px] italic text-coral">{number}</span>
                <h3 className="mt-5 text-base font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-muted">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-2xl bg-surface px-7 py-9 text-ink sm:px-10 md:flex-row md:items-center md:px-14 md:py-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[.15em] text-muted">Your next share can be simpler</p>
              <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-.035em] sm:text-[38px]">Make room for peace of mind.</h2>
            </div>
            {!isAuthLoading && (
              <Link
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-cobalt px-4 text-[13px] font-semibold text-[#111111] transition hover:bg-cobalt-dark"
                to={user ? "/vault" : "/register"}
              >
                {user ? "Open your vault" : "Create your account"} <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 py-8 sm:px-8 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex flex-col items-start gap-2">
            <Brand />
            <p className="max-w-xs text-xs leading-5 text-muted">
              Encrypted file sharing, designed to expire.
            </p>
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            <nav className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-muted" aria-label="Footer navigation">
              <a className="transition hover:text-ink" href="#how-it-works">How it works</a>
              <a className="transition hover:text-ink" href="#security">Security</a>
              {!isAuthLoading && (
                user
                  ? <Link className="transition hover:text-ink" to="/vault">My vault</Link>
                  : <>
                      <Link className="transition hover:text-ink" to="/login">Sign in</Link>
                      <Link className="text-coral transition hover:text-ink" to="/register">Create account</Link>
                    </>
              )}
            </nav>
            <p className="text-[11px] text-muted">Downloads expire after one hour.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
