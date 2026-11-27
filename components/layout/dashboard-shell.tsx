'use client';

import React, { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { User } from '@/types/auth';
import { SuperAdminSidebar } from '@/components/layout/superadmin-sidebar';
import { SuperAdminTopbar } from '@/components/layout/superadmin-topbar';

const emptySubscribe = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const mounted = useIsMounted();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // 1. Check basic auth token
    if (!authService.isAuthenticated()) {
      router.replace('/?toast=auth_required');
      return;
    }

    let isMounted = true;

    // 2. Refresh profile & check super_admin role
    authService
      .getMe()
      .then((me) => {
        if (!isMounted) return;
        const role = (me.role || '').toLowerCase();
        if (role !== 'super_admin' && role !== 'superadmin') {
          authService.logout('/?toast=unauthorized');
          return;
        }
        setUser(me);
      })
      .catch(() => {
        if (!isMounted) return;
        const cached = authService.getCurrentUser();
        if (cached) {
          const role = (cached.role || '').toLowerCase();
          if (role === 'super_admin' || role === 'superadmin') {
            setUser(cached);
            return;
          }
        }
        router.replace('/?toast=session_expired');
      });

    const handleProfileUpdated = () => {
      const updated = authService.getCurrentUser();
      if (updated && isMounted) {
        setUser(updated);
      }
    };
    window.addEventListener('superadmin:profile-updated', handleProfileUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener('superadmin:profile-updated', handleProfileUpdated);
    };
  }, [router]);

  const handleLogout = async () => {
    await authService.logout('/');
  };

  const activeUser = mounted ? user || authService.getCurrentUser() : null;

  return (
    <div className="min-h-screen flex bg-[#f7f7f5] font-sans antialiased text-gray-900">
      {/* Collapsible / Responsive Sidebar */}
      <Suspense fallback={null}>
        <SuperAdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          adminName={activeUser?.name || 'Super Admin'}
          adminRole="Super Admin"
          adminEmail={activeUser?.email || 'superadmin@mypgpms.com'}
          photoUrl={activeUser?.profile_photo_url || null}
          onLogout={handleLogout}
        />
      </Suspense>

      {/* Main Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-[265px] xl:pl-[275px] bg-[#f7f7f5]">
        {/* Sticky Topbar */}
        <Suspense fallback={null}>
          <SuperAdminTopbar
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            adminName={activeUser?.name || 'Super Admin'}
            adminRole="Super Admin"
            photoUrl={activeUser?.profile_photo_url || null}
            onLogout={handleLogout}
          />
        </Suspense>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto bg-[#f7f7f5]">
          {children}
        </main>
      </div>
    </div>
  );
}
