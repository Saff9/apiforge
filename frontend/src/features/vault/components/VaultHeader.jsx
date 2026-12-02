import { LogOut, ShieldCheck } from "lucide-react";

import Brand from "../../../shared/components/Brand";
import { getInitial } from "../../../shared/lib/format";

export default function VaultHeader({ user, onLogout }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <nav className="hidden items-center gap-7 text-xs font-medium text-muted sm:flex" aria-label="Vault navigation">
          <a className="text-cobalt" href="#overview">Overview</a>
          <a className="transition hover:text-ink" href="#my-files">My files</a>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-[11px] text-muted md:flex">
            <ShieldCheck size={14} className="text-cobalt" /> Encrypted storage
          </span>
          <span
            className="grid h-8 w-8 place-items-center rounded-lg bg-cobalt-pale text-[11px] font-semibold text-cobalt"
            title={user.email}
          >
            {getInitial(user.email)}
          </span>
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-[11px] font-medium text-muted transition hover:border-[#c5c5c5] hover:text-ink"
            onClick={onLogout}
            type="button"
          >
            <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
