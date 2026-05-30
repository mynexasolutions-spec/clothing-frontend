import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Heart,
  Landmark,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  Truck,
  RefreshCcw,
  Lock,
  Diamond,
} from "lucide-react";
import { motion, useInView, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ImagePlaceholder } from "../components/ImagePlaceholder";
import { useShop } from "../context/ShopContext";
import {
  useSections,
  mapDbProduct,
  type HomepageSection,
} from "../hooks/useProducts";
import {
  HomeSectionSkeleton,
  HomeSplitSkeleton,
} from "../components/ui/skeleton";
import type { Product } from "../data/products";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { CenteredScrollRow } from "../components/CenteredScrollRow";

/* ─── Reusable animation helpers ──────────────────────────── */
const EASE = [0.22, 1, 0.36, 1] as const;

/* ─── Animated Counter ────────────────────────────────────── */
const Counter: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  // Extract digits and decimal point
  const numString = value.replace(/[^\d.]/g, "");
  const target = parseFloat(numString) || 0;
  const isDecimal = value.includes(".");
  const hasPlus = value.includes("+");
  const isRating = value.includes("/");

  useEffect(() => {
    if (!inView) return;
    let startTimestamp: number | null = null;
    const duration = 2000; // 2 seconds

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const currentCount = progress * target;
      setCount(currentCount);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [inView, target]);

  const displayValue = () => {
    if (isRating) {
      return `${count.toFixed(1)} / 5`;
    }
    const suffix = hasPlus ? "+" : "";
    if (isDecimal) {
      return `${count.toFixed(1)}${suffix}`;
    }
    return `${Math.floor(count).toLocaleString()}${suffix}`;
  };

  return <span ref={ref}>{displayValue()}</span>;
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const stagger = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE, delay } },
});

/** Wrapper that triggers animation when the section scrolls into view */
function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={fadeUp}
    >
      {children}
    </motion.section>
  );
}

const getCategoryLabel = (category: string) =>
  category === "women"
    ? "Ethnic Wear"
    : category === "men"
      ? "Men's Wear"
      : "Accessories";

/* ─── Carousel / grid product card (reference layout) ──────── */
function CarouselProductCard({
  product,
  delay = 0,
  variant = "carousel",
}: {
  product: Product;
  delay?: number;
  variant?: "carousel" | "grid";
}) {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const isWishlisted = wishlist.includes(product.id);
  const categoryLabel = getCategoryLabel(product.category);
  const subCategory = product.name.split(" ").slice(0, 2).join(" ");
  const priceOMR = Number(product.price).toLocaleString("en-OM");
  const mrpOMR = Number(
    product.mrp || Math.round(product.price * 1.2),
  ).toLocaleString("en-OM");

  const isCarousel = variant === "carousel";

  return (
    <motion.div
      variants={stagger(delay)}
      className={
        isCarousel
          ? "w-[260px] sm:w-[280px] shrink-0 snap-center flex flex-col rounded-2xl bg-white border border-brand-border/25 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
          : "w-full flex flex-col rounded-2xl bg-white border border-brand-border/25 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
      }
    >
      <div className="relative overflow-hidden bg-brand-cream">
        <Link to={`/product/${product.id}`} className="block">
          <ImagePlaceholder
            aspectRatio="aspect-[3/4]"
            src={product.images?.[0]}
            alt={product.name}
            label={product.name}
            subLabel={categoryLabel}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {product.isNew ? (
          <span className="absolute top-3 left-3 z-10 bg-emerald-500 text-white text-[8px] font-black uppercase px-2 py-1 rounded-sm tracking-widest shadow">
            New
          </span>
        ) : product.isBestSeller ? (
          <span className="absolute top-3 left-3 z-10 bg-[#8b1a2a] text-white text-[8px] font-black uppercase px-2 py-1 rounded-sm tracking-widest shadow">
            Premium
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-3 right-3 z-10 rounded-full bg-white border border-gray-100 p-2 shadow-sm hover:scale-110 transition-transform"
          aria-label="Add to wishlist"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-[#8b1a2a] stroke-[#8b1a2a]" : "stroke-brand-charcoal"}`}
          />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-2.5 flex-1 text-left">
        <span className="text-[9px] font-bold uppercase tracking-widest text-brand-text-muted leading-snug">
          {categoryLabel} / {subCategory}
        </span>
        <h4 className="font-display text-[13px] font-black text-brand-charcoal line-clamp-2 leading-snug min-h-[2.5rem]">
          <Link
            to={`/product/${product.id}`}
            className="hover:text-[#8b1a2a] transition-colors"
          >
            {product.name}
          </Link>
        </h4>
        <div className="flex items-center gap-2">
          <span className="text-base font-black text-[#8b1a2a]">
            ﷼{priceOMR}
          </span>
          <span className="text-[11px] text-brand-text-muted line-through">
            ﷼{mrpOMR}
          </span>
        </div>
        <button
          type="button"
          onClick={() =>
            addToCart(
              product,
              1,
              product.sizes[0] || "OS",
              product.colors[0] || { name: "Default", hex: "#000000" },
            )
          }
          className="mt-auto w-full border border-[#8b1a2a] text-[#8b1a2a] hover:bg-[#8b1a2a] hover:text-white text-[10px] font-bold py-2.5 rounded-lg tracking-widest uppercase transition-all duration-300 bg-white"
        >
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
}

/* ─── Section header with chevrons (reference style) ───────── */
function CarouselHeader({
  title,
  linkUrl = "/shop",
  onLeft,
  onRight,
}: {
  title: string;
  linkUrl?: string;
  onLeft?: () => void;
  onRight?: () => void;
}) {
  const navBtn =
    "shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#8b1a2a] text-white flex items-center justify-center shadow-md hover:bg-[#6b1420] hover:scale-105 active:scale-95 transition-all duration-300";

  return (
    <div className="mb-8 px-1">
      <div className="flex items-center justify-center gap-3 sm:gap-6 max-w-4xl mx-auto">
        {onLeft ? (
          <button
            type="button"
            onClick={onLeft}
            className={navBtn}
            aria-label="Scroll left"
          >
            <ChevronLeft size={18} strokeWidth={2.5} />
          </button>
        ) : (
          <div className="w-9 sm:w-10 shrink-0" />
        )}

        <div className="flex-1 text-center min-w-0">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl md:text-3xl tracking-tight text-brand-charcoal uppercase leading-tight">
            {title}
          </h2>
          <Link
            to={linkUrl}
            className="mt-3 inline-flex items-center justify-center bg-[#8b1a2a] hover:bg-[#6b1420] text-white text-[10px] font-bold uppercase tracking-widest px-7 py-2.5 rounded-full transition-all duration-300 shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
          >
            View All
          </Link>
        </div>

        {onRight ? (
          <button
            type="button"
            onClick={onRight}
            className={navBtn}
            aria-label="Scroll right"
          >
            <ChevronRight size={18} strokeWidth={2.5} />
          </button>
        ) : (
          <div className="w-9 sm:w-10 shrink-0" />
        )}
      </div>
    </div>
  );
}

const normalizeSectionType = (type?: string) => {
  if (!type || type === "GRID") return "CAROUSEL";
  if (["CAROUSEL", "COLLECTIONS", "SPLIT", "DEPARTMENTS"].includes(type))
    return type;
  return "CAROUSEL";
};

/** Type 2 — Our Collections style: small horizontal cards */
function SectionCollections({ section }: { section: HomepageSection }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  const products = (section.products ?? []).map((p) => mapDbProduct(p));

  return (
    <Section className="w-full mb-16 overflow-hidden">
      <CarouselHeader
        title={section.title}
        linkUrl={section.linkUrl || `/shop?section=${section.slug}`}
        onLeft={() => scroll(-1)}
        onRight={() => scroll(1)}
      />
      <CenteredScrollRow
        gapClass="gap-4"
        onScrollRef={(el) => {
          scrollRef.current = el;
        }}
      >
        {products.map((product: Product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="flex flex-col w-[180px] shrink-0 snap-center rounded-2xl overflow-hidden border border-brand-border/40 bg-white shadow-sm hover:shadow-md transition-all group"
          >
            <ImagePlaceholder
              aspectRatio="aspect-[4/3]"
              src={product.images?.[0]}
              alt={product.name}
              label={product.name}
              subLabel={getCategoryLabel(product.category)}
            />
            <div className="p-3 text-center">
              <span className="text-[9px] tracking-widest font-black uppercase text-[#d4af37]">
                {getCategoryLabel(product.category)}
              </span>
              <h4 className="font-display font-bold text-xs text-brand-charcoal mt-0.5 group-hover:text-[#8b1a2a]">
                {product.name}
              </h4>
            </div>
          </Link>
        ))}
      </CenteredScrollRow>
    </Section>
  );
}

/** Desktop — horizontal image + text card (original layout) */
function SplitPromoBox({
  imageLeft,
  imageSrc,
  subtitle,
  title,
  description,
  buttonText,
  linkUrl,
  backgroundColor,
  delay = 0,
}: {
  imageLeft: boolean;
  imageSrc?: string;
  subtitle?: string;
  title: string;
  description?: string;
  buttonText?: string;
  linkUrl?: string;
  backgroundColor: string;
  delay?: number;
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      className={`flex flex-col rounded-3xl overflow-hidden shadow-sm bg-white border border-gray-100 min-h-[360px] cursor-pointer ${
        imageLeft ? "md:flex-row" : "md:flex-row-reverse"
      }`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, ease: EASE, delay }}
      onClick={() => navigate(linkUrl || "/shop")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(linkUrl || "/shop")}
    >
      <div className="w-full md:w-1/2 min-h-[280px] md:min-h-full">
        <ImagePlaceholder
          aspectRatio="h-full min-h-[280px] md:min-h-[360px]"
          src={imageSrc}
          alt={title}
          clean
        />
      </div>
      <div
        className="w-full md:w-1/2 p-8 lg:p-10 flex flex-col justify-center items-center text-center gap-4 text-white"
        style={{ backgroundColor }}
      >
        {subtitle && (
          <span className="text-[10px] tracking-[0.3em] uppercase font-bold text-[#d4af37]">
            {subtitle}
          </span>
        )}
        <h3 className="font-display text-xl lg:text-2xl font-extrabold leading-tight uppercase">
          {title}
        </h3>
        {description && (
          <p className="text-xs lg:text-sm text-white/80 leading-relaxed max-w-xs">
            {description}
          </p>
        )}
        <span
          className="bg-white hover:bg-[#d4af37] px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md"
          style={{ color: backgroundColor }}
        >
          {buttonText || "Shop Now"}
        </span>
      </div>
    </motion.div>
  );
}

/** Mobile — image cell for staggered 2×2 grid */
function SplitGridImage({
  imageSrc,
  title,
  linkUrl,
  className = "",
  delay = 0,
}: {
  imageSrc?: string;
  title: string;
  linkUrl?: string;
  className?: string;
  delay?: number;
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      className={`relative min-h-[140px] sm:min-h-[200px] rounded-xl sm:rounded-2xl overflow-hidden shadow-sm cursor-pointer group ${className}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      onClick={() => navigate(linkUrl || "/shop")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(linkUrl || "/shop")}
    >
      <ImagePlaceholder
        aspectRatio="h-full min-h-[140px] sm:min-h-[200px]"
        src={imageSrc}
        alt={title}
        clean
        className="absolute inset-0 w-full h-full [&_img]:object-cover [&_img]:object-center group-hover:scale-[1.02] transition-transform duration-700"
      />
    </motion.div>
  );
}

/** Text cell for staggered split grid */
function SplitGridText({
  subtitle,
  title,
  description,
  buttonText,
  linkUrl,
  backgroundColor,
  className = "",
  delay = 0,
}: {
  subtitle?: string;
  title: string;
  description?: string;
  buttonText?: string;
  linkUrl?: string;
  backgroundColor: string;
  className?: string;
  delay?: number;
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      className={`flex flex-col justify-center items-center text-center gap-2 sm:gap-3 p-3 sm:p-5 min-h-[140px] sm:min-h-[180px] rounded-xl sm:rounded-2xl overflow-hidden shadow-sm cursor-pointer ${className}`}
      style={{ backgroundColor }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      onClick={() => navigate(linkUrl || "/shop")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(linkUrl || "/shop")}
    >
      {subtitle && (
        <span className="text-[7px] sm:text-[9px] md:text-[10px] tracking-[0.2em] sm:tracking-[0.28em] uppercase font-bold text-[#d4af37] w-full leading-tight">
          {subtitle}
        </span>
      )}
      <h3 className="font-display text-[11px] sm:text-lg font-extrabold leading-tight uppercase text-white w-full">
        {title}
      </h3>
      {description && (
        <p className="hidden sm:block text-xs text-white/85 leading-relaxed w-full line-clamp-2">
          {description}
        </p>
      )}
      <span
        className="inline-flex items-center justify-center bg-white hover:bg-neutral-100 px-3 py-1.5 sm:px-6 sm:py-2.5 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest shadow-md mt-0.5 sm:mt-2 shrink-0"
        style={{ color: backgroundColor }}
      >
        {buttonText || "Shop Now"}
      </span>
    </motion.div>
  );
}

/**
 * Type 3 — Split banners
 * Mobile: 2×2 staggered grid | Desktop: two horizontal image+text cards
 */
function SectionSplit({ section }: { section: HomepageSection }) {
  const p0 = section.products?.[0] ? mapDbProduct(section.products[0]) : null;
  const p1 = section.products?.[1] ? mapDbProduct(section.products[1]) : null;

  const leftImage = section.bannerImage || p0?.images?.[0] || undefined;
  const rightImage = section.bannerImageRight || p1?.images?.[0] || undefined;
  const maroon = section.backgroundColor || "#8b1a2a";
  const mauve = section.backgroundColorRight || "#9c8485";

  return (
    <Section className="px-4 sm:px-6 lg:px-8 mb-16">
      {/* Mobile — 2×2 split grid */}
      <div className="md:hidden grid grid-cols-2 grid-rows-2 gap-2 sm:gap-4 max-w-6xl mx-auto w-full">
        <SplitGridImage
          className="col-start-1 row-start-1"
          imageSrc={leftImage}
          title={section.title || "Ethnic Collection"}
          linkUrl={section.linkUrl || (p0 ? `/product/${p0.id}` : "/shop")}
          delay={0}
        />
        <SplitGridText
          className="col-start-2 row-start-1"
          subtitle={section.subtitleRight || "Western Trend"}
          title={section.titleRight || p1?.name || "New Season"}
          description={section.descriptionRight || p1?.description}
          buttonText={section.buttonTextRight || "Shop Western"}
          linkUrl={section.linkUrlRight || (p1 ? `/product/${p1.id}` : "/shop")}
          backgroundColor={mauve}
          delay={0.06}
        />
        <SplitGridText
          className="col-start-1 row-start-2"
          subtitle={section.subtitle || "Ethnic Collection"}
          title={section.title || p0?.name || "Shop Collection"}
          description={section.description || p0?.description}
          buttonText={section.buttonText || "Shop Ethnic"}
          linkUrl={section.linkUrl || (p0 ? `/product/${p0.id}` : "/shop")}
          backgroundColor={maroon}
          delay={0.1}
        />
        <SplitGridImage
          className="col-start-2 row-start-2"
          imageSrc={rightImage}
          title={section.titleRight || "Western Trend"}
          linkUrl={section.linkUrlRight || (p1 ? `/product/${p1.id}` : "/shop")}
          delay={0.14}
        />
      </div>

      {/* Desktop — original side-by-side promo cards */}
      <div className="hidden md:grid md:grid-cols-2 gap-6 max-w-6xl mx-auto w-full">
        <SplitPromoBox
          imageLeft
          imageSrc={leftImage}
          subtitle={section.subtitle || "Ethnic Collection"}
          title={section.title || p0?.name || "Shop Collection"}
          description={section.description || p0?.description}
          buttonText={section.buttonText ?? undefined}
          linkUrl={section.linkUrl ?? (p0 ? `/product/${p0.id}` : "/shop")}
          backgroundColor={maroon}
          delay={0}
        />
        <SplitPromoBox
          imageLeft={false}
          imageSrc={rightImage}
          subtitle={section.subtitleRight || "Western Trend"}
          title={section.titleRight || p1?.name || "New Season"}
          description={section.descriptionRight || p1?.description}
          buttonText={section.buttonTextRight ?? undefined}
          linkUrl={section.linkUrlRight ?? (p1 ? `/product/${p1.id}` : "/shop")}
          backgroundColor={mauve}
          delay={0.1}
        />
      </div>
    </Section>
  );
}

/** Type 4 — Shop by Department: large vertical category cards (now horizontal carousel) */
function SectionDepartments({ section }: { section: HomepageSection }) {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  const products = (section.products ?? []).map((p) => mapDbProduct(p));

  return (
    <Section className="px-4 sm:px-6 lg:px-8 mb-16 overflow-hidden">
      <CarouselHeader
        title={section.title}
        linkUrl={section.linkUrl || `/shop?section=${section.slug}`}
        onLeft={() => scroll(-1)}
        onRight={() => scroll(1)}
      />
      <CenteredScrollRow
        gapClass="gap-5 sm:gap-6"
        onScrollRef={(el) => {
          scrollRef.current = el;
        }}
      >
        {products.map((product: Product, i: number) => (
          <motion.div
            key={product.id}
            className="relative w-[min(85vw,280px)] sm:w-[300px] md:w-[320px] shrink-0 snap-center rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-xl border border-brand-border/20"
            style={{ height: "min(72vw, 320px)" }}
            onClick={() => navigate(`/product/${product.id}`)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
          >
            <div className="absolute inset-0 group-hover:scale-105 transition-transform duration-700">
              <ImagePlaceholder
                aspectRatio="h-full"
                src={product.images?.[0]}
                alt={product.name}
                clean
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col items-center text-center gap-3">
              <span className="text-[9px] tracking-[0.25em] uppercase font-bold text-[#d4af37]">
                {getCategoryLabel(product.category)}
              </span>
              <h3 className="font-display font-extrabold text-lg text-white uppercase tracking-wider">
                {product.name}
              </h3>
              <p className="text-[11px] text-white/70 max-w-[240px] line-clamp-2">
                {product.description}
              </p>
              <span className="mt-2 bg-white text-brand-charcoal px-6 py-2.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-colors duration-300 group-hover:bg-[#8b1a2a] group-hover:text-white">
                Explore Collection
              </span>
            </div>
          </motion.div>
        ))}
      </CenteredScrollRow>
    </Section>
  );
}

/** Type 1 — Product carousel (horizontal scroll, reference site) */
function SectionCarousel({ section }: { section: HomepageSection }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    scrollRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  const products = (section.products ?? []).map((p) => mapDbProduct(p));

  return (
    <Section className="px-4 sm:px-6 lg:px-8 mb-16 overflow-hidden">
      <CarouselHeader
        title={section.title}
        linkUrl={section.linkUrl || `/shop?section=${section.slug}`}
        onLeft={() => scroll(-1)}
        onRight={() => scroll(1)}
      />
      <CenteredScrollRow
        gapClass="gap-5 sm:gap-6"
        onScrollRef={(el) => {
          scrollRef.current = el;
        }}
      >
        {products.map((uiProduct: Product, i: number) => (
          <CarouselProductCard
            key={uiProduct.id}
            product={uiProduct}
            delay={i * 0.05}
            variant="carousel"
          />
        ))}
      </CenteredScrollRow>
    </Section>
  );
}

/* ─── Dynamic Section Wrapper (4 layout types from admin) ─── */
function DynamicSection({ section }: { section: HomepageSection }) {
  const layoutType = normalizeSectionType(section.type);
  const hasProducts = (section.products?.length ?? 0) > 0;

  if (layoutType === "SPLIT") {
    return <SectionSplit section={section} />;
  }
  if (!hasProducts) return null; // CAROUSEL, COLLECTIONS, DEPARTMENTS need products

  switch (layoutType) {
    case "COLLECTIONS":
      return <SectionCollections section={section} />;
    case "DEPARTMENTS":
      return <SectionDepartments section={section} />;
    case "CAROUSEL":
    default:
      return <SectionCarousel section={section} />;
  }
}

/* ═══════════════════════════════════════════════════════════ */
export const Home: React.FC = () => {
  const navigate = useNavigate();
  const {
    data: dynamicSections,
    isLoading: sectionsLoading,
    isError: sectionsError,
  } = useSections();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacityText = useTransform(scrollYProgress, [0, 1], [1, 0]);

  /* ── Interactive Brand Story State ── */
  const [activeStoryTab, setActiveStoryTab] = useState(0);
  const [isHoveredStory, setIsHoveredStory] = useState(false);

  useEffect(() => {
    if (isHoveredStory) return;
    const interval = setInterval(() => {
      setActiveStoryTab((prev) => (prev + 1) % 3);
    }, 6000); // Auto rotate every 6 seconds
    return () => clearInterval(interval);
  }, [isHoveredStory]);

  const brandStats = [
    {
      label: "Happy Customers",
      value: "5,000+",
      icon: <ShieldCheck className="h-5 w-5" />,
      bg: "bg-[#8b1a2a]/10 text-[#8b1a2a]",
      color: "text-[#8b1a2a]",
    },
    {
      label: "Curated Designs",
      value: "100+",
      icon: <TrendingUp className="h-5 w-5" />,
      bg: "bg-emerald-500/10 text-emerald-500",
      color: "text-emerald-600",
    },
    {
      label: "Cities Reached",
      value: "150+",
      icon: <Landmark className="h-5 w-5" />,
      bg: "bg-blue-500/10 text-blue-500",
      color: "text-blue-600",
    },
    {
      label: "Average Rating",
      value: "4.9 / 5",
      icon: <Star className="h-5 w-5 fill-[#d4af37] stroke-[#d4af37]" />,
      bg: "bg-amber-500/10 text-amber-500",
      color: "text-amber-600",
    },
  ];

  const testimonials = [
    {
      stars: 5,
      text: "The fabric quality on the satin set is incredible. Tailoring fits perfectly, and shipment arrived on time.",
      name: "Anjali K.",
      verified: true,
    },
    {
      stars: 5,
      text: "Superior Trends is my go-to boutique. The sarees have stunning handloom work. Truly authentic.",
      name: "Meera R.",
      verified: true,
    },
    {
      stars: 5,
      text: "Absolutely gorgeous silhouettes. The custom sizing options are a lifesaver. Will definitely shop again.",
      name: "Simran S.",
      verified: true,
    },
    {
      stars: 5,
      text: "Exceptional design and quality. The western cord sets are extremely comfortable and chic.",
      name: "Priyah T.",
      verified: true,
    },
    {
      stars: 5,
      text: "Every item I buy is a masterpiece. Customer support was very helpful with custom tailoring requests.",
      name: "Kajal P.",
      verified: true,
    },
  ];

  return (
    <div className="pb-20 bg-brand-cream text-brand-charcoal overflow-x-hidden">
      {/* ── 1. HERO ───────────────────────────────────────────── */}
      <Section className="px-4 sm:px-6 lg:px-8 pt-6 mb-16">
        <div ref={heroRef} className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-brand-charcoal text-white min-h-[48vh] sm:min-h-[52vh] md:min-h-[62vh] flex flex-col justify-center px-5 sm:px-8 md:px-16 py-10 sm:py-14 shadow-md">
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop')`,
              filter: "brightness(0.30)",
              y: yBg,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent pointer-events-none" />

          <motion.div
            style={{ y: yText, opacity: opacityText }}
            className="relative z-10 max-w-xl"
          >
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <span className="text-[10px] tracking-[0.38em] uppercase font-bold text-[#d4af37] bg-white/10 px-3 py-1 rounded-full inline-block">
                ✦ Welcoming the New Season
              </span>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight uppercase">
                Discover Your <br />
                <span className="text-[#d4af37]">Signature Style</span>
              </h1>
              <p className="text-xs md:text-sm text-white/80 leading-relaxed font-light max-w-md">
                Weaving traditional artisan craftsmanship with contemporary
                silhouettes. Explore custom designs crafted for effortless
                sophistication.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => navigate("/shop")}
                  className="bg-white text-brand-charcoal hover:bg-[#8b1a2a] hover:text-white px-7 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-md"
                >
                  Shop Now
                </button>
                <button
                  onClick={() => navigate("/shop")}
                  className="border border-white/40 text-white hover:border-white hover:bg-white/10 px-7 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300"
                >
                  View Collections
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </Section>

      {/* ── 2. ADMIN HOMEPAGE SECTIONS (Display Order 0, 1, 2… right after Hero) ── */}
      {sectionsLoading && (
        <>
          <HomeSplitSkeleton />
          <HomeSectionSkeleton />
          <HomeSectionSkeleton />
        </>
      )}
      {sectionsError && !sectionsLoading && (
        <Section className="px-4 sm:px-6 lg:px-8 mb-16">
          <p className="text-center text-sm text-neutral-500 font-medium py-12">
            Collections could not load. Check your connection and refresh.
          </p>
        </Section>
      )}
      {!sectionsLoading &&
        !sectionsError &&
        dynamicSections?.map((section) => (
          <DynamicSection key={section.id} section={section} />
        ))}

      {/* ── 3. STATS ──────────────────────────────────────────── */}
      <Section className="px-4 sm:px-6 lg:px-8 py-12 bg-[#F3EFEA] border-y border-brand-border/60 mb-16">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center">
            <h2 className="font-display font-extrabold text-2xl text-brand-charcoal tracking-tight uppercase">
              Why Superior Trends Stands Out
            </h2>
            <p className="text-sm text-brand-text-muted mt-2">
              Delivering a premium and transparent shopping experience.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {brandStats.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.09 }}
              >
                <Card className="rounded-xl border border-brand-border bg-white p-5 shadow-sm hover:shadow-md transition-all group cursor-default">
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-brand-text-muted">
                        {c.label}
                      </span>
                      <p
                        className={`text-3xl font-black ${c.color} leading-none`}
                      >
                        <Counter value={c.value} />
                      </p>
                    </div>
                    <div
                      className={`size-9 flex items-center justify-center rounded-xl ${c.bg} group-hover:scale-110 transition-transform duration-300 shrink-0`}
                    >
                      {c.icon}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 8. TESTIMONIALS — Infinite Marquee ────────────────── */}
      <Section className="px-4 sm:px-6 lg:px-8 mb-16 overflow-hidden">
        <div className="text-center mb-10">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#8b1a2a] font-bold">
            Feedback
          </span>
          <h2 className="font-display font-extrabold text-3xl text-brand-charcoal mt-2 tracking-tight uppercase">
            What Our Customers Say
          </h2>
          <div className="w-12 h-[2px] bg-[#8b1a2a] mx-auto mt-3" />
        </div>

        <div className="relative w-full overflow-hidden py-2">
          {/* Fade edges */}
          <div className="absolute left-0 inset-y-0 w-20 md:w-40 bg-gradient-to-r from-brand-cream to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 inset-y-0 w-20 md:w-40 bg-gradient-to-l from-brand-cream to-transparent z-10 pointer-events-none" />

          <motion.div
            className="flex gap-5 w-max"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ ease: "linear", duration: 28, repeat: Infinity }}
          >
            {[...testimonials, ...testimonials].map((r, idx) => (
              <Card
                key={idx}
                className="w-[300px] md:w-[340px] shrink-0 rounded-2xl border border-brand-border bg-white p-6 shadow-xs hover:shadow-md transition-shadow duration-300"
              >
                <div className="flex gap-0.5 mb-4">
                  {[...Array(r.stars)].map((_, s) => (
                    <Star
                      key={s}
                      size={12}
                      className="fill-brand-gold text-brand-gold"
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-brand-text-muted leading-relaxed italic">
                  "{r.text}"
                </p>
                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-charcoal">
                    {r.name}
                  </span>
                  {r.verified && (
                    <span className="text-[8px] font-black uppercase text-[#8b1a2a] bg-[#8b1a2a]/5 px-2 py-0.5 rounded-full">
                      Verified
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ── 8.25. BRAND PHILOSOPHY / INTERACTIVE STORY SHOWCASE (CEO HIGHLIGHT) ── */}
      <section
        className="w-full bg-[#0D0D0D] text-white my-20 flex flex-col md:flex-row items-stretch relative overflow-hidden"
        onMouseEnter={() => setIsHoveredStory(true)}
        onMouseLeave={() => setIsHoveredStory(false)}
      >
        {/* Background Watermark Lettering */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none">
          <span className="text-white/[0.015] font-black tracking-[0.4em] uppercase text-[12vw] font-display">
            SUPERIOR
          </span>
        </div>

        {/* Left: Dynamic Cinematic Image (Framer Motion Crossfade) */}
        <div className="w-full md:w-1/2 h-[280px] sm:h-[380px] md:h-[650px] relative overflow-hidden group z-10">
          <div className="absolute inset-0 bg-black/35 z-10 pointer-events-none" />
          <AnimatePresence mode="wait">
            <motion.img
              key={activeStoryTab}
              initial={{ opacity: 0, scale: 1.12 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 1.2, ease: EASE }}
              src={
                activeStoryTab === 0
                  ? "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=2074&auto=format&fit=crop"
                  : activeStoryTab === 1
                    ? "https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?q=80&w=1964&auto=format&fit=crop"
                    : "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop"
              }
              alt="Superior Trends Editorial"
              className="w-full h-full object-cover origin-center absolute inset-0"
            />
          </AnimatePresence>

          {/* Floating Chapter Pill */}
          <div className="absolute bottom-6 left-6 z-20 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
              Chapter 0{activeStoryTab + 1}
            </span>
          </div>
        </div>

        {/* Right: Interactive Text Content Area */}
        <div className="w-full md:w-1/2 px-5 py-10 sm:p-12 md:p-16 lg:p-24 flex flex-col justify-center space-y-6 sm:space-y-8 relative z-10 bg-[#0D0D0D]">
          {/* Top subtle glow */}
          <div className="absolute top-0 right-0 w-[350px] h-[350px] bg-[#D4AF37]/5 rounded-full blur-[100px] pointer-events-none" />

          {/* Brand Heading */}
          <div className="space-y-1.5 text-center md:text-left max-w-md mx-auto md:max-w-none w-full">
            <span className="text-[9px] tracking-[0.4em] text-[#D4AF37] font-extrabold uppercase block">
              Superior Trends
            </span>
            <span className="text-[11px] tracking-[0.25em] text-gray-400 font-bold uppercase block">
              Al Alisha Collection
            </span>
          </div>

          {/* Interactive Navigation Tabs */}
          <div
            className="flex items-center justify-between md:justify-start border-b border-white/10 pb-3 gap-2 sm:gap-10 overflow-x-auto whitespace-nowrap max-w-md mx-auto md:max-w-none w-full"
            style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}
          >
            {[
              { label: "Design Philosophy", id: 0 },
              { label: "Artisan Heritage", id: 1 },
              { label: "Bespoke Studio", id: 2 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveStoryTab(tab.id)}
                className={`relative pb-3 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors duration-300 cursor-pointer shrink-0 ${
                  activeStoryTab === tab.id
                    ? "text-[#D4AF37]"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {tab.label}
                {activeStoryTab === tab.id && (
                  <motion.div
                    layoutId="activeStoryIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D4AF37]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Chapter Content Details */}
          <div className="min-h-0 md:min-h-[220px] flex flex-col justify-between max-w-md mx-auto md:max-w-none w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStoryTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="space-y-4 flex flex-col items-center md:items-start text-center md:text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl font-display font-extrabold text-[#D4AF37]">
                    0{activeStoryTab + 1}.
                  </span>
                  <span className="text-xs uppercase font-extrabold tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-full">
                    {activeStoryTab === 0
                      ? "Sartorial Excellence"
                      : activeStoryTab === 1
                        ? "Artisanal Legacy"
                        : "Uncompromised Quality"}
                  </span>
                </div>

                <h3 className="font-display font-extrabold text-xl sm:text-3xl lg:text-4xl tracking-tight leading-[1.15]">
                  {activeStoryTab === 0 ? (
                    <>
                      Tailored Perfection. <br />
                      Bold & Sophisticated.
                    </>
                  ) : activeStoryTab === 1 ? (
                    <>
                      Handloom Heritage. <br />
                      Artisan Made Sarees.
                    </>
                  ) : (
                    <>
                      Bespoke Fitting. <br />
                      Custom Tailored For You.
                    </>
                  )}
                </h3>

                <p className="text-[13px] sm:text-sm text-gray-300 leading-relaxed font-light">
                  {activeStoryTab === 0
                    ? "Our design house represents the intersection of luxury craftsmanship and modern utility. We design statement pieces—from oversized blazers to flowing satin coordinates—that empower individual expression and stand out in any setting."
                    : activeStoryTab === 1
                      ? "Celebrating authentic Indian heritage, our signature Al Alisha range collaborates directly with traditional handloom weavers. We integrate rich fabrics, pure thread embroidery, and classic Banarasi motifs into modern fits."
                      : "Every individual is unique. Our studio offers customized sizing and tailoring options directly through the platform. By custom-crafting pieces specifically to your dimensions, we minimize textile waste and guarantee a flawless drape."}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Footer Seal */}
            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-center md:justify-start gap-4">
              <div className="size-11 rounded-full border border-[#D4AF37]/30 flex items-center justify-center shrink-0 bg-[#D4AF37]/5">
                <Sparkles size={16} className="text-[#D4AF37]" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-white font-bold uppercase tracking-widest">
                  The House of Superior Trends
                </p>
                <p className="text-[9px] text-gray-400 mt-0.5">
                  Est. 2024 • Al Alisha Collection
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8.5. BRAND PROMISES (CEO SECTION) ────────────────── */}
      <Section className="px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-5xl mx-auto bg-[#FCF8F8] rounded-3xl overflow-hidden shadow-sm border border-[#8b1a2a]/10 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
          <div className="grid grid-cols-2 lg:grid-cols-4 relative z-10">
            {[
              {
                icon: (
                  <Truck className="w-6 h-6 sm:w-9 sm:h-9" strokeWidth={1.25} />
                ),
                title: "Free Shipping",
                desc: "On all orders above ﷼999. Nationwide delivery.",
              },
              {
                icon: (
                  <RefreshCcw
                    className="w-6 h-6 sm:w-9 sm:h-9"
                    strokeWidth={1.25}
                  />
                ),
                title: "Easy Returns",
                desc: "Hassle-free 7-day return policy.",
              },
              {
                icon: (
                  <Lock className="w-6 h-6 sm:w-9 sm:h-9" strokeWidth={1.25} />
                ),
                title: "Secure Payment",
                desc: "100% secure payments via UPI & Cards.",
              },
              {
                icon: (
                  <Diamond
                    className="w-6 h-6 sm:w-9 sm:h-9"
                    strokeWidth={1.25}
                  />
                ),
                title: "Premium Quality",
                desc: "Handpicked & quality-checked products.",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                className={`group p-6 sm:p-10 lg:p-8 xl:p-10 text-center flex flex-col items-center justify-center gap-3 sm:gap-5 transition-colors hover:bg-white/60 cursor-default border-[#8b1a2a]/10
                  ${i < 2 ? "border-b lg:border-b-0" : ""}
                  ${i % 2 === 0 ? "border-r" : ""}
                  ${i === 1 ? "lg:border-r" : ""}
                `}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.1 }}
              >
                <div className="text-[#8b1a2a] transform group-hover:-translate-y-1.5 transition-transform duration-500">
                  {feature.icon}
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <h3 className="font-display font-extrabold text-[10px] sm:text-[15px] md:text-base text-brand-charcoal tracking-wide uppercase leading-tight">
                    {feature.title}
                  </h3>
                  <p className="text-[9px] sm:text-xs text-brand-text-muted leading-relaxed max-w-[180px] sm:max-w-[220px] mx-auto font-medium">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 9. NEWSLETTER ─────────────────────────────────────── */}
      <Section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto text-center space-y-8">
          <div className="space-y-3">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#8b1a2a] font-bold">
              Join the Circle
            </span>
            <h2 className="font-display font-extrabold text-3xl text-brand-charcoal tracking-tight uppercase">
              Subscribe For Exclusive Access
            </h2>
            <p className="text-xs text-brand-text-muted leading-relaxed">
              Receive private notifications for new collection releases, limited
              batch runs, and special offers.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you for subscribing!");
            }}
            className="flex gap-2"
          >
            <Input
              type="email"
              placeholder="Enter your email address"
              className="bg-white border-brand-border h-11 text-sm rounded-xl shadow-xs"
              required
            />
            <Button
              type="submit"
              className="bg-[#8b1a2a] hover:bg-brand-charcoal text-white h-11 px-6 rounded-xl font-bold text-xs uppercase tracking-widest transition-all duration-300 shrink-0"
            >
              Subscribe
            </Button>
          </form>
        </div>
      </Section>
    </div>
  );
};
