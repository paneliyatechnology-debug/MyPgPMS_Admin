'use client';

import React from 'react';
import { Dialog } from 'primereact/dialog';
import { AuditLog } from '@/types/audit';
import { ModalHeader } from '@/components/ui/modal-header';
import { DetailGrid, DetailRow } from '@/components/ui/detail-row';
import { formatDateTime } from '@/lib/date-utils';

interface AuditDetailModalProps {
  log: AuditLog | null;
  visible: boolean;
  onHide: () => void;
}

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({
  log,
  visible,
  onHide,
}) => {
  if (!log) return null;

  const displayTime = log.created_at_formatted || log.timestamp || formatDateTime(log.created_at);
  const displayUser = log.user || log.user_name || 'System';
  const displayEntity = log.entity_type
    ? `${log.entity_type}${log.entity_id ? ` (#${log.entity_id})` : ''}`
    : '—';
  const displayDetails = log.details || log.description || '—';

  // Parse diff old/new values safely
  const parseDiffValues = (raw: unknown): Record<string, unknown> | null => {
    if (!raw) return null;
    if (typeof raw === 'object' && raw !== null && Object.keys(raw).length > 0) return raw as Record<string, unknown>;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null && Object.keys(parsed).length > 0) return parsed;
      } catch {
        return null;
      }
    }
    return null;
  };

  const oldVals = parseDiffValues(log.old_values);
  const newVals = parseDiffValues(log.new_values);
  const diffKeys = Array.from(new Set([...Object.keys(oldVals || {}), ...Object.keys(newVals || {})]));

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      header={
        <ModalHeader
          title="Activity Log Details"
          subtitle={`Record #${log.id} • ${displayTime}`}
          icon={<i className="pi pi-file text-base" />}
        />
      }
      footer={
        <div className="flex justify-end w-full">
          <button
            type="button"
            onClick={onHide}
            className="px-5 py-2 text-xs sm:text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200/80 rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      }
      className={`w-full max-w-[calc(100vw-2rem)] ${diffKeys.length > 0 ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}
      modal
    >
      <div className="space-y-4 text-sm">
        {/* Performed By */}
        <div className="rounded-xl bg-gray-50/85 border border-gray-100 px-4 py-3">
          <span className="text-[11px] font-medium text-gray-500 block">Performed By</span>
          <span className="text-sm font-bold text-gray-900 mt-0.5 block">{displayUser}</span>
        </div>

        {/* Metadata Rows */}
        <DetailGrid>
          <DetailRow label="Action" value={log.action || '—'} />
          <DetailRow
            label="Module"
            value={
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#e8f8f0] text-[#175c46]">
                {log.module || 'System'}
              </span>
            }
          />
          <DetailRow
            label="Branch / Property"
            value={log.branch_name || log.pg_name || 'All Branches / Head Office'}
          />
          <DetailRow label="Timestamp" value={displayTime} />
          <DetailRow label="Entity" value={displayEntity} border={false} />
        </DetailGrid>

        {/* Details & Description */}
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-gray-700 block">
            Details &amp; Description
          </span>
          <div className="rounded-xl bg-gray-50/85 border border-gray-100 px-4 py-3 text-xs sm:text-sm text-gray-700 leading-relaxed break-words">
            {displayDetails}
          </div>
        </div>

        {/* Change Diff Inspection */}
        {diffKeys.length > 0 && (
          <div className="space-y-2 pt-1">
            <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
              <i className="pi pi-history text-xs text-[#175c46]" />
              Inspected Changes &amp; Property Diffs
            </span>
            <div className="rounded-xl border border-gray-200 overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold">
                  <tr>
                    <th className="px-3.5 py-2 w-1/3">Field</th>
                    <th className="px-3.5 py-2 w-1/3">Previous Value</th>
                    <th className="px-3.5 py-2 w-1/3">New Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono text-[11.5px]">
                  {diffKeys.map((k) => {
                    const prevVal = oldVals ? String(oldVals[k] ?? '—') : '—';
                    const newVal = newVals ? String(newVals[k] ?? '—') : '—';
                    return (
                      <tr key={k} className="hover:bg-gray-50/60">
                        <td className="px-3.5 py-2 font-semibold text-gray-800 break-all">{k}</td>
                        <td className="px-3.5 py-2 text-rose-700 bg-rose-50/40 break-all">{prevVal}</td>
                        <td className="px-3.5 py-2 text-emerald-800 bg-emerald-50/40 break-all font-semibold">{newVal}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
