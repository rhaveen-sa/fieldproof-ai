import { getHazardMeta, getTradeMeta } from "@/lib/tradeHazardMeta";

interface ReceiptAnswer {
  label?: string;
  type?: string;
  value?: unknown;
  status?: string;
  evidence?: Array<{ type?: string }>;
}

interface ReceiptFlag {
  code: string;
  rule?: string;
  risk_eur?: number;
}

export interface ReonicReceiptProps {
  payload: Record<string, unknown>;
  builtAt: string | null;
  /** Same numbers as the Office Desk header, so the views agree. */
  answeredCount?: number;
  totalCount?: number;
  riskCount?: number;
  riskEur?: number;
  todoList: string;
}

const MAX_ANSWERS = 6;

function showValue(a: ReceiptAnswer): string {
  const v = a.value;
  if (a.type === "Image" || a.type === "Images") {
    const n = Array.isArray(v) ? v.length : v ? 1 : 0;
    return `${n} photo${n === 1 ? "" : "s"}`;
  }
  if (Array.isArray(v)) return v.map(String).join(", ");
  if (v && typeof v === "object") {
    const sig = v as { signature_name?: string };
    return sig.signature_name ? `Signed by ${sig.signature_name}` : "Filled";
  }
  return v === null || v === undefined || v === "" ? "Filled" : String(v);
}

function showProof(a: ReceiptAnswer): string | null {
  // A photo answer already says how many photos it has.
  if (a.type === "Image" || a.type === "Images") return null;
  const ev = a.evidence ?? [];
  const photos = ev.filter((e) => e.type === "photo").length;
  const talk = ev.some((e) => e.type === "transcript" || e.type === "voice_note");
  const parts = [
    photos > 0 ? `${photos} photo${photos === 1 ? "" : "s"}` : null,
    talk ? "what was said" : null,
  ].filter(Boolean);
  return parts.length ? `Proof: ${parts.join(" + ")}` : null;
}

/** Readable view of the report "Send Report to Reonic HQ" builds. The raw data stays one tap away. */
export function ReonicReceipt({
  payload,
  builtAt,
  answeredCount,
  totalCount,
  riskCount,
  riskEur,
  todoList,
}: ReonicReceiptProps) {
  const name = typeof payload.customer_name === "string" ? payload.customer_name : "Site visit";
  const trades = Array.isArray(payload.trades_in_scope)
    ? (payload.trades_in_scope as string[]).map((t) => getTradeMeta(t).label)
    : [];
  const flags = (Array.isArray(payload.compliance_flags) ? payload.compliance_flags : []) as ReceiptFlag[];
  const answers = (Array.isArray(payload.checklist_answers) ? payload.checklist_answers : []) as ReceiptAnswer[];
  const filled = answers.filter((a) => a.status === "filled");
  const shown = filled.slice(0, MAX_ANSWERS);
  const risks = riskCount ?? flags.length;
  const eur = riskEur ?? flags.reduce((s, f) => s + (f.risk_eur ?? 0), 0);

  return (
    <div data-testid="reonic-receipt" className="space-y-4 border-2 border-ink bg-surface-elevated p-4">
      <div className="space-y-1">
        <p className="fp-label text-ink">What Reonic HQ receives{builtAt ? ` · ${builtAt}` : ""}</p>
        <p className="text-xs text-ink-muted">
          Built in Reonic's checklist format. A live upload needs Reonic API access.
        </p>
      </div>

      <div className="border-t border-border-subtle pt-3">
        <p className="text-base font-semibold text-ink">{name}</p>
        {trades.length > 0 && <p className="fp-micro text-ink-muted">{trades.join(" · ")}</p>}
      </div>

      <dl className="grid grid-cols-2 gap-3">
        {answeredCount !== undefined && totalCount !== undefined && (
          <div>
            <dt className="fp-micro text-ink-muted">Checklist answered</dt>
            <dd className="text-xl font-bold tabular-nums text-ink">
              {answeredCount}/{totalCount}
            </dd>
          </div>
        )}
        <div>
          <dt className="fp-micro text-ink-muted">Risks</dt>
          <dd className="text-xl font-bold tabular-nums text-ink">
            {risks}
            {eur > 0 ? <span className="text-sm font-semibold"> · €{eur.toLocaleString("en-US")}</span> : null}
          </dd>
        </div>
      </dl>

      {flags.length > 0 && (
        <section className="space-y-1">
          <p className="fp-micro text-ink-muted">Risks for the planner</p>
          <ul className="space-y-1 text-sm text-ink">
            {flags.map((f, i) => (
              <li key={`${f.code}-${i}`} className="flex justify-between gap-3">
                <span className="min-w-0">{getHazardMeta(f.code, f.rule).shortTitle}</span>
                {f.risk_eur ? (
                  <span className="shrink-0 tabular-nums text-ink-muted">€{f.risk_eur.toLocaleString("en-US")}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {shown.length > 0 && (
        <section className="space-y-1">
          <p className="fp-micro text-ink-muted">Answers, each with its proof</p>
          <ul className="divide-y divide-border-subtle text-sm">
            {shown.map((a, i) => {
              const proof = showProof(a);
              return (
                <li key={i} className="py-1.5">
                  <span className="block text-ink-muted">{a.label}</span>
                  <span className="block break-words font-medium text-ink">{showValue(a)}</span>
                  {proof && <span className="fp-micro block text-ink-muted">{proof}</span>}
                </li>
              );
            })}
          </ul>
          {filled.length > shown.length && (
            <p className="text-xs text-ink-muted">and {filled.length - shown.length} more answers</p>
          )}
        </section>
      )}

      {todoList && (
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-ink">Still open:</span> {todoList}. These travel with the report.
        </p>
      )}
    </div>
  );
}
