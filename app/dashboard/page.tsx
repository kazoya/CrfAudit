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
import { domainScores, scoreAudit } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";

export default function DashboardPage() {
  const { map, ready } = useAuditResults();
  const score = scoreAudit(map);
  const domains = domainScores(map);
  const chartData = domains.map((d) => ({
    name: d.ar.replace("إدارة ", "").replace("الأمن ", ""),
    compliance: d.compliance,
    pending: d.pending,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Executive Dashboard"
        title="لوحة قيادة الامتثال CRF"
        description="نظرة لمدير الأمن: أين الفجوة، وأي مجال يُغلق أولاً، وكم ضابطاً ما زال معلّقاً."
      />
      <HonestyNote>
        {ready
          ? `الامتثال الحالي ${score.compliance}% على أساس إجاباتك المحلية.`
          : "تحميل…"}
      </HonestyNote>
      <HumanInTheLoop />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi title="نسبة الامتثال" value={`${score.compliance}%`} />
        <Kpi title="ضوابط مطبّقة" value={String(score.implemented)} />
        <Kpi title="معلّقة للمراجعة" value={String(score.pending)} />
      </div>
      <div className="h-72 rounded-2xl border bg-card p-4">
        <p className="mb-3 text-sm font-medium">امتثال حسب المجال</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="compliance" fill="#0284c7" radius={[6, 6, 0, 0]} name="امتثال %" />
          </BarChart>
        </ResponsiveContainer>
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
