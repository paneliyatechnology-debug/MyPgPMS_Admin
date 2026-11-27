'use client';

import React from 'react';

export const AuthSupportFooter: React.FC = () => {
  return (
    <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 pb-1">
      <svg className="w-4 h-4 text-gray-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
        />
      </svg>
      <span>Need help?</span>
      <a
        href="mailto:support@mypgpms.com"
        className="text-[#175c46] underline underline-offset-2 font-medium hover:text-[#124b38]"
      >
        Contact support
      </a>
    </div>
  );
};
