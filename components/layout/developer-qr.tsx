"use client";

import { QRCodeSVG } from "qrcode.react";
import { getDeveloperWhatsAppUrl, siteConfig } from "@/lib/config";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export function DeveloperQr({ compact = false }: { compact?: boolean }) {
  const mounted = useMounted();
  const url = getDeveloperWhatsAppUrl();
  if (!url) return null;
  const size = compact ? 72 : 104;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-xl border border-gold/40 bg-primary p-2.5 text-primary-foreground outline-none hover:opacity-95 focus-visible:ring-2 focus-visible:ring-gold/60",
        compact && "gap-2 p-2",
      )}
      aria-label="تواصل مع المطور عبر واتساب بخصوص تطبيق الضوابط"
    >
      <span className="relative shrink-0 rounded-md bg-white p-1.5">
        <span className="qr-glow-halo" aria-hidden />
        <span className="qr-orbit" aria-hidden />
        <span className="qr-pulse-ring relative block">
          {mounted ? (
            <QRCodeSVG
              value={url}
              size={size}
              level="M"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#0b2438"
            />
          ) : (
            <span className="block bg-white" style={{ width: size, height: size }} />
          )}
        </span>
      </span>
      <span className={cn("min-w-0 text-right", compact && "max-w-[9.5rem]")}>
        <span className="block text-sm font-semibold leading-5">تواصل مع المطور</span>
        <span
          className={cn(
            "mt-1 block text-[11px] leading-4 text-primary-foreground/85",
            compact && "text-[10px] leading-3.5",
          )}
        >
          مطبّق · لا يمكن تطبيقه · غير منطبق (N/A)
        </span>
        {!compact ? (
          <span className="mt-1.5 block text-[10px] text-gold/90">{siteConfig.developer.nameAr}</span>
        ) : null}
      </span>
    </a>
  );
}
