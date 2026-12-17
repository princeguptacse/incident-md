import React from "react";

export function BrandLogo({ size = 22, showTag = false }: { size?: number; showTag?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M3 4H8V6.5H5.5V17.5H8V20H3V4Z" fill="#F4F4F5" />
        <path d="M21 4H16V6.5H18.5V17.5H16V20H21V4Z" fill="#F4F4F5" />
        <rect x="9.5" y="9.5" width="5" height="5" fill="#C8FF00" />
      </svg>
      <div className="flex items-center gap-2">
        <span className="font-mono font-bold tracking-tight text-white text-[16px]">
          incident<span className="text-[#C8FF00]">.md</span>
        </span>
        {showTag && (
          <span className="border border-white/[0.14] bg-[#161616] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-300 rounded-sm">
            HINDSIGHT
          </span>
        )}
      </div>
    </div>
  );
}
