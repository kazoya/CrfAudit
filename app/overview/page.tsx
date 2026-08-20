import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { crfData } from "@/lib/crf";

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Executive Concept"
        title="التصور التنفيذي"
        description="كيف نحوّل نموذج CRF Audit Form من ملف إكسل إلى محرّك اكتشاف وامتثال يقنع مدير الأمن بالاتصال."
      />
      <HonestyNote>
        المصدر الرسمي للنصوص هو ملف الإكسل المرفق في المشروع. المنصة تصور عرض مستقل.
      </HonestyNote>
      <article className="space-y-4 rounded-2xl border bg-card p-5 text-sm leading-7">
        <p>
          ملف CRF Audit Form يحتوي أربع أوراق: Cover، Company&apos;s Details، Audit، وAudit
          Result. ورقة Audit هي العمود الفقري: {crfData.meta.controlCount} ضابطاً عبر ستة مجالات.
        </p>
        <p>
          التصور الرقمي يفعل ثلاثة أشياء يفعلها الإكسل بصعوبة: (1) بحث وفلترة فورية، (2) ربط كل
          ضابط بطريقة حل وأدلة ومالك، (3) حساب Compliance لحظي وتحويله إلى لوحة لمدير الأمن.
        </p>
        <p>
          جمهور الإغلاق: CISO، مدير الامتثال، أو شريك تدقيق يريد إغلاق فجوات CL 1 أولاً ثم CL 2 ثم
          نضج CL 3. القرار الحساس — وسم مطبّق — يبقى بشرياً.
        </p>
      </article>
    </div>
  );
}
