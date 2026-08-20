import { PageHeader } from "@/components/shared/page-header";

const checklist = [
  "سياسات معتمدة ومؤرّخة",
  "سجلات تنفيذ (مراجعات صلاحيات، نسخ احتياطي، تدريبات)",
  "محاضر لجنة الأمن",
  "سجل مخاطر محدّث",
  "عقود أطراف ثالثة ببنود أمن",
  "تقارير حوادث وتمارين",
  "مخطط شبكة وتجزئة",
  "أدلة MFA/PAM",
];

export default function ReadinessPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Evidence Readiness"
        title="جاهزية الأدلة"
        description="قائمة تحقق سريعة قبل جلسة تدقيق رسمية."
      />
      <ul className="space-y-2">
        {checklist.map((c) => (
          <li key={c} className="rounded-xl border bg-card px-4 py-3 text-sm">
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}
