/**
 * حزمة أوديت قابلة للتنزيل / التعديل / إعادة الرفع.
 */

import {
  COMPANY_STORAGE_KEY,
  crfData,
  emptyAuditMap,
  migrateAuditMap,
  normalizeStatus,
  type AuditMap,
} from "@/lib/crf";
import {
  PACKAGE_SCHEMA,
  type ReviewPackage,
  createDraftPackage,
  migrateControlReview,
  scoreAfterAuditorDecisions,
} from "@/lib/review";
import { addEvidence, listEvidence } from "@/lib/evidence";

export type PackageEvidenceFile = {
  controlId: string;
  fileName: string;
  mime: string;
  /** base64 بدون data: prefix */
  contentBase64: string;
};

export type CrfPortablePackage = {
  schema: typeof PACKAGE_SCHEMA;
  exportedAt: string;
  companyName: string;
  companyDetails: Record<string, string>;
  /** ادّعاء الشركة لكل ضابط */
  statuses: AuditMap;
  /** ملفات أدلة اختيارية (للمثال الحي وإعادة الرفع) */
  evidenceFiles: PackageEvidenceFile[];
  /** حزمة مراجعة المدقق إن وُجدت */
  review: ReviewPackage | null;
  instructionsAr: string[];
};

export function buildPortablePackage(input: {
  map: AuditMap;
  review: ReviewPackage | null;
  companyName?: string;
  companyDetails?: Record<string, string>;
  evidenceFiles?: PackageEvidenceFile[];
}): CrfPortablePackage {
  return {
    schema: PACKAGE_SCHEMA,
    exportedAt: new Date().toISOString(),
    companyName: input.companyName || input.review?.companyName || "شركة تجريبية",
    companyDetails: input.companyDetails ?? {},
    statuses: input.map,
    evidenceFiles: input.evidenceFiles ?? [],
    review: input.review,
    instructionsAr: [
      "1) عدّل حقل statuses لكل ضابط: Implemented | Not Implemented | N/A",
      "2) أضف ملفات في evidenceFiles (base64) أو ارفعها من واجهة المنصة بعد الاستيراد",
      "3) ارفع الملف من صفحة «الحزمة والمثال» ثم اضغط أرسل للمدقق",
      "4) المدقق يقبل أو يرفض تغطية كل نقطة، ثم نزّل نتيجة الأوديت",
      "5) عدّل المرفوض وأعد الرفع لجولة جديدة",
    ],
  };
}

export function parsePortablePackage(raw: unknown): CrfPortablePackage {
  const data = raw as CrfPortablePackage;
  if (!data || data.schema !== PACKAGE_SCHEMA) {
    throw new Error("ملف غير متوافق — توقّعنا crf-audit-package-v1");
  }
  const statuses = migrateAuditMap(data.statuses as Record<string, unknown>);
  let review = data.review;
  if (review) {
    const controlReviews: ReviewPackage["controlReviews"] = {};
    for (const [id, r] of Object.entries(review.controlReviews ?? {})) {
      controlReviews[id] = migrateControlReview({ ...r, controlId: id });
    }
    review = {
      ...review,
      snapshot: migrateAuditMap(review.snapshot as Record<string, unknown>),
      controlReviews,
    };
  }
  return {
    ...data,
    statuses,
    evidenceFiles: data.evidenceFiles ?? [],
    review,
    companyDetails: data.companyDetails ?? {},
    instructionsAr: data.instructionsAr ?? [],
  };
}

export async function applyPortablePackage(
  pkg: CrfPortablePackage,
  opts: {
    persistMap: (map: AuditMap) => void;
    persistReview: (review: ReviewPackage) => void;
  },
) {
  opts.persistMap(pkg.statuses);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      COMPANY_STORAGE_KEY,
      JSON.stringify({
        "Company Name": pkg.companyName,
        ...pkg.companyDetails,
      }),
    );
  }

  const review =
    pkg.review ??
    createDraftPackage(pkg.statuses, pkg.companyName);
  review.companyName = pkg.companyName;
  review.snapshot = { ...pkg.statuses };
  opts.persistReview(review);

  for (const file of pkg.evidenceFiles) {
    const existing = await listEvidence(file.controlId);
    if (existing.some((e) => e.fileName === file.fileName)) continue;
    const bin = Uint8Array.from(atob(file.contentBase64), (c) => c.charCodeAt(0));
    const blob = new Blob([bin], { type: file.mime || "application/octet-stream" });
    const f = new File([blob], file.fileName, { type: file.mime });
    await addEvidence(file.controlId, f);
  }
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildAuditReportHtml(pkg: ReviewPackage, map: AuditMap): string {
  const claim = scoreAfterAuditorDecisions(map, {});
  void claim;
  const after = scoreAfterAuditorDecisions(
    pkg.snapshot ?? map,
    pkg.controlReviews,
  );
  const rows = crfData.controls
    .map((c) => {
      const status = normalizeStatus((pkg.snapshot ?? map)[c.id]);
      const r = pkg.controlReviews[c.id];
      const cov = r?.coverage ?? "undecided";
      return `<tr>
        <td>${c.id}</td>
        <td>${c.cl}</td>
        <td>${c.domainAr}</td>
        <td>${status}</td>
        <td>${cov}</td>
        <td>${(r?.note || "").replace(/</g, "&lt;")}</td>
        <td>${(r?.nextSteps || "").replace(/</g, "&lt;")}</td>
      </tr>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"/>
<title>تقرير أوديت CRF — ${pkg.companyName || "شركة"}</title>
<style>
body{font-family:Tahoma,Arial,sans-serif;margin:24px;color:#0f172a;background:#f8fafc}
h1{font-size:22px} h2{font-size:16px;margin-top:28px}
.card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:16px;margin:12px 0}
table{width:100%;border-collapse:collapse;font-size:12px}
th,td{border:1px solid #e2e8f0;padding:6px 8px;vertical-align:top}
th{background:#0e4d6b;color:#fff}
.ok{color:#0f766e;font-weight:bold}.no{color:#b91c1c;font-weight:bold}
</style>
</head>
<body>
<h1>تقرير نتيجة أوديت CRF</h1>
<div class="card">
<p><strong>الشركة:</strong> ${pkg.companyName || "—"}</p>
<p><strong>حالة الحزمة:</strong> ${pkg.status} · جولة ${pkg.round}</p>
<p><strong>امتثال ادّعاء الشركة عند التقديم:</strong> ${pkg.scoreAtSubmit.compliance}%</p>
<p><strong>امتثال بعد قبول المدقق:</strong> <span class="ok">${after.compliance}%</span>
(${after.earnedPoints}/${after.maxPoints}) — مقبول ${after.accepted} · مرفوض ${after.rejected} · لم يُبتّ ${after.undecided}</p>
<p><strong>ملاحظات عامة:</strong> ${(pkg.overallNotes || "—").replace(/</g, "&lt;")}</p>
<p><strong>خطوات تالية:</strong> ${(pkg.overallNextSteps || "—").replace(/</g, "&lt;")}</p>
</div>
<h2>تفصيل الضوابط</h2>
<table>
<thead><tr><th>الضابط</th><th>CL</th><th>المجال</th><th>ادّعاء الشركة</th><th>قرار المدقق</th><th>ملاحظة</th><th>خطوات تالية</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<p style="margin-top:24px;font-size:11px;color:#64748b">تولّد من منصة CRF Audit — قابل للمراجعة والتعديل ثم إعادة الرفع كحزمة JSON.</p>
</body></html>`;
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function emptyMapAllNotImplemented(): AuditMap {
  return emptyAuditMap();
}

/** UTF-8 → base64 للمتصفح والعقدة */
export function utf8ToBase64(text: string): string {
  if (typeof window !== "undefined" && typeof btoa === "function") {
    return btoa(unescape(encodeURIComponent(text)));
  }
  return Buffer.from(text, "utf8").toString("base64");
}
