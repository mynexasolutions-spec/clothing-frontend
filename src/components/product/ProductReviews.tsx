import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { Star, BadgeCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../ui/card';
import type { ProductReview } from '../../lib/api';

export type ReviewCardItem = {
  id: string;
  stars: number;
  text: string;
  name: string;
  title?: string;
  verified?: boolean;
  date?: string;
};

const FALLBACK_REVIEWS: ReviewCardItem[] = [
  {
    id: 'fb-1',
    stars: 5,
    text: 'The fabric quality is incredible. Tailoring fits perfectly, and delivery arrived on time.',
    name: 'Anjali K.',
    verified: true,
  },
  {
    id: 'fb-2',
    stars: 5,
    text: 'Superior Trends is my go-to boutique. Stunning handloom work — truly authentic.',
    name: 'Meera R.',
    verified: true,
  },
  {
    id: 'fb-3',
    stars: 5,
    text: 'Gorgeous silhouettes and comfortable fits. Will definitely shop again.',
    name: 'Simran S.',
    verified: true,
  },
  {
    id: 'fb-4',
    stars: 5,
    text: 'Exceptional design and quality. The cord sets are extremely chic.',
    name: 'Priyah T.',
    verified: true,
  },
  {
    id: 'fb-5',
    stars: 5,
    text: 'Every piece feels like a masterpiece. Support was helpful with sizing.',
    name: 'Kajal P.',
    verified: true,
  },
];

const edgeNavBtn =
  'absolute top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full bg-[#8b1a2a] text-white flex items-center justify-center shadow-md hover:bg-[#6b1420] hover:scale-105 active:scale-95 transition-all touch-manipulation';

const RESUME_AFTER_MS = 4000;
const MARQUEE_DURATION = (count: number) => Math.max(28, count * 7);

export function mapApiReviews(reviews: ProductReview[]): ReviewCardItem[] {
  return reviews.map((r) => ({
    id: r.id,
    stars: r.rating,
    text: r.review || r.title || 'Great product!',
    name: r.user?.name || 'Customer',
    title: r.title ?? undefined,
    verified: true,
    date: r.createdAt
      ? new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : undefined,
  }));
}

function ReviewStars({ count, size = 13 }: { count: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < count ? 'fill-[#d4af37] text-[#d4af37]' : 'text-neutral-200'}
        />
      ))}
    </div>
  );
}

function ReviewCard({ item, compact = false }: { item: ReviewCardItem; compact?: boolean }) {
  if (compact) {
    return (
      <Card className="w-[min(78vw,220px)] sm:w-[248px] md:w-[260px] shrink-0 snap-start rounded-xl border border-brand-border/50 bg-white p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-shadow">
        <ReviewStars count={item.stars} size={13} />
        <p className="text-xs sm:text-sm text-brand-text-muted leading-relaxed mt-2.5 sm:mt-3 line-clamp-4 italic">
          &ldquo;{item.text}&rdquo;
        </p>
        <div className="mt-3 sm:mt-3.5 pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-1.5 min-w-0">
          <span className="text-xs sm:text-sm font-bold text-brand-charcoal truncate">{item.name}</span>
          {item.verified && (
            <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-black uppercase text-[#8b1a2a] bg-[#8b1a2a]/5 px-1.5 sm:px-2 py-0.5 rounded-full shrink-0">
              <BadgeCheck size={10} className="sm:w-3 sm:h-3" />
              <span className="hidden min-[400px]:inline">Verified</span>
            </span>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-[min(80vw,280px)] sm:w-[300px] shrink-0 snap-start rounded-xl border border-brand-border/40 bg-white p-5 shadow-sm">
      <ReviewStars count={item.stars} size={14} />
      {item.title && (
        <p className="text-sm font-bold text-brand-charcoal mt-3 uppercase tracking-wide">{item.title}</p>
      )}
      <p className="text-sm text-brand-text-muted leading-relaxed mt-3 italic">&ldquo;{item.text}&rdquo;</p>
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-brand-charcoal truncate">{item.name}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {item.date && <span className="text-xs text-neutral-500">{item.date}</span>}
          {item.verified && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-black uppercase text-[#8b1a2a] bg-[#8b1a2a]/5 px-2 py-0.5 rounded-full">
              <BadgeCheck size={11} />
              Verified
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Auto-scroll marquee + hover/drag pause + arrow nudge */
export function CustomerReviewsCarousel({ items }: { items: ReviewCardItem[] }) {
  const loopItems = useMemo(() => [...items, ...items], [items]);
  const controls = useAnimationControls();
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playKey, setPlayKey] = useState(0);

  const runMarquee = useCallback(() => {
    controls.set({ x: '0%' });
    controls.start({
      x: ['0%', '-50%'],
      transition: {
        ease: 'linear',
        duration: MARQUEE_DURATION(items.length),
        repeat: Infinity,
      },
    });
  }, [controls, items.length]);

  const pauseAuto = useCallback(
    (delay = RESUME_AFTER_MS) => {
      controls.stop();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = setTimeout(() => {
        setPlayKey((k) => k + 1);
        runMarquee();
      }, delay);
    },
    [controls, runMarquee],
  );

  const nudge = useCallback(
    (dir: number) => {
      controls.stop();
      controls.start({
        x: `+=${dir * 18}%`,
        transition: { duration: 0.45, ease: 'easeOut' },
      });
      pauseAuto(5000);
    },
    [controls, pauseAuto],
  );

  useEffect(() => {
    runMarquee();
    return () => {
      controls.stop();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [controls, runMarquee, playKey, loopItems.length]);

  if (items.length === 0) return null;

  return (
    <div className="relative w-full min-w-0 overflow-hidden py-1">
      <div className="pointer-events-none absolute left-0 inset-y-0 w-8 sm:w-12 md:w-16 bg-gradient-to-r from-brand-cream via-brand-cream/90 to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 inset-y-0 w-8 sm:w-12 md:w-16 bg-gradient-to-l from-brand-cream via-brand-cream/90 to-transparent z-10" />

      <button
        type="button"
        onClick={() => nudge(1)}
        className={`${edgeNavBtn} left-0.5 sm:left-2 md:left-3`}
        aria-label="Previous reviews"
      >
        <ChevronLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={() => nudge(-1)}
        className={`${edgeNavBtn} right-0.5 sm:right-2 md:right-3`}
        aria-label="Next reviews"
      >
        <ChevronRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.5} />
      </button>

      <motion.div
        key={playKey}
        className="flex gap-3 sm:gap-4 w-max cursor-grab active:cursor-grabbing px-9 sm:px-11 md:px-12"
        animate={controls}
        onHoverStart={() => controls.stop()}
        onHoverEnd={() => runMarquee()}
        drag="x"
        dragConstraints={{ left: -4000, right: 0 }}
        dragElastic={0.06}
        onDragStart={() => {
          controls.stop();
          if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        }}
        onDragEnd={() => pauseAuto(5000)}
      >
        {loopItems.map((item, idx) => (
          <ReviewCard key={`${item.id}-${idx}`} item={item} compact />
        ))}
      </motion.div>
    </div>
  );
}

/** Auto-scrolling customer review ticker (legacy) */
export function CustomerReviewsMarquee({ items }: { items: ReviewCardItem[] }) {
  const loop = useMemo(() => [...items, ...items], [items]);
  if (items.length === 0) return null;

  return (
    <div className="relative w-full overflow-hidden py-2">
      <div className="absolute left-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-r from-brand-cream to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-l from-brand-cream to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex gap-3 sm:gap-4 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ ease: 'linear', duration: Math.max(20, items.length * 5), repeat: Infinity }}
      >
        {loop.map((r, idx) => (
          <ReviewCard key={`${r.id}-${idx}`} item={r} compact />
        ))}
      </motion.div>
    </div>
  );
}

/** Static grid of customer reviews */
export function CustomerReviewsGrid({ items }: { items: ReviewCardItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-base text-brand-text-muted text-center py-8 font-medium">
        No reviews yet. Be the first to share your experience after purchase.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {items.map((item) => (
        <Card
          key={item.id}
          className="rounded-2xl border border-brand-border/40 bg-white p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <ReviewStars count={item.stars} size={16} />
          {item.title && (
            <p className="text-sm font-bold text-brand-charcoal mt-3 uppercase tracking-wider">{item.title}</p>
          )}
          <p className="text-sm sm:text-base text-brand-text-muted leading-relaxed mt-3">
            &ldquo;{item.text}&rdquo;
          </p>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-sm font-bold text-brand-charcoal">{item.name}</span>
            {item.verified && (
              <span className="text-xs font-black uppercase text-[#8b1a2a]">Verified Buyer</span>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

export function resolveReviewItems(apiReviews?: ProductReview[]): ReviewCardItem[] {
  if (apiReviews && apiReviews.length > 0) {
    return mapApiReviews(apiReviews);
  }
  return FALLBACK_REVIEWS;
}
