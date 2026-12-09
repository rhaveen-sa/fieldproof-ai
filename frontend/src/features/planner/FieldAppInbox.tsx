import { useEffect, useState } from "react";
import { getHazardMeta } from "@/lib/tradeHazardMeta";
import {
  SUBMISSION_EVENT,
  SUBMISSION_STORAGE_KEY,
  clearSubmission,
  readSubmission,
  type FieldAppSubmission,
} from "@/lib/fieldAppHandoff";

/** Shows the visit the Field App sent last (same device). Updates live, also in the stage view. */
export function FieldAppInbox() {
  const [sub, setSub] = useState<FieldAppSubmission | null>(() => readSubmission());

  useEffect(() => {
    const refresh = () => setSub(readSubmission());
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === SUBMISSION_STORAGE_KEY) refresh();
    };
    window.addEventListener(SUBMISSION_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SUBMISSION_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  if (!sub) return null;

  const sentAt = sub.exported_at
    ? new Date(sub.exported_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;
  const photos = sub.total_photos_captured ?? 0;
  const answers = [
    ...(sub.checklist_answers ?? []),
    ...(sub.question_answers ?? []),
    ...(sub.customer_signature ? [sub.customer_signature] : []),
  ];
  const filled = answers.filter((a) => a.status === "filled").length;
  const flags = sub.compliance_flags ?? [];
  const riskEur = sub.total_compliance_risk_eur ?? flags.reduce((s, f) => s + (f.risk_eur ?? 0), 0);
  const open = sub.open_warnings ?? [];

  return (
    <section
      data-testid="field-app-inbox"
      aria-live="polite"
      className="border-2 border-accent bg-surface-elevated p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="fp-label text-accent-text">
          New visit from the Field App{sentAt ? ` · sent ${sentAt}` : ""}
        </p>
        <button
          type="button"
          onClick={clearSubmission}
          className="fp-micro text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Clear
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-border-subtle pt-3">
        <div>
          <dt className="fp-micro text-ink-muted">Photos</dt>
          <dd className="text-2xl font-bold tabular-nums text-ink">{photos}</dd>
        </div>
        <div>
          <dt className="fp-micro text-ink-muted">Items filled</dt>
          <dd className="text-2xl font-bold tabular-nums text-ink">
            {filled}/{answers.length}
          </dd>
        </div>
        <div>
          <dt className="fp-micro text-ink-muted">Risks</dt>
          <dd className="text-2xl font-bold tabular-nums text-ink">
            {flags.length}
            {riskEur > 0 ? <span className="text-base font-semibold"> · €{riskEur.toLocaleString("en-US")}</span> : null}
          </dd>
        </div>
      </dl>
      {flags.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-ink">
          {flags.map((f, i) => (
            <li key={`${f.code}-${i}`} className="flex justify-between gap-3">
              <span>{getHazardMeta(f.code, f.rule).shortTitle}</span>
              {f.risk_eur ? <span className="tabular-nums text-ink-muted">€{f.risk_eur.toLocaleString("en-US")}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {open.length > 0 && <p className="mt-3 text-sm text-ink-muted">Open: {open.join(" · ")}</p>}
    </section>
  );
}
