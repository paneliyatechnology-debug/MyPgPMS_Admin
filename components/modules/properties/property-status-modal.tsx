'use client';

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Property } from '@/types/property';
import { Button } from '@/components/ui/button';
import { ModalHeader } from '@/components/ui/modal-header';
import { StatusBadge } from '@/components/ui/status-badge';

type PropertyStatusValue = 'active' | 'suspended' | 'under_review' | 'inactive';

interface PropertyStatusModalProps {
  property: Property | null;
  visible: boolean;
  onHide: () => void;
  onConfirm: (propertyId: number, status: PropertyStatusValue) => Promise<void>;
}

const STATUS_OPTIONS: Array<{
  value: PropertyStatusValue;
  label: string;
  desc: string;
  icon: string;
  iconBg: string;
  activeCard: string;
  activeRadio: string;
}> = [
  {
    value: 'active',
    label: 'Active & Verified',
    desc: 'Property is fully operational. Residents and owners have unrestricted platform access.',
    icon: 'pi pi-check-circle',
    iconBg: 'bg-[#E8F8F0] text-[#175C46]',
    activeCard: 'border-[#175C46] bg-[#E8F8F0]/35 ring-1 ring-[#175C46]/20',
    activeRadio: 'border-[#175C46] bg-[#175C46]',
  },
  {
    value: 'under_review',
    label: 'Under Review',
    desc: 'Property documents and facility details are being vetted by the Super Admin team.',
    icon: 'pi pi-clock',
    iconBg: 'bg-amber-50 text-amber-600',
    activeCard: 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500/20',
    activeRadio: 'border-amber-600 bg-amber-600',
  },
  {
    value: 'suspended',
    label: 'Suspended',
    desc: 'Temporarily pause operations due to policy violations, payment default, or inquiry.',
    icon: 'pi pi-ban',
    iconBg: 'bg-rose-50 text-rose-600',
    activeCard: 'border-rose-500 bg-rose-50/40 ring-1 ring-rose-500/20',
    activeRadio: 'border-rose-600 bg-rose-600',
  },
  {
    value: 'inactive',
    label: 'Inactive',
    desc: 'Property is decommissioned or closed by owner.',
    icon: 'pi pi-power-off',
    iconBg: 'bg-gray-100 text-gray-600',
    activeCard: 'border-gray-500 bg-gray-50/80 ring-1 ring-gray-400/25',
    activeRadio: 'border-gray-700 bg-gray-700',
  },
];

const PropertyStatusContent: React.FC<{
  property: Property;
  onHide: () => void;
  onConfirm: (propertyId: number, status: PropertyStatusValue) => Promise<void>;
}> = ({ property, onHide, onConfirm }) => {
  const [selectedStatus, setSelectedStatus] = useState<PropertyStatusValue>(property.status);
  const [loading, setLoading] = useState(false);

  const isUnchanged = selectedStatus === property.status;

  const handleSubmit = async () => {
    if (loading || isUnchanged) return;
    setLoading(true);
    try {
      await onConfirm(property.id, selectedStatus);
      onHide();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Current Status Banner */}
      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50/90 border border-gray-100">
        <span className="text-xs font-medium text-gray-500">Current Status</span>
        <StatusBadge status={property.status} />
      </div>

      {/* Status Option Cards */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-gray-700">
          Select New Operational State
        </p>

        <div className="space-y-2.5">
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = selectedStatus === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedStatus(opt.value)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                  isSelected
                    ? `${opt.activeCard} shadow-2xs`
                    : 'border-gray-200/80 hover:border-gray-300 hover:bg-gray-50/60 bg-white'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${opt.iconBg}`}
                >
                  <i className={`${opt.icon} text-sm`} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-gray-900">{opt.label}</span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                        isSelected ? opt.activeRadio : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
        <Button variant="outline" onClick={onHide} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={loading}
          disabled={loading || isUnchanged}
        >
          {loading ? 'Updating...' : 'Apply Status Change'}
        </Button>
      </div>
    </div>
  );
};

export const PropertyStatusModal: React.FC<PropertyStatusModalProps> = ({
  property,
  visible,
  onHide,
  onConfirm,
}) => {
  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      dismissableMask
      header={
        <ModalHeader
          title="Update Property Status"
          subtitle={property?.name || 'Property operational state'}
          icon={<i className="pi pi-sliders-h text-lg" />}
        />
      }
      className="w-full max-w-[calc(100vw-2rem)] sm:max-w-lg rounded-2xl overflow-hidden shadow-2xl border-0 font-sans"
      modal
    >
      {visible && property && (
        <PropertyStatusContent
          key={`${property.id}-${property.status}`}
          property={property}
          onHide={onHide}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
};
