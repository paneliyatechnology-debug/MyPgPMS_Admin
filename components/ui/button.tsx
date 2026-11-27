'use client';

import React from 'react';
import { Button as PrimeButton, ButtonProps as PrimeButtonProps } from 'primereact/button';

export interface ButtonProps extends PrimeButtonProps {
  variant?: 'primary' | 'outline' | 'text';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  className = '',
  loading = false,
  children,
  label,
  ...props
}) => {
  let variantStyles = '';

  if (variant === 'primary') {
    variantStyles =
      'px-5 bg-[#175c46] hover:bg-[#124b38] active:bg-[#0e3b2c] text-white border border-transparent shadow-2xs hover:shadow-xs';
  } else if (variant === 'outline') {
    variantStyles =
      'px-4 bg-white hover:bg-gray-50 active:bg-gray-100 text-[#175c46] border border-gray-200 hover:border-gray-300 shadow-2xs';
  } else if (variant === 'text') {
    variantStyles =
      'px-2.5 bg-transparent hover:bg-emerald-50/70 text-[#175c46] border-none';
  }

  const baseStyles =
    '!h-10 sm:!h-[42px] !rounded-xl text-xs sm:text-sm font-semibold tracking-tight transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <PrimeButton
      className={`${baseStyles} ${variantStyles} ${widthStyles} ${className}`}
      loading={loading}
      label={label}
      {...props}
    >
      {children}
    </PrimeButton>
  );
};
