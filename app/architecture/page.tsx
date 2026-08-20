import { PageHeader } from "@/components/shared/page-header";

const layers = [
  {
    t: "واجهة التدقيق",
    d: "Next.js RTL — استبيان، بحث، حالة محلية، لوحات.",
  },
  {
    t: "كتالوج الضوابط",
    d: "JSON مستخرج من CRF Audit Form.xlsx مع قوالب remediation.",
  },
  {
    t: "طبقة اعتماد بشري",
    d: "لا شهادة امتثال آلية؛ وسم مطبّق بعد مراجعة أدلة.",
  },
  {
    t: "تكاملات لاحقة",
    d: "SIEM، IAM، CMDB، تخزين أدلة — بعد الطيار.",
  },
];

export default function ArchitecturePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Architecture"
        title="البنية المقترحة"
        description="طبقات بسيطة تكفي لطيار امتثال ثم تتوسع."
      />
      <div className="space-y-3">
        {layers.map((l) => (
          <article key={l.t} className="rounded-2xl border bg-card p-4">
            <h2 className="font-heading font-semibold">{l.t}</h2>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">{l.d}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
