import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

const steps = [
  {
    t: "1) الشركة تجهّز",
    d: "لكل ضابط: مطبّق أو غير مطبّق أو غير منطبق (N/A)، مع رفع أدلة تثبت التغطية.",
  },
  {
    t: "2) مثال حي قابل للتنزيل",
    d: "نزّل حزمة JSON، عدّلها لشركتك، أعد رفعها من صفحة الحزمة.",
  },
  {
    t: "3) أرسل للمدقق (الوكيل)",
    d: "تُجمَّد الادّعاءات. المدقق يراجع كل نقطة ويقبل أو يرفض أن الدليل يغطيها فعلاً.",
  },
  {
    t: "4) ملاحظات وخطوات تالية",
    d: "عند الرفض: ملاحظة + CAPA. تُعاد للشركة للتعديل وإعادة الرفع.",
  },
  {
    t: "5) نتيجة أوديت قابلة للتنزيل",
    d: "HTML + JSON للامتثال بعد القبول، جاهزة للمراجعة الداخلية ثم جولة جديدة.",
  },
];

export default function WorkflowPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Audit Journey"
        title="رحلة الأوديت كما بُنيت للمنصة"
        description="شركة ترفع أدلة التغطية → وكيل يدقّق القبول/الرفض → نتيجة قابلة للتنزيل والتعديل."
      />
      <ol className="space-y-3">
        {steps.map((s) => (
          <li key={s.t} className="rounded-2xl border bg-card p-4">
            <h2 className="font-heading text-lg font-semibold">{s.t}</h2>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">{s.d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/package" className="text-copper underline-offset-4 hover:underline">
          الحزمة والمثال الحي
        </Link>
        <span>·</span>
        <Link href="/auditor" className="text-copper underline-offset-4 hover:underline">
          وكيل التدقيق
        </Link>
      </div>
    </div>
  );
}
