'use client';

import React from 'react';
import { Checkbox } from 'primereact/checkbox';

interface CheckboxFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  id,
  label,
  checked,
  onChange,
  className = '',
  disabled = false,
  required = false,
  error,
}) => {
  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center gap-2">
        <Checkbox
          inputId={id}
          checked={checked}
          onChange={(e) => onChange(!!e.checked)}
          disabled={disabled}
        />
        <label
          htmlFor={id}
          className="text-xs sm:text-[13px] text-gray-800 font-normal cursor-pointer select-none"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};
