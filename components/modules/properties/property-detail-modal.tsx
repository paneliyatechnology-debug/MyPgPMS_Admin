'use client';

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Property } from '@/types/property';
import { StatusBadge } from '@/components/ui/status-badge';
import { DetailTile } from '@/components/ui/detail-row';
import { ModalHeader } from '@/components/ui/modal-header';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/date-utils';

interface PropertyDetailModalProps {
  property: Property | null;
  visible: boolean;
  onHide: () => void;
  onStatusChange?: (property: Property) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  visible,
  onHide,
  onStatusChange,
}) => {
  if (!property) return null;

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      header={
        <ModalHeader
          title={property.name}
          subtitle={`PG ID: #${property.id} • ${property.city || 'Location N/A'}`}
          icon={<i className="pi pi-building text-lg" />}
        />
      }
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          {onStatusChange ? (
            <Button
              variant="outline"
              onClick={() => {
                onHide();
                onStatusChange(property);
              }}
            >
              <i className="pi pi-cog text-xs" />
              <span>Change PG Status</span>
            </Button>
          ) : (
            <div />
          )}
          <Button variant="primary" onClick={onHide}>
            Close
          </Button>
        </div>
      }
      className="w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl"
      modal
    >
      <div className="space-y-5 text-sm">
        <div className="p-4 rounded-xl bg-[#f7fbf9] border border-emerald-100/80 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Property Status</span>
            <div className="mt-1">
              <StatusBadge status={property.status} />
            </div>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Property Type</span>
            <p className="font-bold text-gray-900 capitalize mt-1">{property.type}</p>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Capacity</span>
            <p className="font-bold text-gray-900 mt-1">
              {property.total_rooms} Rooms • {property.total_beds} Beds
            </p>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Occupancy</span>
            <p className="font-bold text-[#175c46] mt-1">
              {property.active_residents_count ?? 0} Residents ({property.occupancy_rate ?? 0}%)
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            Location & Contact
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <DetailTile label="Phone" value={property.phone || '—'} />
            <DetailTile label="City" value={property.city || '—'} />
            <DetailTile label="State" value={property.state || '—'} />
            <DetailTile label="Pincode" value={property.pincode || '—'} />
            <DetailTile label="Complete Address" value={property.address || '—'} className="sm:col-span-2" />
          </div>
        </div>

        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            Owner / Administrator
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <DetailTile label="Owner Name" value={property.owner_name || '—'} />
            <DetailTile label="Owner Email" value={property.owner_email || '—'} />
            <DetailTile label="Owner Phone" value={property.owner_phone || '—'} />
            <DetailTile label="Registered On" value={formatDate(property.created_at)} />
          </div>
        </div>

        {property.bank_details && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
              Settlement & Banking
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <DetailTile label="UPI ID" value={property.bank_details.pg_upi_id || '—'} />
              <DetailTile label="Bank Name" value={property.bank_details.pg_bank_name || '—'} />
              <DetailTile label="Account Number" value={property.bank_details.pg_account_number || '—'} />
              <DetailTile label="IFSC Code" value={property.bank_details.pg_ifsc_code || '—'} />
              <DetailTile
                label="Account Holder"
                value={property.bank_details.pg_account_holder_name || '—'}
                className="sm:col-span-2"
              />
            </div>
          </div>
        )}

        {Array.isArray(property.amenities) && property.amenities.length > 0 && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">
              Amenities Provided
            </h4>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((amenity, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#e8f8f0] text-[#175c46] text-xs font-semibold border border-emerald-200/60"
                >
                  <i className="pi pi-check text-[10px]" />
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
