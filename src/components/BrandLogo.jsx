import React from 'react';

export default function BrandLogo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          light ? 'bg-white/15 ring-1 ring-white/25' : 'bg-[#C2410C]'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
          <path
            d="M8.5 22.5c3.2-4.2 6.4-6.3 9.5-6.3s6.3 2.1 9.5 6.3"
            stroke="#FAF9F6"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M11.5 14.8L18 8.2l6.5 6.6"
            stroke="#FDE68A"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="25.2" r="2.3" fill="#FDE68A" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`text-[17px] font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-[#1C1917]'
          }`}
        >
          Tawi<span className={light ? 'text-amber-200' : 'text-[#C2410C]'}>Kart</span>
        </div>
        {!compact && (
          <div
            className={`hidden sm:block text-[10.5px] font-medium ${
              light ? 'text-white/75' : 'text-[#57534E]'
            }`}
          >
            Jammu &amp; Kashmir
          </div>
        )}
      </div>
    </div>
  );
}
