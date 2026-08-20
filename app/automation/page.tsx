import { PageHeader } from "@/components/shared/page-header";
import { HumanInTheLoop } from "@/components/shared/human-loop";

const items = [
  {
    t: "استيراد إكسل CRF",
    d: "رفع النموذج وملء الضوابط تلقائياً — موجود نصياً في هذه المنصة.",
  },
  {
    t: "اقتراح حل حسب الثيم",
    d: "ربط الضابط بقالب remediation (IAM، شبكة، حوادث…) مع أدلة.",
  },
  {
    t: "تذكير مالكي الضوابط",
    d: "واتساب/بريد لطلب دليل ناقص — لا يُرسل إلا بعد اعتماد بشري.",
  },
  {
    t: "لوحة للإدارة العليا",
    d: "نسب المجالات وCL 1 المتبقي كمؤشر قرار تمويل.",
  },
  {
    t: "ربط CMDB / SIEM لاحقاً",
    d: "بعد الطيار: أدلة تشغيلية حية بدل مرفقات يدوية فقط.",
  },
];

export default function AutomationPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Automation Opportunities"
        title="فرص الأتمتة"
        description="ما يمكن أتمتته في دورة CRF دون استبدال الحكم المهني للمدقق."
      />
      <HumanInTheLoop note="أي رسالة لمالك ضابط أو تغيير حالة Implemented تمر عبر مراجعة بشرية في التصور الحالي." />
      <div className="space-y-3">
        {items.map((i) => (
          <article key={i.t} className="rounded-2xl border bg-card p-4">
            <h2 className="font-heading font-semibold">{i.t}</h2>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">{i.d}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
