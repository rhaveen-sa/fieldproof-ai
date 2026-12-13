/** Hand-off from the Field App to the Office Desk on the same device (no server on the public site). */
export const SUBMISSION_STORAGE_KEY = "fieldproof_last_submission_v1";
export const SUBMISSION_EVENT = "fieldproof:submission";

export interface FieldAppSubmission {
  visit_id?: string;
  exported_at?: string;
  total_photos_captured?: number;
  open_warnings?: string[];
  /** The same open points the Field App shows after Send, so both sides show one number. */
  open_points?: Array<{ kind: string; title: string }>;
  checklist_answers?: Array<{ item_id: string; status: string }>;
  question_answers?: Array<{ item_id: string; status: string; value: unknown }>;
  compliance_flags?: Array<{ code: string; rule?: string; risk_eur?: number; reason?: string }>;
  total_compliance_risk_eur?: number;
  customer_signature?: { status: string };
}

export function saveSubmission(payload: FieldAppSubmission): void {
  try {
    window.localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be full or blocked. The send screen still shows.
  }
  window.dispatchEvent(new Event(SUBMISSION_EVENT));
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Old or damaged saved data must never crash the Office Desk. Fields of the wrong type are dropped. */
function cleanSubmission(value: unknown): FieldAppSubmission | null {
  if (!isRecord(value)) return null;
  const out: Record<string, unknown> = { ...value };
  for (const key of ["open_points", "checklist_answers", "question_answers", "compliance_flags"]) {
    if (Array.isArray(out[key])) out[key] = (out[key] as unknown[]).filter(isRecord);
    else delete out[key];
  }
  if (Array.isArray(out.open_warnings)) out.open_warnings = out.open_warnings.filter((w) => typeof w === "string");
  else delete out.open_warnings;
  for (const key of ["total_photos_captured", "total_compliance_risk_eur"]) {
    if (typeof out[key] !== "number") delete out[key];
  }
  if (!isRecord(out.customer_signature)) delete out.customer_signature;
  if (typeof out.exported_at !== "string" || Number.isNaN(Date.parse(out.exported_at))) delete out.exported_at;
  return out as FieldAppSubmission;
}

export function readSubmission(): FieldAppSubmission | null {
  try {
    const raw = window.localStorage.getItem(SUBMISSION_STORAGE_KEY);
    return raw ? cleanSubmission(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function clearSubmission(): void {
  try {
    window.localStorage.removeItem(SUBMISSION_STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(SUBMISSION_EVENT));
}
