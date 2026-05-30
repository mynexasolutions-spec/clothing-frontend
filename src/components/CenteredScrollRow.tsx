import React, { useCallback, useLayoutEffect, useRef, useState } from "react";

interface CenteredScrollRowProps {
  children: React.ReactNode;
  className?: string;
  gapClass?: string;
  innerClassName?: string;
  onScrollRef?: (el: HTMLDivElement | null) => void;
}

/**
 * Horizontal scroll row — centers products when they fit the viewport;
 * left-aligns when overflowing so scroll/arrows keep working without clipping.
 */
export const CenteredScrollRow: React.FC<CenteredScrollRowProps> = ({
  children,
  className = "",
  gapClass = "gap-5 sm:gap-6",
  innerClassName = "pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-8 lg:pr-8",
  onScrollRef,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [centerRow, setCenterRow] = useState(true);
  const itemCount = React.Children.count(children);

  const setScrollRef = useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      onScrollRef?.(el);
    },
    [onScrollRef],
  );

  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    const inner = innerRef.current;
    if (!scroll || !inner) return;

    const update = () => {
      const fits = inner.scrollWidth <= scroll.clientWidth + 2;
      setCenterRow(fits);

      if (fits) {
        scroll.scrollLeft = 0;
        return;
      }

      // Few products wider than viewport — start with the group centered
      if (itemCount > 0 && itemCount <= 4) {
        scroll.scrollLeft = Math.max(0, (scroll.scrollWidth - scroll.clientWidth) / 2);
      } else {
        scroll.scrollLeft = 0;
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(scroll);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [children, itemCount]);

  return (
    <div
      ref={setScrollRef}
      className={`overflow-x-auto overflow-y-visible pb-4 snap-x snap-mandatory scroll-smooth [-webkit-overflow-scrolling:touch] scrollbar-none scroll-px-4 sm:scroll-px-6 lg:scroll-px-8 ${className}`}
    >
      <div
        ref={innerRef}
        className={`inline-flex w-max min-w-full ${centerRow ? "justify-center" : "justify-start"} ${gapClass} py-1 ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};
