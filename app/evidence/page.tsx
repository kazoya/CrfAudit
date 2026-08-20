import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { EVIDENCE_SPEC } from "@/lib/evidence";

const steps = [
  "افتح الضابط من استبيان Audit ووسّعه.",
  "حدّد الحالة: مطبّق · غير مطبّق · غير منطبق (N/A) — ثلاث حالات فقط.",
  "ارفع ملفاً أو أكثر وفق الصيغ أدناه (اختياري لكنه مطلوب في الطيار المؤسسي).",
  "يُحفظ الدليل محلياً في المتصفح (IndexedDB) مرتبطاً برقم الضابط.",
  "اضغط «أرسل للمدقق» ليراجع الأدلة ويكتب ملاحظات وخطوات تالية.",
  "في الإنتاج المؤسسي لاحقاً: تخزين مركزي بصلاحيات ودور تدقيق.",
];

export default function EvidencePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Evidence Pack"
        title="رفع الأدلة — الآلية والصيغ"
        description="آلية موحّدة للمؤسسات والمستثمرين: دليل مربوط بكل ضابط CRF مع تسمية وصيغ محدّدة."
      />
      <HonestyNote>
        في هذه النسخة الإنتاجية للعرض: التخزين على جهاز المستخدم فقط. لا يُرفع الملف لخادم عام. النسبة
        تعتمد على حالة الضابط وليس على وجود الملف وحده.
      </HonestyNote>
      <section className="rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">الصيغ المقبولة</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {EVIDENCE_SPEC.acceptedExtensions.map((ext) => (
            <li key={ext} className="rounded-xl border bg-background px-3 py-2 font-mono text-sm" dir="ltr">
              {ext}
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 text-sm leading-7 text-muted-foreground">
          <p>
            أقصى حجم للملف:{" "}
            <strong className="text-foreground">
              {EVIDENCE_SPEC.maxBytesPerFile / (1024 * 1024)} MB
            </strong>
          </p>
          <p>
            أقصى عدد ملفات لكل ضابط:{" "}
            <strong className="text-foreground">{EVIDENCE_SPEC.maxFilesPerControl}</strong>
          </p>
          <p>
            تسمية مقترحة:{" "}
            <span className="font-mono text-xs text-foreground" dir="ltr">
              {EVIDENCE_SPEC.namingHintAr}
            </span>
          </p>
        </div>
      </section>
      <section className="rounded-2xl border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">خطوات الرفع</h2>
        <ol className="mt-3 list-decimal space-y-2 pr-5 text-sm leading-7">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <Button asChild className="mt-5 cursor-pointer">
          <Link href="/audit">الانتقال للاستبيان ورفع دليل</Link>
        </Button>
      </section>
      <section className="rounded-2xl border border-dashed p-5 text-sm leading-7 text-muted-foreground">
        <p className="font-medium text-foreground">لماذا الصيغة موحّدة؟</p>
        <p className="mt-2">
          المستثمر والمدقق يحتاجان حزمة أدلة قابلة للمراجعة: سياسة PDF، لقطة شاشة PNG/JPG، سجل Excel،
          أو محضر DOCX — بنفس قاعدة التسمية وبنفس الحد الحجمي لتقليل الفوضى عند تسليم الطيار.
        </p>
      </section>
    </div>
  );
}
