import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Leaf, Award } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PageShell } from '../components/PageShell';

const values = [
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: 'Curated Quality',
    desc: 'Every piece is selected for fabric, fit, and finish — from everyday wear to festive collections.',
  },
  {
    icon: <Heart className="w-5 h-5" />,
    title: 'Al Alisha Collection',
    desc: 'Our signature line blends contemporary silhouettes with timeless South Asian craftsmanship.',
  },
  {
    icon: <Leaf className="w-5 h-5" />,
    title: 'Thoughtful Sourcing',
    desc: 'We partner with trusted makers who share our commitment to ethical production and lasting style.',
  },
  {
    icon: <Award className="w-5 h-5" />,
    title: 'Superior Service',
    desc: 'Pan-India delivery, easy returns, and a team that cares about your shopping experience.',
  },
];

export const About: React.FC = () => {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Our Story"
        title="About Superior Trends"
        subtitle="Superior Trends — Al Alisha Collection brings premium ethnic and western wear for women and men, with accessories that complete every look."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-10">
        <div className="space-y-4 text-sm text-brand-text-muted font-light leading-relaxed">
          <p>
            Founded with a vision to make quality fashion accessible, Superior Trends offers a carefully edited
            catalog — from kurtas and sarees to denim, dresses, and jewellery. Each season we refresh our
            collections while keeping the craftsmanship our customers trust.
          </p>
          <p>
            Whether you shop for daily comfort or celebration wear, we focus on fabrics that feel good, fits that
            flatter, and prices in INR that respect your budget. Free shipping on orders over ₹999 across India.
          </p>
        </div>
        <div className="bg-white border border-brand-border/25 rounded-2xl p-6 md:p-8 space-y-4">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-[#8b1a2a]">
            Why shop with us
          </h2>
          <ul className="space-y-3 text-sm text-brand-charcoal">
            <li className="flex gap-2">
              <span className="text-[#d4af37] font-bold">✓</span> Women, Men & Accessories under one roof
            </li>
            <li className="flex gap-2">
              <span className="text-[#d4af37] font-bold">✓</span> Secure checkout & pan-India delivery
            </li>
            <li className="flex gap-2">
              <span className="text-[#d4af37] font-bold">✓</span> New arrivals and festive edits every season
            </li>
            <li className="flex gap-2">
              <span className="text-[#d4af37] font-bold">✓</span> Dedicated support for orders & sizing
            </li>
          </ul>
          <Link
            to="/shop"
            className="inline-block mt-2 bg-[#8b1a2a] text-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-[#6b1420] transition-colors"
          >
            Explore the Shop
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {values.map((v) => (
          <div
            key={v.title}
            className="bg-white border border-brand-border/25 rounded-2xl p-5 space-y-3 hover:shadow-md transition-shadow"
          >
            <div className="w-10 h-10 rounded-xl bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center">
              {v.icon}
            </div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wide text-brand-charcoal">
              {v.title}
            </h3>
            <p className="text-xs text-brand-text-muted font-light leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
};
