'use client';

import React, { useEffect, useRef } from 'react';
import { Toast } from 'primereact/toast';
import { toast, ToastMessage } from '@/lib/toast';

export function GlobalToastContainer() {
  const toastRef = useRef<Toast>(null);

  useEffect(() => {
    // Check flash toast from session storage
    if (typeof window !== 'undefined') {
      try {
        const flash = sessionStorage.getItem('mypgpms_superadmin_flash_toast');
        if (flash) {
          sessionStorage.removeItem('mypgpms_superadmin_flash_toast');
          const parsed = JSON.parse(flash) as ToastMessage;
          toastRef.current?.show({
            severity: parsed.severity || 'info',
            summary: parsed.summary,
            detail: parsed.detail,
            life: parsed.life ?? 3500,
          });
        }
      } catch {
        // ignore
      }
    }

    const unsubscribe = toast.subscribe((msg: ToastMessage) => {
      toastRef.current?.show({
        severity: msg.severity || 'info',
        summary: msg.summary,
        detail: msg.detail,
        life: msg.life ?? 3500,
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return <Toast ref={toastRef} position="top-right" />;
}
