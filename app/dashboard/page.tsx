"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { HumanInTheLoop } from "@/components/shared/human-loop";
import { HonestyNote } from "@/components/shared/demo-badge";
import { LiveScoreBar } from "@/components/audit/live-score-bar";
import { CL_WEIGHTS, domainScores, scoreAudit } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";

export default function DashboardPage() {
  const { map, ready } = useAuditResults();
  const score = scoreAudit(map);
  const domains = domainScores(map);
  const chartData = domains.map((d) => ({
    name: d.ar.replace("إدارة ", "").replace("الأمن ", ""),
    compliance: d.compliance,
  }));
  const clChart = score.byCl.map((b) => ({
    name: b.cl,
    compliance: b.percent,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Executive Dashboard"
        title="لوحة قيادة الامتثال CRF"
        description="نسبة إنتاج موزّعة على كل ضابط حسب CL — للمستثمر ولجنة الامتثال."
      />
      <LiveScoreBar map={map} ready={ready} />
      <HonestyNote>
        {ready
          ? `الامتثال الموزون ${score.compliance}% · ${score.formulaAr}`
          : "تحميل…"}
      </HonestyNote>
      <HumanInTheLoop />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi title="النسبة الموزّعة" value={`${score.compliance}%`} />
        <Kpi title="نقاط مكتسبة" value={`${score.earnedPoints}/${score.maxPoints}`} />
        <Kpi title="معلّقة (وزنها في المقام)" value={String(score.pending)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {score.byCl.map((b) => (
          <div key={b.cl} className="rounded-2xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              {b.cl} · وزن الوحدة {CL_WEIGHTS[b.cl]}
            </p>
            <p className="mt-1 font-heading text-3xl font-bold tabular">{b.percent}%</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-72 rounded-2xl border bg-card p-4">
          <p className="mb-3 text-sm font-medium">امتثال حسب المجال</p>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="compliance" fill="#0284c7" radius={[6, 6, 0, 0]} name="%" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="h-72 rounded-2xl border bg-card p-4">
          <p className="mb-3 text-sm font-medium">امتثال حسب CL</p>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={clChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="compliance" fill="#0e4d6b" radius={[6, 6, 0, 0]} name="%" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Kpi({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className="mt-1 font-heading text-3xl font-bold">{value}</p>
    </div>
  );
}
