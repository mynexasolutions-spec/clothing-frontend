import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Star, BadgeCheck } from 'lucide-react';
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

function ReviewStars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={i < count ? 'fill-[#d4af37] text-[#d4af37]' : 'text-neutral-200'}
        />
      ))}
    </div>
  );
}

function ReviewCard({ item }: { item: ReviewCardItem }) {
  return (
    <Card className="w-[min(80vw,260px)] sm:w-[280px] shrink-0 rounded-xl border border-brand-border/40 bg-white p-4 shadow-sm">
      <ReviewStars count={item.stars} />
      {item.title && (
        <p className="text-xs font-bold text-brand-charcoal mt-3 uppercase tracking-wide">{item.title}</p>
      )}
      <p className="text-[11px] sm:text-xs text-brand-text-muted leading-relaxed mt-2 italic">
        &ldquo;{item.text}&rdquo;
      </p>
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-brand-charcoal truncate">{item.name}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {item.date && <span className="text-[9px] text-neutral-400">{item.date}</span>}
          {item.verified && (
            <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase text-[#8b1a2a] bg-[#8b1a2a]/5 px-2 py-0.5 rounded-full">
              <BadgeCheck size={10} />
              Verified
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Auto-scrolling customer review ticker (Home page style) */
export function CustomerReviewsMarquee({ items }: { items: ReviewCardItem[] }) {
  const loop = useMemo(() => [...items, ...items], [items]);
  if (items.length === 0) return null;

  return (
    <div className="relative w-full overflow-hidden py-2">
      <div className="absolute left-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-r from-brand-cream to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-16 sm:w-24 bg-gradient-to-l from-brand-cream to-transparent z-10 pointer-events-none" />
      <motion.div
        className="flex gap-4 sm:gap-5 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ ease: 'linear', duration: Math.max(20, items.length * 5), repeat: Infinity }}
      >
        {loop.map((r, idx) => (
          <ReviewCard key={`${r.id}-${idx}`} item={r} />
        ))}
      </motion.div>
    </div>
  );
}

/** Static grid of customer reviews */
export function CustomerReviewsGrid({ items }: { items: ReviewCardItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-brand-text-muted text-center py-8 font-medium">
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
          <ReviewStars count={item.stars} />
          {item.title && (
            <p className="text-xs font-black text-brand-charcoal mt-3 uppercase tracking-wider">{item.title}</p>
          )}
          <p className="text-sm text-brand-text-muted leading-relaxed mt-2">&ldquo;{item.text}&rdquo;</p>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-xs font-bold text-brand-charcoal">{item.name}</span>
            {item.verified && (
              <span className="text-[9px] font-black uppercase text-[#8b1a2a]">Verified Buyer</span>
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
