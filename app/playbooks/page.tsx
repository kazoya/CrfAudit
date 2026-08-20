import { PageHeader } from "@/components/shared/page-header";

const playbooks = [
  {
    title: "إغلاق حوكمة CL 1 في 30 يوماً",
    steps: [
      "اعتماد استراتيجية وخطة عمل موقّعتين",
      "تشكيل لجنة أمن وRACI",
      "سجل امتثال يربط CRF بالمتطلبات الوطنية",
    ],
  },
  {
    title: "جرد أصول خلال أسبوعين",
    steps: [
      "اكتشاف آلي للشبكات والأجهزة",
      "تسوية مع مالك كل أصل حرج",
      "تصنيف بيانات وربط بمخاطر",
    ],
  },
  {
    title: "هوية ووصول قبل أي توسّع سحابي",
    steps: [
      "MFA للحسابات الامتيازية والبعيدة",
      "مراجعة صلاحيات ربع سنوية",
      "PAM للحسابات الحساسة",
    ],
  },
  {
    title: "استجابة حوادث قابلة للتدقيق",
    steps: [
      "IRP مع أدوار وتصعيد",
      "تمرين طاولة واحد على الأقل",
      "سجل حوادث ودروس مستفادة",
    ],
  },
];

export default function PlaybooksPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Execution Playbooks"
        title="أدلة تنفيذ سريعة"
        description="حزم عمل جاهزة لعرضها في اجتماع اكتشاف مع CISO."
      />
      <div className="space-y-4">
        {playbooks.map((p) => (
          <article key={p.title} className="rounded-2xl border bg-card p-5">
            <h2 className="font-heading text-lg font-semibold">{p.title}</h2>
            <ol className="mt-3 list-decimal space-y-1 pr-5 text-sm leading-7">
              {p.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </div>
  );
}
