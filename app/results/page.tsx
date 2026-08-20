"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { domainScores, scoreAudit } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";

export default function ResultsPage() {
  const { map, ready, reset } = useAuditResults();
  const score = scoreAudit(map);
  const domains = domainScores(map);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Audit Result"
        title="نتيجة الامتثال"
        description="مطابقة لمنطق ورقة Audit Result: مطبّق، غير مطبّق، غير منطبق، ونسبة Compliance."
        actions={
          <Button type="button" variant="outline" className="cursor-pointer" onClick={reset}>
            إعادة التعيين
          </Button>
        }
      />
      <HonestyNote>
        {!ready
          ? "جاري قراءة الحالة المحلية…"
          : "النسب تُحسب من إجاباتك المحفوظة في المتصفح فقط — ليست شهادة امتثال رسمية."}
      </HonestyNote>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Implemented" value={score.implemented} />
        <Stat label="Not Implemented" value={score.notImplemented} />
        <Stat label="N/A" value={score.na} />
        <Stat label="Pending" value={score.pending} />
      </div>
      <div className="mt-6 rounded-2xl border bg-card p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Compliance</p>
            <p className="font-heading text-4xl font-bold tabular">{score.compliance}%</p>
          </div>
          <p className="text-xs text-muted-foreground">
            مطبّق ÷ (مطبّق + غير مطبّق) · المنطبق: {score.applicable}
          </p>
        </div>
        <Progress value={score.compliance} className="mt-4" />
      </div>
      <div className="mt-6 space-y-3">
        {domains.map((d) => (
          <Link
            key={d.id}
            href={`/audit/${d.id}`}
            className="block cursor-pointer rounded-2xl border bg-card p-4 hover:border-gold/50"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-medium">{d.ar}</h2>
              <span className="tabular text-sm font-semibold">{d.compliance}%</span>
            </div>
            <Progress value={d.compliance} className="mt-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              مطبّق {d.implemented} · غير مطبّق {d.notImplemented} · N/A {d.na} · معلّق {d.pending}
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
