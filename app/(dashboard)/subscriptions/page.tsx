'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { DeleteConfirmationModal } from '@/components/ui/delete-confirmation-modal';
import { subscriptionService } from '@/services/subscription.service';
import { SubscriptionPlan, SubscriptionStats } from '@/types/subscription';
import { PlanFormModal } from '@/components/modules/subscriptions/plan-form-modal';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { StatCard, StatCardGrid } from '@/components/ui/stat-card';
import { formatCurrency } from '@/lib/date-utils';

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [stats, setStats] = useState<SubscriptionStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [plansRes, statsRes] = await Promise.all([
        subscriptionService.getPlans({ limit: 100 }),
        subscriptionService.getStats(),
      ]);
      setPlans(plansRes.plans);
      setStats(statsRes);
    } catch (err) {
      console.error('Failed to load subscriptions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const handleSavePlan = async (data: Partial<SubscriptionPlan>) => {
    if (selectedPlan) {
      await subscriptionService.updatePlan(selectedPlan.id, data);
    } else {
      await subscriptionService.createPlan(data);
    }
    fetchData();
  };

  const handleToggleStatus = async (plan: SubscriptionPlan) => {
    const nextState = !Boolean(plan.is_active);
    try {
      await subscriptionService.toggleStatus(plan.id, nextState);
      fetchData();
    } catch {
      // Error toast is handled cleanly by apiClient
    }
  };

  const handleDeletePlan = async () => {
    if (!selectedPlan) return;
    try {
      await subscriptionService.deletePlan(selectedPlan.id);
      setDeleteModalOpen(false);
      setSelectedPlan(null);
      fetchData();
    } catch {
      // handled in apiClient
    }
  };

  const parseFeatures = (features: string[] | string | null): string[] => {
    if (!features) return [];
    if (Array.isArray(features)) return features;
    try {
      const p = JSON.parse(features);
      return Array.isArray(p) ? p : [features];
    } catch {
      return String(features)
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Subscription & Plan Management"
        subtitle="Configure subscription plans, pricing tiers, billing cycles, and feature access across the platform."
        action={
          <Button
            onClick={() => {
              setSelectedPlan(null);
              setFormModalOpen(true);
            }}
          >
            <i className="pi pi-plus text-xs" />
            <span>Create New Plan</span>
          </Button>
        }
      />

      {/* KPI Cards */}
      <StatCardGrid columns={4}>
        <StatCard
          label="Available Plans"
          value={stats?.total_plans ?? plans.length}
          icon={<i className="pi pi-tags text-lg" />}
          iconBg="bg-[#e8f8f0]"
          iconColor="text-[#175c46]"
        />
        <StatCard
          label="Total Subscribers"
          value={stats?.total_subscribers ?? 0}
          icon={<i className="pi pi-users text-lg" />}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          label="Monthly Recurring Revenue"
          value={formatCurrency(stats?.monthly_recurring_revenue ?? 0)}
          icon={<i className="pi pi-indian-rupee text-lg" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          label="Paused Plans"
          value={stats?.paused_plans ?? plans.filter((p) => !p.is_active).length}
          icon={<i className="pi pi-pause-circle text-lg" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </StatCardGrid>

      {/* Plans Grid */}
      {loading ? (
        <div className="py-16 flex justify-center bg-white rounded-xl border border-gray-100">
          <BrandLoader message="Loading subscription plans..." />
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-8">
          <EmptyState
            title="No Subscription Plans Configured"
            description="Create your first subscription tier to begin onboarding subscribers."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isActive = Boolean(plan.is_active);
            const features = parseFeatures(plan.features);

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-xl border transition-all p-6 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.05)] ${
                  isActive
                    ? 'border-gray-200 hover:border-emerald-300'
                    : 'border-gray-200 bg-gray-50/60 opacity-80'
                }`}
              >
                <div>
                  {/* Top Status & Price */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                        {plan.plan_type} • #{plan.id}
                      </span>
                      <h3 className="text-xl font-extrabold text-gray-900 mt-2">{plan.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                        {plan.description || '—'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full shrink-0 ${
                        isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  {/* Price Tag */}
                  <div className="py-4 border-y border-gray-100 my-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-gray-900">
                      {formatCurrency(plan.price)}
                    </span>
                    <span className="text-xs text-gray-500 font-medium">/ {plan.duration}</span>
                  </div>

                  {/* Scope & Subscribers */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-gray-50 rounded-lg">
                    <div>
                      <span className="text-gray-400 block font-medium">Property Scope</span>
                      <span className="font-bold text-gray-800 truncate block">
                        {plan.pg_name || 'Platform-wide'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-medium">Subscribers</span>
                      <span className="font-bold text-gray-800">
                        {plan.subscribers_count ?? 0} Active
                      </span>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="space-y-2 mb-6">
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                      Included Features:
                    </span>
                    {features.length > 0 ? (
                      features.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-gray-600">
                          <i className="pi pi-check text-emerald-600 text-xs font-bold shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-400 italic">No features specified</p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(plan)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {isActive ? 'Pause Plan' : 'Activate Plan'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        setFormModalOpen(true);
                      }}
                      className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Plan"
                    >
                      <i className="pi pi-pencil text-sm" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        setDeleteModalOpen(true);
                      }}
                      className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Plan"
                    >
                      <i className="pi pi-trash text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Plan Form Modal */}
      <PlanFormModal
        plan={selectedPlan}
        visible={formModalOpen}
        onHide={() => {
          setFormModalOpen(false);
          setSelectedPlan(null);
        }}
        onSave={handleSavePlan}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        visible={deleteModalOpen}
        onHide={() => {
          setDeleteModalOpen(false);
          setSelectedPlan(null);
        }}
        onConfirm={handleDeletePlan}
        itemName={selectedPlan?.name || 'this plan'}
        itemType="Subscription Plan"
      />
    </div>
  );
}
