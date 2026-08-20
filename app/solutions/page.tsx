import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { crfData, getDomains } from "@/lib/crf";

const themeAr: Record<string, string> = {
  strategy: "الاستراتيجية",
  organization: "التنظيم",
  compliance: "الامتثال",
  audit: "التدقيق",
  awareness: "التوعية",
  project: "المشاريع",
  hr: "الموارد البشرية",
  asset: "الأصول",
  risk: "المخاطر",
  access: "الهوية والوصول",
  network: "الشبكة",
  endpoint: "نقاط النهاية",
  crypto: "التشفير",
  secure_dev: "التطوير الآمن",
  ops: "العمليات",
  incident: "الحوادث",
  bcdr: "الاستمرارية",
  physical: "الأمن المادي",
  third: "الأطراف الثالثة",
  data: "البيانات",
  general: "عام",
};

export default function SolutionsPage() {
  const themes = [...new Set(crfData.controls.map((c) => c.theme))];
  const domains = getDomains();
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Remediation Playbooks"
        title="طرق حل ضوابط Audit"
        description="لكل ضابط في ورقة Audit مسار حل: كيف تنفّذ، ما الأدلة، ومن المالك. هذا ملخص أنماط الحل عبر الـ 215 ضابطاً."
      />
      <section className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((t) => {
          const count = crfData.controls.filter((c) => c.theme === t).length;
          const sample = crfData.controls.find((c) => c.theme === t)!;
          return (
            <article key={t} className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading font-semibold">{themeAr[t] ?? t}</h2>
                <Badge variant="outline">{count}</Badge>
              </div>
              <ol className="mt-3 list-decimal space-y-1 pr-5 text-sm leading-7 text-muted-foreground">
                {sample.solution.howAr.slice(0, 2).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-muted-foreground">المالك: {sample.solution.ownerAr}</p>
            </article>
          );
        })}
      </section>
      <section>
        <h2 className="mb-3 font-heading text-lg font-semibold">ادخل للمجال وطبق الحل على الضابط</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {domains.map((d) => (
            <Link
              key={d.id}
              href={`/audit/${d.id}`}
              className="cursor-pointer rounded-xl border px-4 py-3 text-sm hover:border-gold/50"
            >
              {d.ar} · {d.count} ضابط
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
