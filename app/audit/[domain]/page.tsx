import { notFound } from "next/navigation";
import { AuditBoard } from "@/components/audit/audit-board";
import { PageHeader } from "@/components/shared/page-header";
import { crfData, getControlsByDomain, getDomains } from "@/lib/crf";

type Props = { params: Promise<{ domain: string }> };

export function generateStaticParams() {
  return [{ domain: "all" }, ...getDomains().map((d) => ({ domain: d.id }))];
}

export default async function AuditDomainPage({ params }: Props) {
  const { domain } = await params;
  if (domain === "all") {
    return (
      <div className="mx-auto max-w-5xl">
        <PageHeader
          eyebrow="Full Audit"
          title="جميع ضوابط ورقة Audit"
          description={`${crfData.meta.controlCount} ضابطاً مع طرق حل وأدلة مقترحة لكل بند.`}
        />
        <AuditBoard controls={crfData.controls} />
      </div>
    );
  }
  const meta = getDomains().find((d) => d.id === domain);
  if (!meta) notFound();
  const controls = getControlsByDomain(domain);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow={meta.en}
        title={meta.ar}
        description={`${controls.length} ضابطاً ضمن هذا المجال فقط (من أصل 215) — نسبة المجال مستقلة عن النسبة الكلية.`}
      />
      <AuditBoard controls={controls} />
    </div>
  );
}
