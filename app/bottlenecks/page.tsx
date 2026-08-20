import { PageHeader } from "@/components/shared/page-header";

const items = [
  {
    t: "ضوابط بلا مالك",
    d: "أكثر سبب لفشل الامتثال: لا RACI واضح لكل مجموعة ضوابط.",
  },
  {
    t: "أدلة مبعثرة",
    d: "السياسات موجودة لكن لا سجلات تنفيذ ولا مراجعات دورية — يُرفض في التدقيق.",
  },
  {
    t: "القفز إلى CL 3",
    d: "قياس وتحسين قبل إغلاق CL 1 يستهلك الجهد دون إغلاق الفجوة الأساسية.",
  },
  {
    t: "أطراف ثالثة غير مقيّمة",
    d: "الاستضافة والخدمات المدارة بلا بنود أمن وحق تدقيق.",
  },
  {
    t: "إكسل يدوي فقط",
    d: "بدون لوحة ونسب، يصعب إقناع الإدارة العليا بتمويل المعالجة.",
  },
];

export default function BottlenecksPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Compliance Bottlenecks"
        title="اختناقات الامتثال الشائعة"
        description="ملاحظات متكررة عند تطبيق نماذج CRF على مزوّدي خدمات CST."
      />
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
