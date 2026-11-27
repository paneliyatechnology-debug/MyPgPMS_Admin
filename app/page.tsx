import React, { Suspense } from 'react';
import { SuperAdminHeroBanner } from '@/components/auth/superadmin-hero-banner';
import { SuperAdminLoginForm } from '@/components/auth/superadmin-login-form';

export default function SuperAdminLoginPage() {
  return (
    <main className="w-full min-h-screen flex flex-col lg:flex-row bg-white overflow-x-hidden">
      {/* Left Column: Hero Banner (~45% on desktop) */}
      <section className="w-full lg:w-[45%] xl:w-[44%] lg:h-screen relative flex shrink-0">
        <Suspense fallback={<div className="w-full h-full bg-[#0d3b2c]" />}>
          <SuperAdminHeroBanner className="w-full" />
        </Suspense>
      </section>

      {/* Right Column: Super Admin Login Form (~55% on desktop) */}
      <section className="w-full lg:w-[55%] xl:w-[56%] flex-1 lg:h-screen flex flex-col bg-white">
        <Suspense fallback={<div className="h-full bg-white" />}>
          <SuperAdminLoginForm className="h-full" />
        </Suspense>
      </section>
    </main>
  );
}
