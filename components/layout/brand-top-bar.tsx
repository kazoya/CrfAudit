import { Shield } from "lucide-react";
import { formatPhoneDisplay, siteConfig } from "@/lib/config";

export function BrandTopBar() {
  return (
    <div className="border-b border-primary/20 bg-primary text-[11px] text-primary-foreground/90">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-1.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="size-3 text-gold" aria-hidden />
            {siteConfig.cityDetailAr} · {siteConfig.frameworkTitle.slice(0, 48)}…
          </span>
          {siteConfig.phones.map((phone) => (
            <a
              key={phone}
              href={`tel:+${phone}`}
              className="cursor-pointer hover:text-gold"
              dir="ltr"
            >
              {formatPhoneDisplay(phone)}
            </a>
          ))}
        </div>
        <span className="font-medium text-gold">215 ضابطاً · 6 مجالات</span>
      </div>
    </div>
  );
}
