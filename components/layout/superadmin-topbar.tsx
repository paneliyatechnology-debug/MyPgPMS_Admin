'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProfileDropdownCard, UserAvatar } from '@/components/layout/profile-menu';

interface SuperAdminTopbarProps {
  onToggleSidebar: () => void;
  adminName?: string;
  adminRole?: string;
  photoUrl?: string | null;
  onLogout?: () => void;
}

export const SuperAdminTopbar: React.FC<SuperAdminTopbarProps> = ({
  onToggleSidebar,
  adminName = 'Super Admin',
  adminRole = 'Super Admin',
  photoUrl = null,
  onLogout,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-16 sm:h-[68px] w-full items-center justify-between bg-[#E8F3ED] px-4 sm:px-6 lg:px-8 shrink-0">
      {/* Left: Mobile Sidebar Toggle */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-[#175c46] hover:bg-[#d8e9e0] rounded-lg transition-colors"
          aria-label="Open Sidebar"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </div>

      {/* Right: Profile Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${menuOpen ? 'bg-[#d5e7dd]' : 'hover:bg-[#dcebe3]'
            }`}
        >
          <UserAvatar
            name={adminName}
            photoUrl={photoUrl}
            sizeClass="w-9 h-9"
            borderClass="border border-[#175c46]/30"
            fallbackBgClass="bg-[#175c46] text-white"
          />
          <span className="hidden sm:inline text-sm font-medium text-gray-800 max-w-[160px] truncate">
            {adminName}
          </span>
          <svg
            className={`w-4 h-4 text-gray-600 shrink-0 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''
              }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>

        {menuOpen && (
          <ProfileDropdownCard
            adminName={adminName}
            adminRole={adminRole}
            onNavigate={() => setMenuOpen(false)}
            onLogout={onLogout}
            className="absolute right-0 mt-2 w-60"
          />
        )}
      </div>
    </header>
  );
};
