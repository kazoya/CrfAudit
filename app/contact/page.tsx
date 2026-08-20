import { PageHeader } from "@/components/shared/page-header";
import { DeveloperQr } from "@/components/layout/developer-qr";
import { WhatsAppQr } from "@/components/layout/whatsapp-qr";
import {
  formatPhoneDisplay,
  getDeveloperWhatsAppUrl,
  getWhatsAppUrl,
  siteConfig,
} from "@/lib/config";
import { Button } from "@/components/ui/button";

export default function ContactPage() {
  const wa = getWhatsAppUrl("أرغب بجلسة اكتشاف لمنصة CRF Audit");
  const dev = getDeveloperWhatsAppUrl();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Contact"
        title="تواصل معنا"
        description="لجلسة اكتشاف سريعة حول ضوابط CRF وطرق الحل — عبر واتساب."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <WhatsAppQr />
        <DeveloperQr />
      </div>
      <div className="rounded-2xl border bg-card p-5 text-sm leading-7">
        <p>{siteConfig.developer.nameAr}</p>
        <p className="text-muted-foreground" dir="ltr">
          {formatPhoneDisplay(siteConfig.developer.phone)}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {wa ? (
            <Button asChild className="cursor-pointer">
              <a href={wa} target="_blank" rel="noreferrer">
                واتساب المنصة
              </a>
            </Button>
          ) : null}
          {dev ? (
            <Button asChild variant="outline" className="cursor-pointer">
              <a href={dev} target="_blank" rel="noreferrer">
                واتساب المطوّر
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
