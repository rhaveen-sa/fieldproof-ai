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

export function readSubmission(): FieldAppSubmission | null {
  try {
    const raw = window.localStorage.getItem(SUBMISSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FieldAppSubmission) : null;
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
