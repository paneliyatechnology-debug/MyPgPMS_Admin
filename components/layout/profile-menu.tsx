'use client';

import React from 'react';
import Link from 'next/link';

interface UserAvatarProps {
  name: string;
  photoUrl?: string | null;
  sizeClass?: string;
  borderClass?: string;
  fallbackBgClass?: string;
}

export function getInitials(name?: string): string {
  if (!name || !name.trim()) return 'SA';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  photoUrl,
  sizeClass = 'w-9 h-9',
  borderClass = 'border border-white/25',
  fallbackBgClass = 'bg-emerald-600 text-white',
}) => {
  return (
    <span
      className={`${sizeClass} rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center font-bold text-xs ${borderClass} ${
        photoUrl ? 'bg-white' : fallbackBgClass
      }`}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </span>
  );
};

interface ProfileDropdownCardProps {
  adminName: string;
  adminRole: string;
  onNavigate?: () => void;
  onLogout?: () => void;
  className?: string;
}

export const ProfileDropdownCard: React.FC<ProfileDropdownCardProps> = ({
  adminName,
  adminRole,
  onNavigate,
  onLogout,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 text-gray-800 ${className}`}
      role="menu"
    >
      <div className="px-4 py-3.5 border-b border-gray-100">
        <p className="text-sm font-bold text-gray-900 truncate leading-tight">{adminName}</p>
        <p className="text-xs font-medium text-[#175c46] mt-0.5 truncate">{adminRole}</p>
      </div>

      <Link
        href="/profile"
        onClick={onNavigate}
        role="menuitem"
        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
      >
        <svg className="w-4 h-4 text-gray-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
        <span>Super Admin Profile</span>
      </Link>

      <button
        type="button"
        onClick={() => {
          if (onNavigate) onNavigate();
          if (onLogout) onLogout();
        }}
        role="menuitem"
        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left cursor-pointer"
      >
        <svg className="w-4 h-4 text-gray-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
        </svg>
        <span>Sign Out</span>
      </button>
    </div>
  );
};
