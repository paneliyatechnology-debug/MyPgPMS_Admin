'use client';

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { ContactMessage, ContactMessageStatus } from '@/types/contact';
import { ModalHeader } from '@/components/ui/modal-header';
import { DetailGrid, DetailRow } from '@/components/ui/detail-row';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { Button } from '@/components/ui/button';

interface ContactDetailModalProps {
  message: ContactMessage | null;
  visible: boolean;
  onHide: () => void;
  onStatusUpdate: (id: number, status: ContactMessageStatus, replyNotes?: string) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

const STATUS_OPTIONS: { label: string; value: ContactMessageStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Archived', value: 'archived' },
];

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  message,
  visible,
  onHide,
  onStatusUpdate,
  onDelete,
}) => {
  if (!message || !visible) return null;

  return (
    <ContactDetailModalContent
      key={message.id}
      message={message}
      visible={visible}
      onHide={onHide}
      onStatusUpdate={onStatusUpdate}
      onDelete={onDelete}
    />
  );
};

const ContactDetailModalContent: React.FC<ContactDetailModalProps & { message: ContactMessage }> = ({
  message,
  visible,
  onHide,
  onStatusUpdate,
  onDelete,
}) => {
  const [currentStatus, setCurrentStatus] = useState<ContactMessageStatus>(message.status || 'pending');
  const [replyNotes, setReplyNotes] = useState<string>(message.reply_notes || '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onStatusUpdate(message.id, currentStatus, replyNotes.trim());
      onHide();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    if (typeof window !== 'undefined' && !window.confirm('Are you sure you want to delete this message?')) {
      return;
    }
    setDeleting(true);
    try {
      await onDelete(message.id);
      onHide();
    } finally {
      setDeleting(false);
    }
  };

  const hasStatusChanged = currentStatus !== message.status || replyNotes !== (message.reply_notes || '');

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      draggable={false}
      resizable={false}
      blockScroll
      header={
        <ModalHeader
          title="Inquiry & Support Message"
          subtitle={`Ticket #${message.id} • Received ${message.created_at}`}
          icon={<i className="pi pi-envelope text-base" />}
        />
      }
      footer={
        <div className="flex items-center justify-between w-full gap-2">
          {onDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || saving}
              className="px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/80 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <i className="pi pi-trash text-xs" />
              <span>{deleting ? 'Deleting...' : 'Delete'}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onHide}
              disabled={saving || deleting}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200/80 rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={!hasStatusChanged || saving || deleting}
              loading={saving}
              className="text-xs sm:text-sm"
            >
              {saving ? 'Updating...' : 'Update Status'}
            </Button>
          </div>
        </div>
      }
      className="w-full max-w-[calc(100vw-2rem)] sm:max-w-xl"
      modal
    >
      <div className="space-y-4 text-sm">
        {/* Sender Info Banner */}
        <div className="rounded-xl bg-gray-50/85 border border-gray-100 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-gray-500 block">Sender Details</span>
            <span className="text-sm font-bold text-gray-900 mt-0.5 block">{message.name}</span>
            <a
              href={`mailto:${message.email}`}
              className="text-xs text-[#175c46] hover:underline font-medium"
            >
              {message.email}
            </a>
          </div>
          <div>
            <StatusBadge status={message.status} />
          </div>
        </div>

        {/* Details Grid */}
        <DetailGrid>
          <DetailRow label="Subject" value={<span className="font-semibold text-gray-900">{message.subject}</span>} />
          <DetailRow
            label="Date Received"
            value={message.created_at}
            border={!message.resolved_at && !message.resolved_by_name}
          />
          {message.resolved_at && (
            <DetailRow
              label="Resolved Date"
              value={message.resolved_at}
              border={!message.resolved_by_name}
            />
          )}
          {message.resolved_by_name && (
            <DetailRow
              label="Resolved By"
              value={message.resolved_by_name}
              border={false}
            />
          )}
        </DetailGrid>

        {/* Message Body */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 block">
            Message Body
          </label>
          <div className="p-3.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs sm:text-[13px] text-gray-800 leading-relaxed whitespace-pre-wrap">
            {message.message}
          </div>
        </div>

        {/* Status Update & Resolution Notes */}
        <div className="pt-2 border-t border-gray-100 space-y-3">
          <div className="w-full">
            <SelectDropdown
              id="message-status-select"
              label="Update Message Status"
              value={currentStatus}
              onChange={(e) => setCurrentStatus(e.target.value as ContactMessageStatus)}
              options={STATUS_OPTIONS}
              placeholder="Select status"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="message-reply-notes" className="text-xs font-semibold text-gray-700 block">
              Resolution &amp; Follow-up Notes
            </label>
            <textarea
              id="message-reply-notes"
              rows={3}
              value={replyNotes}
              onChange={(e) => setReplyNotes(e.target.value)}
              placeholder="Enter resolution notes, follow-up actions taken, or email reply details..."
              className="p-inputtext w-full resize-none text-xs sm:text-[13px]"
            />
            <p className="text-[11px] text-gray-400">
              Optional notes recording communication with the contact sender.
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  );
};
