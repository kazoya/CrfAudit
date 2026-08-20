"use client";

import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { CL_WEIGHTS, scoreAudit, type AuditMap } from "@/lib/crf";

export function LiveScoreBar({ map, ready }: { map: AuditMap; ready: boolean }) {
  const score = scoreAudit(map);
  if (!ready) {
    return (
      <div className="rounded-2xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        جاري مزامنة النسبة…
      </div>
    );
  }
  return (
    <div className="sticky top-[4.75rem] z-20 space-y-3 rounded-2xl border border-primary/25 bg-card/95 p-4 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">
            النسبة الكلية · كل الـ {score.total} ضابطاً في المقام
          </p>
          <p className="font-heading text-3xl font-bold tabular text-primary">{score.compliance}%</p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground" dir="ltr">
            {score.earnedPoints} / {score.maxPoints} نقطة · {score.formulaAr}
          </p>
        </div>
        <Link href="/scoring" className="text-xs text-copper underline-offset-4 hover:underline">
          آلية الحساب
        </Link>
      </div>
      <Progress value={score.compliance} />
      <p className="text-[11px] leading-5 text-muted-foreground">
        مطبّق {score.implemented} · غير مطبّق {score.notImplemented} · N/A {score.na} ·{" "}
        <span className="font-medium text-foreground">معلّق {score.pending}</span>
        {score.pending > 0
          ? ` — المعلّق يخفض النسبة الكلية لأن وزنه يبقى في المقام.`
          : " — لا معلّق؛ النسبة تعكس الحالات المحسومة فقط."}
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {score.byCl.map((b) => (
          <div key={b.cl} className="rounded-xl border bg-background px-3 py-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">
                {b.cl} · وزن {CL_WEIGHTS[b.cl]}
              </span>
              <span className="tabular font-semibold">{b.percent}%</span>
            </div>
            <Progress value={b.percent} className="mt-1.5 h-1.5" />
            <p className="mt-1 text-[10px] text-muted-foreground">
              {b.earnedPoints}/{b.maxPoints} نقطة · ضمن {b.count} ضابط
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
