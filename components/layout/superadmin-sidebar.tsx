'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProfileDropdownCard, UserAvatar } from '@/components/layout/profile-menu';

interface SuperAdminSidebarProps {
  isOpen: boolean;
  onClose?: () => void;
  adminName?: string;
  adminRole?: string;
  adminEmail?: string;
  photoUrl?: string | null;
  onLogout?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Properties (PGs)',
    href: '/properties',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
      </svg>
    ),
  },
  {
    label: 'Subscriptions',
    href: '/subscriptions',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
      </svg>
    ),
  },
  {
    label: 'Platform Financials',
    href: '/financials',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 14h6m-6-4h6m-9 9l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14z" />
      </svg>
    ),
  },
  {
    label: 'Audit Trail',
    href: '/audits',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    label: 'Inquiries',
    href: '/inquiries',
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
];

export const SuperAdminSidebar: React.FC<SuperAdminSidebarProps> = ({
  isOpen,
  onClose,
  adminName = 'Super Admin',
  adminRole = 'Super Admin',
  photoUrl = null,
  onLogout,
}) => {
  const pathname = usePathname();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [profileMenuOpen]);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 h-screen w-[265px] xl:w-[275px] bg-[#176B52] text-white flex flex-col justify-between transition-transform duration-200 ease-in-out shrink-0 select-none overflow-hidden ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="pt-6 px-5 pb-5 flex items-start justify-between">
          <Link href="/dashboard" onClick={onClose} className="block group">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-7 shrink-0">
                <Image
                  src="/mypgpms-icon.png"
                  alt="MYPGPMS Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-sans">
                MYPGPMS
              </span>
            </div>
            <span className="text-[11px] font-medium tracking-wide text-white/80 block mt-1 pl-0.5">
              Super Admin Portal
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
            aria-label="Close Sidebar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto overflow-x-hidden space-y-0.5 py-1 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {NAV_ITEMS.map((item) => {
            const isDirectActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className={`relative w-full flex items-center justify-between px-5 py-2.5 text-xs xl:text-[13px] font-medium transition-colors ${
                  isDirectActive
                    ? 'bg-[#3A816C] text-white font-medium'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-white">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </div>

                {isDirectActive && (
                  <span className="absolute right-0 top-0 bottom-0 w-[3px] bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="relative px-5 py-4" ref={profileRef}>
          {profileMenuOpen && (
            <ProfileDropdownCard
              adminName={adminName}
              adminRole={adminRole}
              onNavigate={() => {
                setProfileMenuOpen(false);
                if (onClose) onClose();
              }}
              onLogout={onLogout}
              className="absolute bottom-full left-3.5 right-3.5 mb-2"
            />
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            className="w-full flex items-center justify-between cursor-pointer p-1.5 -m-1.5 rounded-lg hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar
                name={adminName}
                photoUrl={photoUrl}
                sizeClass="w-8 h-8"
                fallbackBgClass="bg-[#247A61] text-white border border-white/30"
              />
              <div className="flex flex-col text-left leading-tight min-w-0 flex-1">
                <span className="text-xs font-semibold text-white truncate">{adminName}</span>
                <span className="text-[10px] text-[#A3C9BE] truncate mt-0.5">{adminRole}</span>
              </div>
            </div>
            <div className="text-white/80 group-hover:text-white transition-colors p-1 shrink-0">
              <svg className="w-3.5 h-3.5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
};
