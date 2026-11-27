'use client';

import React from 'react';
import Image from 'next/image';

interface SuperAdminHeroBannerProps {
  className?: string;
}

const HERO_HIGHLIGHTS = [
  {
    titleTop: 'Better',
    titleBottom: 'Operations',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    titleTop: 'Unified',
    titleBottom: 'Governance',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
  },
  {
    titleTop: 'Stronger',
    titleBottom: 'Ecosystem',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    ),
  },
];

export const SuperAdminHeroBanner: React.FC<SuperAdminHeroBannerProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative w-full h-full min-h-[460px] lg:min-h-screen bg-[#0f2438] flex flex-col justify-between p-8 sm:p-10 lg:px-11 lg:py-10 text-white overflow-hidden ${className}`}
    >
      {/* Background Architectural Photo */}
      <Image
        src="/login-hero.png"
        alt="HomeNest Architecture"
        fill
        priority
        className="object-cover object-center z-0"
      />

      {/* Subtle Dark Scrim for Text Contrast */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-950/60 via-slate-900/30 to-slate-950/80" />

      {/* Top Brand Header + Welcome Message */}
      <div className="relative z-10 space-y-12 sm:space-y-16 pt-2">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/mypgpms-icon.png"
              alt="MYPGPMS"
              width={30}
              height={30}
              className="w-7 h-7 object-contain shrink-0"
              priority
            />
            <span className="font-extrabold text-[22px] tracking-tight text-white font-sans leading-none">
              MYPGPMS
            </span>
          </div>
          <p className="text-[13px] font-medium text-white/85 mt-1.5">
            Super Admin Portal
          </p>
        </div>

        <div className="max-w-md">
          <h1 className="text-3xl sm:text-[34px] font-bold text-white leading-tight tracking-tight">
            Welcome Back, Super Admin
          </h1>
          <p className="text-white/90 text-sm sm:text-[15px] leading-relaxed font-normal mt-3 max-w-sm">
            Manage properties, platform owners, subscriptions and keep the ecosystem running smoothly.
          </p>
        </div>
      </div>

      {/* Bottom Feature Highlights */}
      <div className="relative z-10 flex items-start gap-8 sm:gap-12 pt-8 pb-2">
        {HERO_HIGHLIGHTS.map((item) => (
          <div key={item.titleBottom} className="flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-full border border-white/55 bg-black/20 backdrop-blur-xs flex items-center justify-center text-white mb-2.5">
              {item.icon}
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              {item.titleTop}
              <br />
              {item.titleBottom}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
