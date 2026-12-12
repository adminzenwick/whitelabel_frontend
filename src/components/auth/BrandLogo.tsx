"use client";

import { useI18n } from "@/components/I18nProvider";
import { siteConfig } from "@/config/site";

// Site logo mark (follows siteConfig.logo swaps).
export function BrandLogo({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const { src, width, height } = siteConfig.logo;

  return (
    <div className={`flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- brand file may be any host/format */}
      <img
        src={src}
        width={width}
        height={height}
        alt={t.brand}
        className="h-10 w-auto max-w-[12rem] object-contain"
        draggable={false}
      />
    </div>
  );
}
