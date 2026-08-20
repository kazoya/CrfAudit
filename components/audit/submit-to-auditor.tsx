"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuditResults } from "@/lib/use-audit";
import { useReview } from "@/lib/review-context";
import {
  REVIEW_STATUS_LABELS,
  canPreparerEdit,
  isLockedForPreparer,
} from "@/lib/review";

export function SubmitToAuditorBar() {
  const { map, ready } = useAuditResults();
  const { role, pkg, sendToAuditor, ready: reviewReady } = useReview();

  if (!ready || !reviewReady) return null;

  const status = pkg?.status ?? "draft";
  const locked = pkg ? isLockedForPreparer(status) : false;

  if (role === "auditor") {
    return (
      <div className="rounded-2xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm text-teal-950">
        أنت الآن بدور <strong>المدقق</strong>. راجع الأدلة والملاحظات ثم اعتمد أو اطلب تعديلاً من{" "}
        <Link href="/auditor" className="underline underline-offset-4">
          مساحة المدقق
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">دورة الإرسال للمدقق</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            الحالة: {REVIEW_STATUS_LABELS[status]}
            {pkg ? ` · جولة ${pkg.round}` : null}
            {locked
              ? " — الحالات والأدلة مجمّدة حتى يُعيد المدقق الحزمة أو يعتمدها."
              : " — بعد الإرسال يتوقف التعديل ويبدأ دور المدقق (ملاحظات + خطوات تالية/CAPA)."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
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
                  "إرسال الحزمة للمدقق؟\n\nسيُجمَّد وسم الضوابط لهذه الجولة، وينتقل الدور للمدقق لمراجعة الأدلة وكتابة الملاحظات والخطوات التالية.",
                );
                if (!ok) return;
                sendToAuditor(map);
                toast.success("أُرسلت الحزمة للمدقق — تم التحويل لدور المدقق");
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
