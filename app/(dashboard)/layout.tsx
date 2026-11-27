import React, { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { BrandLoader } from '@/components/ui/brand-loader';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell>
      <Suspense
        fallback={
          <div className="py-24 flex items-center justify-center">
            <BrandLoader message="Loading workspace..." />
          </div>
        }
      >
        {children}
      </Suspense>
    </DashboardShell>
  );
}
