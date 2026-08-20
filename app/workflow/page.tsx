import { PageHeader } from "@/components/shared/page-header";

const steps = [
  {
    t: "Cover",
    d: "تعريف الإطار: CRF for CST Sector — نموذج قياس امتثال مزوّدي الخدمة.",
  },
  {
    t: "Company's Details",
    d: "جمع سياق المنشأة: خدمات، فروع، مراكز بيانات، استضافة، خدمات مدارة، تقييم NCA.",
  },
  {
    t: "Audit",
    d: "المرور على الضوابط مجالًا بمجال، وسم الحالة، وربط كل بند بحل وأدلة.",
  },
  {
    t: "Audit Result",
    d: "تجميع Implemented / Not Implemented / N/A واستخراج نسبة Compliance.",
  },
  {
    t: "خطة معالجة",
    d: "ترتيب الفجوات حسب CL والمخاطر، وتعيين ملاك ومواعيد — باعتماد CISO.",
  },
];

export default function WorkflowPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Audit Journey"
        title="رحلة التدقيق"
        description="من غلاف النموذج إلى نتيجة الامتثال ثم خطة المعالجة."
      />
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={s.t} className="rounded-2xl border bg-card p-4">
            <p className="text-xs text-copper">الخطوة {i + 1}</p>
            <h2 className="font-heading text-lg font-semibold">{s.t}</h2>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">{s.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
