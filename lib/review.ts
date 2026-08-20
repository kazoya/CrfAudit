/**
 * دورة مراجعة المدقق — مستوحاة من أنماط isms (جولات مراجعة) وAuditPilot (CAPA):
 * إعداد → إرسال للمدقق → ملاحظات/خطوات تالية → طلب تعديل أو اعتماد.
 */

import type { AuditMap, AuditStatus } from "@/lib/crf";
import { scoreAudit } from "@/lib/crf";

export type AppRole = "preparer" | "auditor";

export type ReviewRoundStatus =
  | "draft"
  | "submitted"
  | "changes_requested"
  | "approved";

export type FindingLevel = "none" | "minor" | "major" | "critical";

export type ControlReview = {
  controlId: string;
  note: string;
  nextSteps: string;
  finding: FindingLevel;
};

export type ReviewEvent = {
  at: string;
  by: AppRole;
  action: string;
  detail?: string;
};

export type ReviewPackage = {
  id: string;
  round: number;
  status: ReviewRoundStatus;
  preparerName: string;
  auditorName: string;
  submittedAt?: string;
  decidedAt?: string;
  snapshot: AuditMap;
  scoreAtSubmit: { compliance: number; earnedPoints: number; maxPoints: number };
  overallNotes: string;
  overallNextSteps: string;
  controlReviews: Record<string, ControlReview>;
  history: ReviewEvent[];
};

export const ROLE_STORAGE_KEY = "crf-app-role-v1";
export const REVIEW_STORAGE_KEY = "crf-review-package-v1";

export const FINDING_LABELS: Record<FindingLevel, string> = {
  none: "بلا ملاحظة",
  minor: "طفيفة",
  major: "جوهرية",
  critical: "حرجة",
};

export const REVIEW_STATUS_LABELS: Record<ReviewRoundStatus, string> = {
  draft: "مسودة — لم يُرسل",
  submitted: "مُرسل للمدقق — بانتظار المراجعة",
  changes_requested: "طلب المدقق تعديلات",
  approved: "معتمد من المدقق",
};

export function emptyControlReview(controlId: string): ControlReview {
  return { controlId, note: "", nextSteps: "", finding: "none" };
}

export function createDraftPackage(map: AuditMap): ReviewPackage {
  const score = scoreAudit(map);
  return {
    id: `rev_${Date.now()}`,
    round: 1,
    status: "draft",
    preparerName: "معدّ الامتثال",
    auditorName: "المدقق",
    snapshot: { ...map },
    scoreAtSubmit: {
      compliance: score.compliance,
      earnedPoints: score.earnedPoints,
      maxPoints: score.maxPoints,
    },
    overallNotes: "",
    overallNextSteps: "",
    controlReviews: {},
    history: [
      {
        at: new Date().toISOString(),
        by: "preparer",
        action: "إنشاء مسودة حزمة مراجعة",
      },
    ],
  };
}

export function isLockedForPreparer(status: ReviewRoundStatus): boolean {
  return status === "submitted" || status === "approved";
}

export function canPreparerEdit(status: ReviewRoundStatus): boolean {
  return status === "draft" || status === "changes_requested";
}

export function submitToAuditor(pkg: ReviewPackage, map: AuditMap): ReviewPackage {
  const score = scoreAudit(map);
  return {
    ...pkg,
    status: "submitted",
    submittedAt: new Date().toISOString(),
    snapshot: { ...map },
    scoreAtSubmit: {
      compliance: score.compliance,
      earnedPoints: score.earnedPoints,
      maxPoints: score.maxPoints,
    },
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "preparer",
        action: "أرسل للمدقق",
        detail: `جولة ${pkg.round} · امتثال ${score.compliance}%`,
      },
    ],
  };
}

export function requestChanges(pkg: ReviewPackage): ReviewPackage {
  return {
    ...pkg,
    status: "changes_requested",
    decidedAt: new Date().toISOString(),
    round: pkg.round + 1,
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "auditor",
        action: "طلب تعديلات (إعادة للمعدّ)",
        detail: pkg.overallNextSteps.slice(0, 120) || undefined,
      },
    ],
  };
}

export function approvePackage(pkg: ReviewPackage): ReviewPackage {
  return {
    ...pkg,
    status: "approved",
    decidedAt: new Date().toISOString(),
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "auditor",
        action: "اعتماد الجولة",
        detail: pkg.overallNotes.slice(0, 120) || undefined,
      },
    ],
  };
}

export function upsertControlReview(
  pkg: ReviewPackage,
  controlId: string,
  patch: Partial<ControlReview>,
): ReviewPackage {
  const prev = pkg.controlReviews[controlId] ?? emptyControlReview(controlId);
  return {
    ...pkg,
    controlReviews: {
      ...pkg.controlReviews,
      [controlId]: { ...prev, ...patch, controlId },
    },
  };
}

export function loadRole(): AppRole {
  if (typeof window === "undefined") return "preparer";
  const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
  return raw === "auditor" ? "auditor" : "preparer";
}

export function saveRole(role: AppRole) {
  window.localStorage.setItem(ROLE_STORAGE_KEY, role);
}

export function loadReviewPackage(): ReviewPackage | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ReviewPackage;
  } catch {
    return null;
  }
}

export function saveReviewPackage(pkg: ReviewPackage) {
  window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(pkg));
}

export function statusLabelAr(s: AuditStatus): string {
  if (s === "Implemented") return "مطبّق";
  if (s === "N/A") return "غير منطبق (N/A)";
  return "غير مطبّق";
}
