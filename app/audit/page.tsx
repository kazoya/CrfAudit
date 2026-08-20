import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { crfData, getDomains } from "@/lib/crf";

export default function AuditIndexPage() {
  const domains = getDomains();
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Audit Sheet"
        title="استبيان CRF Questionnaire"
        description="نفس هيكل ورقة Audit: مجالات، ضوابط فرعية، مستوى CL، ونتيجة تدقيق منسدلة. اختر مجالاً للبدء أو استعرض الكل."
      />
      <div className="mb-6 rounded-2xl border bg-card p-4 text-sm leading-7">
        <p>
          النموذج الأصلي: <span dir="ltr">{crfData.meta.title}</span> — {crfData.meta.sector}.
        </p>
        <p className="text-muted-foreground">
          خيارات النتيجة في الإكسل: Implemented · Not Implemented · N/A — ونحسب Compliance من
          المطبق على المنطبق.
        </p>
      </div>
      <div className="grid gap-3">
        <Link
          href="/audit/all"
          className="cursor-pointer rounded-2xl border border-primary/30 bg-primary/5 p-5 hover:border-primary"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">كل الضوابط دفعة واحدة</h2>
            <Badge>{crfData.meta.controlCount}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">بحث وفلترة عبر المجالات الستة</p>
        </Link>
        {domains.map((d) => (
          <Link
            key={d.id}
            href={`/audit/${d.id}`}
            className="cursor-pointer rounded-2xl border bg-card p-5 shadow-sm hover:border-gold/50"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-semibold">{d.ar}</h2>
                <p className="text-xs text-muted-foreground" dir="ltr">
                  {d.en}
                </p>
              </div>
              <Badge variant="outline">{d.count} ضابط</Badge>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
