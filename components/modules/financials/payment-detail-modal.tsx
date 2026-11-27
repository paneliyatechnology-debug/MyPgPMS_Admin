'use client';

import React from 'react';
import Image from 'next/image';
import { Dialog } from 'primereact/dialog';
import { Payment } from '@/types/payment';
import { StatusBadge } from '@/components/ui/status-badge';
import { DetailTile } from '@/components/ui/detail-row';
import { ModalHeader } from '@/components/ui/modal-header';
import { Button } from '@/components/ui/button';
import { formatDate, formatCurrency } from '@/lib/date-utils';

interface PaymentDetailModalProps {
  payment: Payment | null;
  visible: boolean;
  onHide: () => void;
}

const formatLabel = (val?: string | null) => {
  if (!val) return '—';
  return val
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export const PaymentDetailModal: React.FC<PaymentDetailModalProps> = ({
  payment,
  visible,
  onHide,
}) => {
  if (!payment) return null;

  const billingStart = payment.billing_period?.start ? formatDate(payment.billing_period.start) : null;
  const billingEnd = payment.billing_period?.end ? formatDate(payment.billing_period.end) : null;
  const billingRange =
    billingStart && billingEnd ? `${billingStart} — ${billingEnd}` : billingStart || billingEnd || '—';

  const breakdownItems = payment.breakdown
    ? [
        { label: 'Monthly Rent', amount: payment.breakdown.rent },
        { label: 'Security Deposit', amount: payment.breakdown.deposit },
        { label: 'Maintenance Fee', amount: payment.breakdown.maintenance },
        { label: 'Electricity Charges', amount: payment.breakdown.electricity },
        { label: 'Other Charges', amount: payment.breakdown.other },
      ].filter((item) => item.amount > 0)
    : [];

  const floorDisplay =
    payment.floor_name ||
    (payment.floor_number !== null && payment.floor_number !== undefined
      ? `Floor ${payment.floor_number}`
      : null);

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      header={
        <ModalHeader
          title={`Invoice #${payment.invoice_number || payment.id}`}
          subtitle={
            [payment.title || 'Platform Transaction Record', payment.payment_type ? formatLabel(payment.payment_type) : null]
              .filter(Boolean)
              .join(' • ')
          }
          icon={<i className="pi pi-receipt text-lg" />}
        />
      }
      footer={
        <div className="flex justify-end w-full">
          <Button variant="primary" onClick={onHide}>
            Close
          </Button>
        </div>
      }
      className="w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl"
      modal
    >
      <div className="space-y-5 text-sm">
        {/* Top Highlight Strip */}
        <div className="p-4 rounded-xl bg-[#f7fbf9] border border-emerald-100/80 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Total Amount</span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#175c46] mt-0.5 block">
              {formatCurrency(payment.amount)}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Paid Amount</span>
            <span className="text-base font-bold text-gray-900 mt-1 block">
              {formatCurrency(payment.paid_amount ?? (payment.status === 'paid' ? payment.amount : 0))}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-medium block">Billing Period</span>
            <span className="text-xs font-semibold text-gray-800 mt-1 block">{billingRange}</span>
          </div>
          <div className="sm:text-right">
            <span className="text-[11px] text-gray-500 font-medium block mb-1">Status</span>
            <StatusBadge status={payment.status} />
          </div>
        </div>

        {/* Section 1: Resident & Contact */}
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Resident Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <DetailTile label="Resident Name" value={payment.resident_name || '—'} />
            <DetailTile label="Phone Number" value={payment.resident_phone || '—'} />
            <DetailTile label="Email Address" value={payment.resident_email || '—'} />
          </div>
        </div>

        {/* Section 2: Facility & Room Allocation */}
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Facility &amp; Stay Allocation
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <DetailTile label="PG Facility" value={payment.pg_name || '—'} />
            <DetailTile label="Branch" value={payment.branch_name || 'Main Branch'} />
            <DetailTile
              label="Room & Type"
              value={
                payment.room_number
                  ? `${payment.room_number}${payment.room_type ? ` (${formatLabel(payment.room_type)})` : ''}`
                  : '—'
              }
            />
            <DetailTile label="Bed Number" value={payment.bed_number || '—'} />
            <DetailTile label="Building" value={payment.building_name || '—'} />
            <DetailTile label="Floor" value={floorDisplay || '—'} />
          </div>
        </div>

        {/* Section 3: Billing & Charge Breakdown */}
        {breakdownItems.length > 0 && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
              Charge Breakdown
            </h4>
            <div className="rounded-xl border border-gray-100 bg-gray-50/70 divide-y divide-gray-100 overflow-hidden">
              {breakdownItems.map((item) => (
                <div
                  key={item.label}
                  className="px-4 py-2.5 flex items-center justify-between text-xs sm:text-[13px]"
                >
                  <span className="text-gray-600 font-medium">{item.label}</span>
                  <span className="font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                </div>
              ))}
              <div className="px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm bg-[#f7fbf9]">
                <span className="font-bold text-[#175c46]">Total Billed</span>
                <span className="font-extrabold text-[#175c46]">
                  {formatCurrency(payment.breakdown?.total ?? payment.amount)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Section 4: Payment & Audit Dates */}
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Transaction &amp; Payment Method
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <DetailTile label="Transaction ID" value={payment.transaction_id || '—'} className="font-mono" />
            <DetailTile
              label="Payment Method"
              value={
                payment.payment_method
                  ? `${formatLabel(payment.payment_method)}${payment.payment_method_details ? ` (${payment.payment_method_details})` : ''}`
                  : '—'
              }
            />
            <DetailTile label="Due Date" value={formatDate(payment.due_date)} />
            <DetailTile label="Paid Date" value={payment.paid_date ? formatDate(payment.paid_date) : 'Pending'} />
            {(payment.upi_id || payment.upi_ref_no) && (
              <>
                <DetailTile label="UPI ID" value={payment.upi_id || '—'} />
                <DetailTile label="UPI Reference No." value={payment.upi_ref_no || '—'} />
              </>
            )}
            <DetailTile label="Created On" value={formatDate(payment.created_at)} />
            <DetailTile label="Last Updated" value={formatDate(payment.updated_at)} />
          </div>
        </div>

        {/* Refund Details (when applicable) */}
        {payment.refund && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-500 mb-2">
              Refund Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <DetailTile label="Refund Amount" value={formatCurrency(payment.refund.amount)} />
              <DetailTile
                label="Refunded On"
                value={payment.refund.refunded_at ? formatDate(payment.refund.refunded_at) : '—'}
              />
              {payment.refund.reason && (
                <DetailTile label="Refund Reason" value={payment.refund.reason} className="sm:col-span-2" />
              )}
            </div>
          </div>
        )}

        {/* Payment Proof Receipt (when uploaded) */}
        {payment.payment_proof_url && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
              Payment Proof / Receipt
            </h4>
            <a
              href={payment.payment_proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-xl border border-gray-200 overflow-hidden hover:opacity-90 transition-opacity"
              title="Open full payment proof"
            >
              <Image
                src={payment.payment_proof_url}
                alt="Payment Proof"
                width={260}
                height={180}
                className="object-cover max-h-44 w-auto"
                unoptimized
              />
            </a>
          </div>
        )}

        {/* Notes */}
        {payment.notes && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
              Notes
            </h4>
            <div className="rounded-xl bg-gray-50/85 border border-gray-100 px-3.5 py-2.5 text-xs sm:text-sm text-gray-700 leading-relaxed break-words">
              {payment.notes}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
