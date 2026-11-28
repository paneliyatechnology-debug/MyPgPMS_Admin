'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { propertyService } from '@/services/property.service';
import { Property } from '@/types/property';
import { Dropdown, DropdownOption } from '@/components/ui/select-dropdown';

/**
 * Shared hook to load active/registered PG properties for Super Admin filtering and forms.
 */
export function usePgOptions() {
  const [pgs, setPgs] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    propertyService
      .getProperties({ limit: 100 }, { cacheTtlMs: 30_000 })
      .then((res) => {
        if (!mounted) return;
        setPgs(res.pgs || []);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filterOptions: DropdownOption[] = useMemo(
    () => [
      { label: 'All PGs', value: 'all' },
      ...pgs.map((pg) => ({
        label: pg.city ? `${pg.name} (${pg.city})` : pg.name,
        value: String(pg.id),
      })),
    ],
    [pgs]
  );

  const selectOptions: DropdownOption[] = useMemo(
    () =>
      pgs.map((pg) => ({
        label: pg.city ? `${pg.name} (${pg.city})` : pg.name,
        value: String(pg.id),
      })),
    [pgs]
  );

  return { pgs, loading, filterOptions, selectOptions };
}

interface PgFilterDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  containerClassName?: string;
}

/**
 * Standardized PG Property selector used across all Super Admin filter bars and forms.
 */
export const PgFilterDropdown: React.FC<PgFilterDropdownProps> = ({
  value,
  onChange,
  options,
  label = 'PG Property',
  placeholder = 'Select PG property',
  required = false,
  disabled = false,
  error,
  containerClassName = '',
}) => {
  return (
    <Dropdown
      label={label}
      name="pg_id"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={options}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      error={error}
      containerClassName={containerClassName}
    />
  );
};
