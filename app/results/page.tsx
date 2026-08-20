"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { LiveScoreBar } from "@/components/audit/live-score-bar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CL_WEIGHTS, domainScores, scoreAudit } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";

export default function ResultsPage() {
  const { map, ready, reset } = useAuditResults();
  const score = scoreAudit(map);
  const domains = domainScores(map);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Audit Result"
        title="نتيجة الامتثال الموزّعة"
        description="نسبة على كل ضابط حسب وزن CL 1/2/3 — تُعاد حسابها بعد كل عملية وسم."
        actions={
          <Button type="button" variant="outline" className="cursor-pointer" onClick={reset}>
            إعادة التعيين
          </Button>
        }
      />
      <LiveScoreBar map={map} ready={ready} />
      <HonestyNote>
        {!ready
          ? "جاري قراءة الحالة…"
          : `تدقيق الصيغة: ${score.formulaAr}. المقام يشمل كل الضوابط (${score.maxPoints} نقطة)، وليس فقط ما طُبّق.`}
      </HonestyNote>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Implemented" value={score.implemented} />
        <Stat label="Not Implemented" value={score.notImplemented} />
        <Stat label="N/A" value={score.na} />
        <Stat label="Pending" value={score.pending} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {score.byCl.map((b) => (
          <div key={b.cl} className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                {b.cl} · وزن {CL_WEIGHTS[b.cl]}
              </p>
              <p className="font-heading text-2xl font-bold tabular">{b.percent}%</p>
            </div>
            <Progress value={b.percent} className="mt-3" />
            <p className="mt-2 text-xs text-muted-foreground">
              {b.earnedPoints}/{b.maxPoints} نقطة · مطبّق {b.implemented} · غير مطبّق{" "}
              {b.notImplemented} · N/A {b.na} · معلّق {b.pending}
            </p>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">حسب المجال</h2>
          <Link href="/scoring" className="text-xs text-copper underline-offset-4 hover:underline">
            آلية الحساب
          </Link>
        </div>
        {domains.map((d) => (
          <Link
            key={d.id}
            href={`/audit/${d.id}`}
            className="block cursor-pointer rounded-2xl border bg-card p-4 hover:border-gold/50"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-medium">{d.ar}</h3>
              <span className="tabular text-sm font-semibold">{d.compliance}%</span>
            </div>
            <Progress value={d.compliance} className="mt-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              {d.earnedPoints}/{d.maxPoints} نقطة · مطبّق {d.implemented} · غير مطبّق{" "}
              {d.notImplemented} · N/A {d.na} · معلّق {d.pending}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs text-muted-foreground" dir="ltr">
        {label}
      </p>
      <p className="mt-1 font-heading text-3xl font-bold tabular">{value}</p>
    </div>
  );
}
