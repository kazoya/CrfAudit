import { PageHeader } from "@/components/shared/page-header";
import { getWhatsAppUrl } from "@/lib/config";
import { Button } from "@/components/ui/button";

const messages = [
  "خلال ساعة نعرض لكم فجوات CL 1 في ورقة Audit ونربط كل فجوة بدليل مطلوب.",
  "نحوّل CRF Audit Form من ملف ثقيل إلى لوحة امتثال يفهمها مجلس الإدارة.",
  "215 ضابطاً جاهزاً بطرق حل — نبدأ بالحوكمة والأصول قبل أي أدوات مكلفة.",
  "التصور يثبت الجدوى؛ الاعتماد والتنفيذ لديكم. هل نحدد جلسة اكتشاف هذا الأسبوع؟",
];

export default function MessagesPage() {
  const wa = getWhatsAppUrl("طلب جلسة اكتشاف CRF");
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Sales Messages"
        title="رسائل تغلق المكالمة"
        description="نصوص قصيرة موجّهة لمدير الأمن/الامتثال — قابلة للنسخ إلى واتساب."
      />
      <ul className="space-y-3">
        {messages.map((m) => (
          <li key={m} className="rounded-2xl border bg-card p-4 text-sm leading-7">
            {m}
          </li>
        ))}
      </ul>
      {wa ? (
        <Button asChild className="mt-6 cursor-pointer">
          <a href={wa} target="_blank" rel="noreferrer">
            افتح واتساب بهذه النبرة
          </a>
        </Button>
      ) : null}
    </div>
  );
}
