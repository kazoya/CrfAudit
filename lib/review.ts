/**
 * دورة المنصة:
 * 1) الشركة (المعدّ): يحدد مطبّق / غير مطبّق / غير منطبق + يرفع أدلة التغطية
 * 2) الإرسال للمدقق (الوكيل)
 * 3) المدقق: لكل نقطة يقبل التغطية أو يرفضها + ملاحظات وخطوات تالية
 * 4) تنزيل نتيجة الأوديت → تعديل → إعادة رفع للتقييم من جديد
 */

import type { AuditMap, AuditStatus } from "@/lib/crf";
import {
  clWeight,
  crfData,
  earnedPoints,
  normalizeStatus,
  scoreAudit,
} from "@/lib/crf";

export type AppRole = "preparer" | "auditor";

export type ReviewRoundStatus =
  | "draft"
  | "submitted"
  | "changes_requested"
  | "approved";

/** قرار المدقق: هل الدليل يغطي الضابط فعلاً؟ */
export type CoverageDecision = "undecided" | "accepted" | "rejected";

export type FindingLevel = "none" | "minor" | "major" | "critical";

export type ControlReview = {
  controlId: string;
  /** قبول/رفض تغطية الدليل للنقطة */
  coverage: CoverageDecision;
  note: string;
  nextSteps: string;
  finding: FindingLevel;
  decidedAt?: string;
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
  companyName?: string;
  submittedAt?: string;
  decidedAt?: string;
  snapshot: AuditMap;
  scoreAtSubmit: { compliance: number; earnedPoints: number; maxPoints: number };
  /** نتيجة بعد قرارات القبول/الرفض */
  scoreAfterReview?: { compliance: number; earnedPoints: number; maxPoints: number };
  overallNotes: string;
  overallNextSteps: string;
  controlReviews: Record<string, ControlReview>;
  history: ReviewEvent[];
};

export const ROLE_STORAGE_KEY = "crf-app-role-v1";
export const REVIEW_STORAGE_KEY = "crf-review-package-v2";
export const PACKAGE_SCHEMA = "crf-audit-package-v1" as const;

export const FINDING_LABELS: Record<FindingLevel, string> = {
  none: "بلا ملاحظة",
  minor: "طفيفة",
  major: "جوهرية",
  critical: "حرجة",
};

export const COVERAGE_LABELS: Record<CoverageDecision, string> = {
  undecided: "لم يُبتّ بعد",
  accepted: "مقبول — يغطي النقطة",
  rejected: "مرفوض — لا يكفي للتغطية",
};

export const REVIEW_STATUS_LABELS: Record<ReviewRoundStatus, string> = {
  draft: "مسودة — الشركة تجهّز الأدلة",
  submitted: "مُرسل للمدقق — بانتظار قبول/رفض كل نقطة",
  changes_requested: "أُعيدت للشركة للتعديل",
  approved: "نتيجة أوديت معتمدة",
};

export function emptyControlReview(controlId: string): ControlReview {
  return {
    controlId,
    coverage: "undecided",
    note: "",
    nextSteps: "",
    finding: "none",
  };
}

export function migrateControlReview(raw: Partial<ControlReview> & { controlId: string }): ControlReview {
  return {
    ...emptyControlReview(raw.controlId),
    ...raw,
    coverage: raw.coverage ?? "undecided",
  };
}

export function createDraftPackage(map: AuditMap, companyName = ""): ReviewPackage {
  const score = scoreAudit(map);
  return {
    id: `rev_${Date.now()}`,
    round: 1,
    status: "draft",
    preparerName: "معدّ الشركة",
    auditorName: "وكيل التدقيق",
    companyName,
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
        action: "إنشاء مسودة حزمة أوديت",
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

/**
 * النقاط النهائية بعد قرار المدقق:
 * - مقبول + (مطبّق أو غير منطبق) = كامل الوزن
 * - مرفوض أو غير مطبّق أو لم يُبتّ = صفر في نتيجة الأوديت الرسمية
 */
export function scoreAfterAuditorDecisions(
  map: AuditMap,
  reviews: Record<string, ControlReview>,
) {
  let maxPoints = 0;
  let earned = 0;
  let accepted = 0;
  let rejected = 0;
  let undecided = 0;

  for (const c of crfData.controls) {
    const claim = normalizeStatus(map[c.id]);
    const w = clWeight(c.cl);
    maxPoints += w;
    const review = reviews[c.id];
    const coverage = review?.coverage ?? "undecided";

    if (coverage === "accepted") accepted += 1;
    else if (coverage === "rejected") rejected += 1;
    else undecided += 1;

    if (coverage === "accepted" && (claim === "Implemented" || claim === "N/A")) {
      earned += w;
    }
  }

  const compliance = maxPoints <= 0 ? 0 : Math.round((earned / maxPoints) * 100);
  return {
    compliance,
    earnedPoints: earned,
    maxPoints,
    accepted,
    rejected,
    undecided,
    formulaAr: `${earned} ÷ ${maxPoints} = ${compliance}% (بعد قبول المدقق فقط)`,
  };
}

export function submitToAuditor(pkg: ReviewPackage, map: AuditMap): ReviewPackage {
  const score = scoreAudit(map);
  // عند كل إرسال جديد: إعادة قرارات القبول إلى undecided للنقاط التي تغيّرت حالتها
  const reviews: Record<string, ControlReview> = { ...pkg.controlReviews };
  for (const id of Object.keys(map)) {
    const prevSnap = pkg.snapshot[id as keyof AuditMap];
    if (prevSnap !== map[id] && reviews[id]) {
      reviews[id] = {
        ...reviews[id],
        coverage: "undecided",
        decidedAt: undefined,
      };
    }
  }
  return {
    ...pkg,
    status: "submitted",
    submittedAt: new Date().toISOString(),
    snapshot: { ...map },
    controlReviews: reviews,
    scoreAtSubmit: {
      compliance: score.compliance,
      earnedPoints: score.earnedPoints,
      maxPoints: score.maxPoints,
    },
    scoreAfterReview: undefined,
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "preparer",
        action: "قدّم الحزمة للمدقق مع الأدلة",
        detail: `جولة ${pkg.round} · ادّعاء امتثال ${score.compliance}%`,
      },
    ],
  };
}

export function requestChanges(pkg: ReviewPackage): ReviewPackage {
  const after = scoreAfterAuditorDecisions(pkg.snapshot, pkg.controlReviews);
  return {
    ...pkg,
    status: "changes_requested",
    decidedAt: new Date().toISOString(),
    round: pkg.round + 1,
    scoreAfterReview: {
      compliance: after.compliance,
      earnedPoints: after.earnedPoints,
      maxPoints: after.maxPoints,
    },
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "auditor",
        action: "رفض جزئي / طلب تعديل وإعادة رفع",
        detail: `نتيجة مؤقتة ${after.compliance}% · مرفوض ${after.rejected} · مقبول ${after.accepted}`,
      },
    ],
  };
}

export function approvePackage(pkg: ReviewPackage): ReviewPackage {
  const after = scoreAfterAuditorDecisions(pkg.snapshot, pkg.controlReviews);
  return {
    ...pkg,
    status: "approved",
    decidedAt: new Date().toISOString(),
    scoreAfterReview: {
      compliance: after.compliance,
      earnedPoints: after.earnedPoints,
      maxPoints: after.maxPoints,
    },
    history: [
      ...pkg.history,
      {
        at: new Date().toISOString(),
        by: "auditor",
        action: "اعتماد نتيجة الأوديت",
        detail: `امتثال معتمد ${after.compliance}% (${after.earnedPoints}/${after.maxPoints})`,
      },
    ],
  };
}

export function upsertControlReview(
  pkg: ReviewPackage,
  controlId: string,
  patch: Partial<ControlReview>,
): ReviewPackage {
  const prev = migrateControlReview(pkg.controlReviews[controlId] ?? emptyControlReview(controlId));
  const nextReview: ControlReview = {
    ...prev,
    ...patch,
    controlId,
    decidedAt:
      patch.coverage && patch.coverage !== "undecided"
        ? new Date().toISOString()
        : prev.decidedAt,
  };
  const controlReviews = { ...pkg.controlReviews, [controlId]: nextReview };
  const after = scoreAfterAuditorDecisions(pkg.snapshot, controlReviews);
  return {
    ...pkg,
    controlReviews,
    scoreAfterReview: {
      compliance: after.compliance,
      earnedPoints: after.earnedPoints,
      maxPoints: after.maxPoints,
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
    const raw =
      window.localStorage.getItem(REVIEW_STORAGE_KEY) ||
      window.localStorage.getItem("crf-review-package-v1");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReviewPackage;
    const controlReviews: Record<string, ControlReview> = {};
    for (const [id, r] of Object.entries(parsed.controlReviews ?? {})) {
      controlReviews[id] = migrateControlReview({ ...r, controlId: id });
    }
    return { ...parsed, controlReviews };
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

export function countCoverage(pkg: ReviewPackage) {
  let accepted = 0;
  let rejected = 0;
  let undecided = 0;
  for (const c of crfData.controls) {
    const cov = pkg.controlReviews[c.id]?.coverage ?? "undecided";
    if (cov === "accepted") accepted += 1;
    else if (cov === "rejected") rejected += 1;
    else undecided += 1;
  }
  return { accepted, rejected, undecided, total: crfData.controls.length };
}

/** للتوافق مع استيراد قديم */
export { earnedPoints };
