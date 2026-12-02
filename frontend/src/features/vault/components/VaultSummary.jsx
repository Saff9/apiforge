import { Clock3, Files, ShieldCheck } from "lucide-react";

import { formatBytes } from "../../../shared/lib/format";

function SummaryCard({ label, value, caption, icon: Icon, tone }) {
  return (
    <article className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between text-xs text-muted">
        {label}
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${tone}`}>
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-[11px] text-muted">{caption}</p>
    </article>
  );
}

export default function VaultSummary({ files }) {
  const totalSize = files.reduce((total, file) => total + file.file_size, 0);
  const expiringSoon = files.filter((file) => {
    const timeLeft = new Date(file.expires_at).getTime() - Date.now();
    return timeLeft > 0 && timeLeft < 15 * 60_000;
  }).length;

  return (
    <section className="mt-5 grid gap-3 sm:grid-cols-3" aria-label="Vault summary">
      <SummaryCard
        label="Active files"
        value={files.length}
        caption="Ready when you are"
        icon={Files}
        tone="bg-cobalt-pale text-cobalt"
      />
      <SummaryCard
        label="Protected data"
        value={formatBytes(totalSize)}
        caption="Across your active files"
        icon={ShieldCheck}
        tone="bg-cobalt-pale text-cobalt"
      />
      <SummaryCard
        label="Expiring soon"
        value={expiringSoon}
        caption="In the next 15 minutes"
        icon={Clock3}
        tone="bg-[#332b17] text-coral"
      />
    </section>
  );
}
