"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { HumanInTheLoop } from "@/components/shared/human-loop";
import { HonestyNote } from "@/components/shared/demo-badge";
import { LiveScoreBar } from "@/components/audit/live-score-bar";
import { Progress } from "@/components/ui/progress";
import { CL_WEIGHTS, domainScores, scoreAudit } from "@/lib/crf";
import { useAuditResults } from "@/lib/use-audit";

type DomainRow = ReturnType<typeof domainScores>[number];

function DomainTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DomainRow & { shortName: string } }>;
}) {
  if (!active || !payload?.[0]) return null;
  const d = payload[0].payload;
  return (
    <div className="max-w-[220px] rounded-lg border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{d.ar}</p>
      <p className="mt-1 text-primary">نسبة هذا المجال فقط: {d.compliance}%</p>
      <p className="mt-1 text-muted-foreground">
        {d.earnedPoints}/{d.maxPoints} نقطة · مطبّق {d.implemented}/{d.count}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">
        ليست النسبة الكلية للمنصة
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const { map, ready } = useAuditResults();
  const score = scoreAudit(map);
  const domains = domainScores(map);
  const chartData = domains.map((d) => ({
    ...d,
    shortName: d.ar.replace("إدارة ", "").replace("الأمن ", "").slice(0, 14),
  }));
  const clChart = score.byCl.map((b) => ({
    name: b.cl,
    compliance: b.percent,
  }));
  const topDomain = [...domains].sort((a, b) => b.compliance - a.compliance)[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Executive Dashboard"
        title="لوحة قيادة الامتثال CRF"
        description="النسبة الكلية على كل الضوابط. عمود المخطط = نسبة المجال وحده."
      />
      <LiveScoreBar map={map} ready={ready} />

      {ready && score.pending > 0 && topDomain && topDomain.compliance >= 80 ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-950">
          <p className="font-medium">توضيح مهم — ليست هناك نسبة خاطئة</p>
          <p className="mt-1">
            مجال «{topDomain.ar}» يظهر {topDomain.compliance}% لأنه يضم {topDomain.count} ضوابط فقط
            ({topDomain.earnedPoints}/{topDomain.maxPoints} نقطة). النسبة الكلية {score.compliance}% لأن
            باقي المجالات ما زال فيها <strong>{score.pending}</strong> ضابطاً معلّقاً من أصل{" "}
            {score.total}. وسم «مطبّق» داخل مجال واحد لا يعني أن كل المنصة مطبّقة.
          </p>
          <Link href="/audit/all" className="mt-2 inline-block text-copper underline-offset-4 hover:underline">
            افتح كل الضوابط وأكمل الوسم ←
          </Link>
        </div>
      ) : null}

      <HonestyNote>
        {ready
          ? `الكلية ${score.compliance}% = ${score.earnedPoints}÷${score.maxPoints}. مخطط المجالات أدناه نسب مستقلة لكل مجال.`
          : "تحميل…"}
      </HonestyNote>
      <HumanInTheLoop />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi title="النسبة الكلية" value={`${score.compliance}%`} />
        <Kpi title="نقاط مكتسبة" value={`${score.earnedPoints}/${score.maxPoints}`} />
        <Kpi title="ضوابط معلّقة" value={`${score.pending}/${score.total}`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {score.byCl.map((b) => (
          <div key={b.cl} className="rounded-2xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              {b.cl} · وزن الوحدة {CL_WEIGHTS[b.cl]}
            </p>
            <p className="mt-1 font-heading text-3xl font-bold tabular">{b.percent}%</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {b.earnedPoints}/{b.maxPoints} نقطة
            </p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-80 rounded-2xl border bg-card p-4">
          <p className="mb-1 text-sm font-medium">امتثال حسب المجال (كل عمود مستقل)</p>
          <p className="mb-3 text-[11px] text-muted-foreground">
            95% لمجال ≠ 95% للمنصة. مرّر على العمود لرؤية التفاصيل.
          </p>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData} margin={{ bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="shortName" tick={{ fontSize: 10 }} interval={0} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip content={<DomainTooltip />} />
              <Bar dataKey="compliance" radius={[6, 6, 0, 0]} name="نسبة المجال %">
                {chartData.map((d) => (
                  <Cell
                    key={d.id}
                    fill={d.compliance >= 80 ? "#0d9488" : d.compliance >= 40 ? "#0284c7" : "#94a3b8"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="h-80 rounded-2xl border bg-card p-4">
          <p className="mb-3 text-sm font-medium">امتثال حسب CL (من النسبة الكلية)</p>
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

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">تفصيل المجالات — مساهمة في الكلي</h2>
        {domains.map((d) => {
          const shareOfTotal =
            score.maxPoints > 0
              ? Math.round((d.maxPoints / score.maxPoints) * 1000) / 10
              : 0;
          const contrib =
            score.maxPoints > 0
              ? Math.round((d.earnedPoints / score.maxPoints) * 1000) / 10
              : 0;
          return (
            <Link
              key={d.id}
              href={`/audit/${d.id}`}
              className="block cursor-pointer rounded-2xl border bg-card p-4 hover:border-gold/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{d.ar}</h3>
                <span className="tabular text-sm font-semibold">نسبة المجال {d.compliance}%</span>
              </div>
              <Progress value={d.compliance} className="mt-2" />
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {d.earnedPoints}/{d.maxPoints} نقطة · {d.count} ضابط · حصته من مقام الكلي ≈{" "}
                {shareOfTotal}% · يساهم الآن بـ ≈ {contrib} نقطة مئوية في النسبة الكلية · معلّق{" "}
                {d.pending}
              </p>
            </Link>
          );
        })}
      </section>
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
