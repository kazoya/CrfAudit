import { BrandLogo } from "@/components/layout/brand-logo";
import { DeveloperQr } from "@/components/layout/developer-qr";
import { WhatsAppQr } from "@/components/layout/whatsapp-qr";
import { siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-gold/40 bg-white p-1">
              <BrandLogo alt={siteConfig.nameAr} />
            </span>
            <div>
              <p className="text-sm font-medium">
                من الاستبيان إلى الأدلة: ضابط، مالك، ودليل — بقرار بشري.
              </p>
              <p className="text-xs text-muted-foreground">{siteConfig.nameAr}</p>
            </div>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">{siteConfig.addressAr}</p>
          <p className="text-sm leading-7 text-muted-foreground">{siteConfig.hoursAr}</p>
          <p className="text-xs leading-6 text-muted-foreground">
            هذا النموذج تصور تقني مستقل لأغراض العرض والنقاش، ولا يمثل نظاماً رسمياً تابعاً لهيئة
            تنظيمية أو لجهة تدقيق معتمدة. المحتوى مستخرج من نموذج CRF Audit Form ويُعرض كمسرّع
            اكتشاف وامتثال.
          </p>
        </div>
        <div className="space-y-4">
          <WhatsAppQr />
          <DeveloperQr />
        </div>
      </div>
    </footer>
  );
}
