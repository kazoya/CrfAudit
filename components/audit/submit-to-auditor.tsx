"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuditResults } from "@/lib/use-audit";
import { useReview } from "@/lib/review-context";
import {
  REVIEW_STATUS_LABELS,
  canPreparerEdit,
  countCoverage,
  isLockedForPreparer,
  scoreAfterAuditorDecisions,
} from "@/lib/review";

export function SubmitToAuditorBar() {
  const { map, ready } = useAuditResults();
  const { role, pkg, sendToAuditor, ready: reviewReady } = useReview();

  if (!ready || !reviewReady) return null;

  const status = pkg?.status ?? "draft";
  const locked = pkg ? isLockedForPreparer(status) : false;
  const after = pkg
    ? scoreAfterAuditorDecisions(pkg.snapshot ?? map, pkg.controlReviews)
    : null;
  const cov = pkg ? countCoverage(pkg) : null;

  if (role === "auditor") {
    return (
      <div className="rounded-2xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm text-teal-950">
        دور <strong>وكيل التدقيق</strong>: لكل نقطة اقبل أو ارفض تغطية الدليل.{" "}
        <Link href="/auditor" className="underline underline-offset-4">
          مساحة المدقق
        </Link>
        {after ? ` · نتيجة القبول الآن ${after.compliance}%` : null}
        {cov ? ` (✓${cov.accepted} ✗${cov.rejected})` : null}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">تقديم أدلة الشركة للمدقق</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            أنت تحدد: مطبّق / غير مطبّق / غير منطبق + ترفع الأدلة. بعد الإرسال يقرر المدقق قبول أو رفض
            تغطية كل نقطة. الحالة: {REVIEW_STATUS_LABELS[status]}
            {pkg ? ` · جولة ${pkg.round}` : null}
            {locked ? " — مجمّد حتى إعادة من المدقق." : null}
          </p>
          {after && status !== "draft" ? (
            <p className="mt-1 text-xs text-primary">
              نتيجة بعد قرارات المدقق: {after.compliance}%
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm" className="cursor-pointer">
            <Link href="/package">مثال حي / تنزيل</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="cursor-pointer">
            <Link href="/auditor">مساحة المدقق</Link>
          </Button>
          {canPreparerEdit(status) ? (
            <Button
              type="button"
              size="sm"
              className="cursor-pointer"
              onClick={() => {
                const ok = window.confirm(
                  "تقديم الحزمة لوكيل التدقيق؟\n\nسيُجمَّد ادّعاء الضوابط، ويبدأ قبول/رفض تغطية كل نقطة حسب الأدلة.",
                );
                if (!ok) return;
                sendToAuditor(map);
                toast.success("قُدّمت الحزمة — دور المدقق الآن");
              }}
            >
              أرسل للمدقق
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
