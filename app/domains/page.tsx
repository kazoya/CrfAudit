import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { HonestyNote } from "@/components/shared/demo-badge";
import { Badge } from "@/components/ui/badge";
import { crfData, getDomains } from "@/lib/crf";

export default function DomainsPage() {
  const domains = getDomains();
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="CRF Domains"
        title="مجالات إطار التنظيم السيبراني الستة"
        description="ورقة Audit في النموذج منظّمة حول هذه المجالات. كل مجال يضم ضوابط بمستويات CL 1–3."
      />
      <HonestyNote>
        العدد الإجمالي للضوابط المستخرجة: {crfData.meta.controlCount}. المصدر{" "}
        {crfData.meta.sourceFile}.
      </HonestyNote>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {domains.map((d) => (
          <Link
            key={d.id}
            href={`/audit/${d.id}`}
            className="cursor-pointer rounded-2xl border bg-card p-5 shadow-sm hover:border-gold/50"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold">{d.ar}</h2>
              <Badge variant="outline">{d.count}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
              {d.en}
            </p>
            <p className="mt-3 text-sm text-primary">افتح ضوابط المجال ←</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
