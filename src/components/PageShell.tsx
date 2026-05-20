import React from 'react';

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
}

/** Consistent responsive page container for storefront pages */
export const PageShell: React.FC<PageShellProps> = ({ children, className = '', narrow = false }) => {
  return (
    <div
      className={`w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-h-[60vh] font-display text-left overflow-x-hidden ${
        narrow ? 'max-w-3xl' : 'max-w-7xl'
      } ${className}`}
    >
      {children}
    </div>
  );
};
