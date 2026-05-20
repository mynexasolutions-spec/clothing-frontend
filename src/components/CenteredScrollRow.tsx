import React, { useRef } from 'react';

interface CenteredScrollRowProps {
  children: React.ReactNode;
  className?: string;
  gapClass?: string;
  onScrollRef?: (el: HTMLDivElement | null) => void;
}

/**
 * Horizontal scroll row that stays centered when few items,
 * instead of hugging the left edge.
 */
export const CenteredScrollRow: React.FC<CenteredScrollRowProps> = ({
  children,
  className = '',
  gapClass = 'gap-5 sm:gap-6',
  onScrollRef,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);

  const setRefs = (el: HTMLDivElement | null) => {
    if (onScrollRef) onScrollRef(el);
  };

  return (
    <div
      ref={setRefs}
      className={`overflow-x-auto pb-4 snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden ${className}`}
      style={{ scrollbarWidth: 'none' }}
    >
      <div className="flex justify-center min-w-full">
        <div
          ref={innerRef}
          className={`flex ${gapClass} py-1 px-4 sm:px-6 mx-auto w-max max-w-full justify-center snap-x snap-mandatory`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
