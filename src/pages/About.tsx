import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Leaf, Award, Globe, ShieldCheck, TrendingUp } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PageShell } from '../components/PageShell';

const values = [
  {
    icon: Sparkles,
    title: 'Curated Quality',
    desc: 'Every piece is selected for fabric, fit, and finish — from everyday wear to festive collections.',
  },
  {
    icon: Heart,
    title: 'Al Alisha Collection',
    desc: 'Our signature line blends contemporary silhouettes with timeless South Asian craftsmanship.',
  },
  {
    icon: Leaf,
    title: 'Thoughtful Sourcing',
    desc: 'We partner with trusted makers who share our commitment to ethical production and lasting style.',
  },
  {
    icon: Award,
    title: 'Superior Service',
    desc: 'Pan-India delivery, secure checkout, and dedicated support for every order.',
  },
];

export const About: React.FC = () => {
  return (
    <PageShell className="bg-brand-cream">
      <PageHeader
        eyebrow="Our Story"
        title="About Superior Trends"
        subtitle="Superior Trends — Al Alisha Collection brings premium ethnic and western wear for women and men, with accessories that complete every look."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 mb-10 sm:mb-12 lg:mb-16 items-stretch">
        <div className="relative w-full min-h-[280px] sm:min-h-[360px] lg:min-h-0 lg:aspect-[4/5] lg:max-h-[520px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#8b1a2a] via-[#6b1420] to-[#4a0f18] shadow-xl">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 sm:p-8 text-white">
            <span className="text-[10px] tracking-[0.35em] uppercase text-[#d4af37] font-bold mb-3 sm:mb-4">
              Est. Superior Trends
            </span>
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold uppercase leading-tight max-w-sm">
              Fashion That Earns Confidence
            </h2>
            <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-white/85 leading-relaxed max-w-xs">
              Curated collections, transparent pricing in INR, and a boutique experience at scale.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-4 sm:space-y-5 px-0 sm:px-1">
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-extrabold uppercase text-brand-charcoal tracking-tight">
            Who We Are
          </h2>
          <p className="text-sm sm:text-base text-brand-text-muted leading-relaxed">
            Founded with a vision to make quality fashion accessible, Superior Trends offers a carefully
            edited catalog — from kurtas and sarees to denim, dresses, and jewellery. Each season we
            refresh our collections while keeping the craftsmanship our customers trust.
          </p>
          <p className="text-sm sm:text-base text-brand-text-muted leading-relaxed">
            Whether you shop for daily comfort or celebration wear, we focus on fabrics that feel good,
            fits that flatter, and prices in INR that respect your budget.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {[
              { icon: Globe, label: 'Pan-India reach' },
              { icon: ShieldCheck, label: 'Secure checkout' },
              { icon: TrendingUp, label: 'Growing with purpose' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm font-semibold text-brand-charcoal">
                <Icon size={18} className="text-[#d4af37] shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8 mb-10 sm:mb-12">
        <div className="bg-white border border-brand-border/25 rounded-2xl p-5 sm:p-6 md:p-8 space-y-4">
          <h2 className="font-display text-base sm:text-lg font-extrabold uppercase tracking-tight text-[#8b1a2a]">
            Why Shop With Us
          </h2>
          <ul className="space-y-3 text-sm sm:text-base text-brand-charcoal">
            {[
              'Women, Men & Accessories under one premium destination',
              'Secure checkout, order tracking & dedicated support',
              'New arrivals and festive edits every season',
              'Free shipping on orders over ₹999 across India',
            ].map((text) => (
              <li key={text} className="flex gap-2.5">
                <span className="text-[#d4af37] font-bold shrink-0">✓</span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-brand-border/25 rounded-2xl p-5 sm:p-6 md:p-8 flex flex-col justify-center">
          <p className="text-sm sm:text-base text-brand-text-muted leading-relaxed mb-5 sm:mb-6">
            Explore our full studio catalog — filter by category, size, and colour to find your next
            favourite piece.
          </p>
          <Link
            to="/shop"
            className="inline-block w-full sm:w-auto text-center bg-[#8b1a2a] text-white px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-widest rounded-full hover:bg-[#6b1420] transition-colors"
          >
            Explore the Shop
          </Link>
        </div>
      </div>

      <section className="mb-8 sm:mb-10">
        <div className="text-center mb-6 sm:mb-8 px-2">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#8b1a2a] font-bold">
            Our Pillars
          </span>
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold uppercase text-brand-charcoal mt-2 tracking-tight">
            What Sets Us Apart
          </h2>
          <div className="w-12 h-0.5 bg-[#8b1a2a] mx-auto mt-3" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {values.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white border border-brand-border/25 rounded-2xl p-5 sm:p-6 flex flex-col h-full min-h-[180px] hover:border-[#8b1a2a]/30 hover:shadow-md transition-all"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center shrink-0 mb-3">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-brand-charcoal mb-2">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-brand-text-muted leading-relaxed flex-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <blockquote className="text-center px-4 sm:px-8 md:px-10 py-8 sm:py-10 rounded-2xl bg-white border border-brand-border/30">
        <p className="text-sm sm:text-base md:text-lg text-brand-charcoal font-display font-semibold leading-relaxed italic max-w-3xl mx-auto">
          &ldquo;We are not just selling clothes — we are building a brand customers trust for quality,
          consistency, and care on every order.&rdquo;
        </p>
        <footer className="mt-4 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#8b1a2a] font-bold">
          — Superior Trends Leadership
        </footer>
      </blockquote>
    </PageShell>
  );
};
