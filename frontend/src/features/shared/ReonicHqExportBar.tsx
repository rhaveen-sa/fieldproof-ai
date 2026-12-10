import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Send,
  ShieldCheck,
} from "lucide-react";
import { ReonicReceipt } from "./ReonicReceipt";

export interface ReonicHqExportBarProps {
  /** Kept for callers. The step pills were removed (the app nav already shows the step). */
  activeStep: 1 | 2;
  missingCount: number;
  conflictCount: number;
  signaturePendingCount: number;
  reportFilename: string;
  buildReportPayload: () => Record<string, unknown>;
  compact?: boolean;
  optionalFollowUpAction?: React.ReactNode;
  /** When given, the panel leads with what the visit found. Open points follow as a to-do list. */
  riskCount?: number;
  riskEur?: number;
  /** The Office Desk checklist totals, shown again in the Reonic view so both agree. */
  answeredCount?: number;
  totalCount?: number;
}

export function ReonicHqExportBar({
  missingCount,
  conflictCount,
  signaturePendingCount,
  reportFilename,
  buildReportPayload,
  compact = false,
  optionalFollowUpAction,
  riskCount,
  riskEur,
  answeredCount,
  totalCount,
}: ReonicHqExportBarProps) {
  const [sentAt, setSentAt] = useState<string | null>(null);
  const [sentWithWarnings, setSentWithWarnings] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showJson, setShowJson] = useState(false);

  const openWarnings = useMemo(() => {
    const list: string[] = [];
    if (missingCount > 0) {
      list.push(`${missingCount} missing item${missingCount === 1 ? "" : "s"}`);
    }
    if (conflictCount > 0) {
      list.push(`${conflictCount} unresolved conflict${conflictCount === 1 ? "" : "s"}`);
    }
    if (signaturePendingCount > 0) {
      list.push(
        `${signaturePendingCount} signature${signaturePendingCount === 1 ? "" : "s"} pending`
      );
    }
    return list;
  }, [missingCount, conflictCount, signaturePendingCount]);

  const warningTotal = missingCount + conflictCount + signaturePendingCount;
  const isComplete = openWarnings.length === 0;
  const warningSummary = openWarnings.join(" · ");

  const buildEnrichedPayload = () => {
    const base = buildReportPayload();
    return {
      ...base,
      submission_mode: isComplete ? "complete" : "submitted_with_warnings",
      open_warnings: openWarnings,
    };
  };

  const sentPayload = useMemo<Record<string, unknown> | null>(() => {
    if (!showPreview && !sentAt) return null;
    return {
      ...buildReportPayload(),
      submission_mode: isComplete ? "complete" : "submitted_with_warnings",
      open_warnings: openWarnings,
    };
  }, [showPreview, sentAt, buildReportPayload, isComplete, openWarnings]);
  const jsonText = useMemo(() => (sentPayload ? JSON.stringify(sentPayload, null, 2) : ""), [sentPayload]);

  const handleSendToHq = () => {
    setSentAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    setSentWithWarnings(!isComplete);
    setShowPreview(true);
  };

  const handleCopy = () => {
    const text = jsonText || JSON.stringify(buildEnrichedPayload(), null, 2);
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const text = jsonText || JSON.stringify(buildEnrichedPayload(), null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = reportFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const leadWithRisks = !sentAt && !isComplete && riskCount !== undefined && riskCount > 0;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const todoList = [
    conflictCount > 0 ? `${plural(conflictCount, "conflict", "conflicts")} to decide` : null,
    missingCount > 0 ? `${plural(missingCount, "item", "items")} to fill after the visit` : null,
    signaturePendingCount > 0 ? `${plural(signaturePendingCount, "signature", "signatures")} to collect` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const sendButtonLabel = leadWithRisks
    ? "Send Report to Reonic HQ"
    : sentAt
    ? isComplete
      ? "Re-Send Report to Reonic HQ"
      : `Re-Send to Reonic HQ (${warningTotal} warning${warningTotal === 1 ? "" : "s"})`
    : isComplete
    ? "Send Report to Reonic HQ"
    : `Send Report to Reonic HQ (${warningTotal} warning${warningTotal === 1 ? "" : "s"})`;

  const statusLine = leadWithRisks
    ? `${plural(riskCount ?? 0, "risk", "risks")} found${riskEur ? `, €${riskEur.toLocaleString("en-US")}` : ""}, before install day`
    : sentAt
    ? sentWithWarnings
      ? `Sent w/ Warnings at ${sentAt}`
      : `Sent to Reonic HQ at ${sentAt}`
    : isComplete
    ? "Ready to send"
    : `${warningTotal} open point${warningTotal === 1 ? "" : "s"}`;

  return (
    <section className="space-y-3">
      <div
        className={
          compact
            ? "space-y-3"
            : "flex flex-col gap-3 border-y border-border-subtle py-3 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            {isComplete ? (
              <ShieldCheck className="h-4 w-4 shrink-0 text-status-ok" aria-hidden="true" />
            ) : sentAt ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            ) : null}
            <span>{statusLine}</span>
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            {isComplete
              ? "No missing items, no conflicts, signature captured."
              : leadWithRisks
              ? `To do: ${todoList}. You can send now. Open points travel with the report.`
              : `${warningSummary}. You can send now and follow up later.`}
          </p>
        </div>

        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${
            compact ? "" : "lg:shrink-0 lg:flex-nowrap"
          }`}
        >
          <button
            type="button"
            onClick={handleSendToHq}
            title={
              isComplete
                ? "Export verified Reonic checklist JSON to Reonic HQ"
                : `Send report now with open points (${warningSummary})`
            }
            className={`inline-flex min-h-[44px] items-center gap-1.5 bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition-opacity duration-150 hover:opacity-90 ${
              compact ? "order-first w-full justify-center" : "order-last"
            }`}
          >
            <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{sendButtonLabel}</span>
          </button>
          {optionalFollowUpAction}
        </div>
      </div>

      {showPreview && sentPayload && (
        <ReonicReceipt
          payload={sentPayload}
          builtAt={sentAt}
          answeredCount={answeredCount}
          totalCount={totalCount}
          riskCount={riskCount}
          riskEur={riskEur}
          todoList={todoList}
        />
      )}

      {showPreview && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <button
              type="button"
              onClick={() => setShowJson((v) => !v)}
              aria-expanded={showJson}
              className="inline-flex min-h-[44px] items-center text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              {showJson ? "Hide the data (JSON)" : "Show the data (JSON)"}
            </button>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
              >
                {copied ? <Check className="h-3 w-3 text-status-ok" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? "Copied" : "Copy JSON"}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
              >
                <Download className="h-3 w-3" />
                <span>Export .json</span>
              </button>
            </div>
          </div>
          {showJson && (
            <>
              <p className="fp-micro text-ink-muted">
                Reonic HQ payload · {isComplete ? "complete" : "submitted_with_warnings"}
              </p>
              <pre className="max-h-64 overflow-auto bg-surface-muted p-3 font-mono text-[11px] leading-relaxed text-ink">
                {jsonText}
              </pre>
            </>
          )}
        </div>
      )}
    </section>
  );
}
