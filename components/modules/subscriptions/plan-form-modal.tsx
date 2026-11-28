'use client';

import React, { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { SubscriptionPlan } from '@/types/subscription';
import { Property } from '@/types/property';
import { propertyService } from '@/services/property.service';
import { FormInput } from '@/components/ui/form-input';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { Button } from '@/components/ui/button';
import { ModalHeader } from '@/components/ui/modal-header';

interface PlanFormModalProps {
  plan?: SubscriptionPlan | null;
  visible: boolean;
  onHide: () => void;
  onSave: (data: Partial<SubscriptionPlan>) => Promise<void>;
}

const DEFAULT_DURATIONS: Record<SubscriptionPlan['plan_type'], string> = {
  monthly: '1 Month',
  quarterly: '3 Months',
  yearly: '1 Year',
};

export const PlanFormModal: React.FC<PlanFormModalProps> = ({
  plan,
  visible,
  onHide,
  onSave,
}) => {
  const isEdit = Boolean(plan);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [planType, setPlanType] = useState<SubscriptionPlan['plan_type']>('monthly');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('1 Month');
  const [pgId, setPgId] = useState<string>('');
  const [featuresStr, setFeaturesStr] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    propertyService
      .getProperties({ limit: 100 }, { cacheTtlMs: 30_000 })
      .then((res) => setProperties(res.pgs))
      .catch(() => {
        // non-fatal
      });
  }, [visible]);

  const [prevSync, setPrevSync] = useState<{ plan?: SubscriptionPlan | null; visible: boolean }>({
    plan: undefined,
    visible: false,
  });

  if (prevSync.plan !== plan || prevSync.visible !== visible) {
    setPrevSync({ plan, visible });
    if (plan) {
      setName(plan.name || '');
      setDescription(plan.description || '');
      setPlanType(plan.plan_type || 'monthly');
      setPrice(String(plan.price ?? 0));
      setDuration(plan.duration || DEFAULT_DURATIONS[plan.plan_type || 'monthly']);
      setPgId(plan.pg_id ? String(plan.pg_id) : '');
      if (Array.isArray(plan.features)) {
        setFeaturesStr(plan.features.join(', '));
      } else if (typeof plan.features === 'string') {
        try {
          const parsed = JSON.parse(plan.features);
          setFeaturesStr(Array.isArray(parsed) ? parsed.join(', ') : plan.features);
        } catch {
          setFeaturesStr(plan.features);
        }
      } else {
        setFeaturesStr('');
      }
    } else {
      setName('');
      setDescription('');
      setPlanType('monthly');
      setPrice('');
      setDuration('1 Month');
      setPgId('');
      setFeaturesStr('');
    }
    setErrors({});
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Plan name must be at least 2 characters';
    }
    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      errs.price = 'Valid positive price is required';
    }
    if (!duration.trim()) {
      errs.duration = 'Duration label is required (e.g. 1 Month)';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const featuresArray = featuresStr
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);

      const payload: Partial<SubscriptionPlan> = {
        name: name.trim(),
        description: description.trim() || null,
        plan_type: planType,
        price: Number(price),
        duration: duration.trim(),
        features: featuresArray,
        is_active: plan ? plan.is_active : 1,
      };

      if (!isEdit && pgId) {
        payload.pg_id = Number(pgId);
      }

      await onSave(payload);
      onHide();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      header={
        <ModalHeader
          title={isEdit ? 'Edit Subscription Plan' : 'Create New Subscription Plan'}
          subtitle="Configure pricing, billing cycle, and included features"
          icon={<i className="pi pi-credit-card text-lg" />}
        />
      }
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Plan' : 'Create Plan'}
          </Button>
        </div>
      }
      className="w-full max-w-[calc(100vw-2rem)] sm:max-w-lg"
      modal
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          id="plan-name"
          label="Plan Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter plan name (e.g. Growth Pro Plan)"
          error={errors.name}
          required
        />

        <FormInput
          id="plan-desc"
          label="Short Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter a short description"
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="plan-type" className="text-xs sm:text-[13px] font-medium text-[#175c46]">
              Plan Type
            </label>
            <SelectDropdown
              id="plan-type"
              value={planType}
              onChange={(e) => {
                const nextType = e.target.value as SubscriptionPlan['plan_type'];
                setPlanType(nextType);
                if (!isEdit || duration === DEFAULT_DURATIONS[planType]) {
                  setDuration(DEFAULT_DURATIONS[nextType]);
                }
              }}
              options={[
                { label: 'Monthly', value: 'monthly' },
                { label: 'Quarterly', value: 'quarterly' },
                { label: 'Yearly', value: 'yearly' },
              ]}
              placeholder="Select plan type"
            />
          </div>

          <FormInput
            id="plan-duration"
            label="Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Enter plan duration (e.g. 1 Month)"
            error={errors.duration}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInput
            id="plan-price"
            label="Price (₹ INR)"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter price in INR (e.g. 4999)"
            error={errors.price}
            required
          />

          {!isEdit && (
            <div className="flex flex-col gap-1.5 w-full">
              <label htmlFor="plan-pg" className="text-xs sm:text-[13px] font-medium text-[#175c46]">
                Target Property (Optional)
              </label>
              <SelectDropdown
                id="plan-pg"
                value={pgId}
                onChange={(e) => setPgId(e.target.value)}
                options={[
                  { label: 'Platform-wide (All PGs)', value: '' },
                  ...properties.map((pg) => ({ label: pg.name, value: String(pg.id) })),
                ]}
                placeholder="Select target property"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#175c46] mb-1">
            Included Features (comma-separated)
          </label>
          <textarea
            value={featuresStr}
            onChange={(e) => setFeaturesStr(e.target.value)}
            rows={3}
            className="w-full text-xs rounded-lg border border-gray-200 p-2.5 focus:border-[#175c46] focus:ring-1 focus:ring-[#175c46] outline-none"
            placeholder="Enter included features (e.g. WiFi Access, Laundry service, Housekeeping)..."
          />
        </div>
      </form>
    </Dialog>
  );
};
