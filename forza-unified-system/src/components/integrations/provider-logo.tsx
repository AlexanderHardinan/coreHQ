// File name: src/components/integrations/provider-logo.tsx

"use client";

import { useState } from "react";

type ProviderLogoProps = {
  provider: "odoo" | "ecash";
};

export function ProviderLogo({ provider }: ProviderLogoProps) {
  const [failed, setFailed] = useState(false);
  const isOdoo = provider === "odoo";
  const imagePath = isOdoo
    ? "/images/integrations/odoo-logo.svg"
    : "/images/integrations/ecash-logo.svg";

  return (
    <div
      className={`flex h-20 w-40 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm ${
        isOdoo ? "shadow-purple-100/70" : "shadow-blue-100/70"
      }`}
    >
      {failed ? (
        <div className="text-center" aria-label={isOdoo ? "Odoo" : "Ecash POS"}>
          <span
            className={`block text-3xl font-black tracking-tight ${
              isOdoo ? "text-[#714B67]" : "text-[#0874BA]"
            }`}
          >
            {isOdoo ? "odoo" : "Ecash"}
          </span>
          {!isOdoo && (
            <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              POS
            </span>
          )}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imagePath}
          alt={isOdoo ? "Odoo official logo" : "Ecash POS official logo"}
          width={144}
          height={56}
          className="max-h-14 w-full object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
