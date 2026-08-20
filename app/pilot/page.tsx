import { PageHeader } from "@/components/shared/page-header";

const phases = [
  {
    t: "الأسبوع 1–2",
    d: "تعبئة Company Details + إغلاق ضوابط الحوكمة CL 1 + جرد أصول أولي.",
  },
  {
    t: "الأسبوع 3–6",
    d: "مخاطر، وصول، شبكة، نقاط نهاية — أدلة تشغيلية لكل فجوة Not Implemented.",
  },
  {
    t: "الأسبوع 7–10",
    d: "أطراف ثالثة، أمن مادي، حوادث، استمرارية — تمرين طاولة واحد.",
  },
  {
    t: "الأسبوع 11–12",
    d: "مراجعة CL 3 للنضج، تقرير للإدارة العليا، وخطة تحسين سنوية.",
  },
];

export default function PilotPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="90-Day Pilot"
        title="خطة تنفيذ 90 يوماً"
        description="مسار مقترح لطيار امتثال CRF قابل للعرض على الإدارة."
      />
      <ol className="space-y-3">
        {phases.map((p) => (
          <li key={p.t} className="rounded-2xl border bg-card p-4">
            <h2 className="font-heading font-semibold">{p.t}</h2>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">{p.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
