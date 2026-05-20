import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { PageHeader } from '../components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const BLOG_POSTS = [
  {
    id: '1',
    slug: 'summer-ethnic-collection',
    title: 'Summer Ethnic Collection 2026',
    excerpt: 'Light cotton kurtas, palazzo sets, and breathable fabrics for the season ahead.',
    date: 'May 12, 2026',
    tag: 'Collection',
    readMin: 4,
  },
  {
    id: '2',
    slug: 'how-to-style-sarees',
    title: 'How to Style Silk Sarees for Festivals',
    excerpt: 'Tips on draping, blouse pairing, and jewellery to complete your festive look.',
    date: 'May 5, 2026',
    tag: 'Style Guide',
    readMin: 6,
  },
  {
    id: '3',
    slug: 'sustainable-fashion',
    title: 'Sustainable Fashion at Superior Trends',
    excerpt: 'Our approach to ethical sourcing and quality pieces that last beyond one season.',
    date: 'Apr 28, 2026',
    tag: 'Behind the Brand',
    readMin: 5,
  },
  {
    id: '4',
    slug: 'mens-festive-kurta',
    title: "Men's Festive Kurta Guide",
    excerpt: 'From jacquard kurta sets to classic cotton — find the right fit for every celebration.',
    date: 'Apr 15, 2026',
    tag: 'Men',
    readMin: 4,
  },
];

export const Blogs: React.FC = () => {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Editorial"
        title="Style Journal"
        subtitle="Trends, styling tips, and stories from Superior Trends — Al Alisha Collection."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {BLOG_POSTS.map((post) => (
          <Card key={post.id} className="overflow-hidden group">
            <div className="aspect-[16/10] bg-gradient-to-br from-[#8b1a2a]/20 via-brand-cream to-[#d4af37]/20" />
            <CardHeader className="pb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#d4af37]">{post.tag}</span>
              <CardTitle className="text-lg normal-case tracking-normal group-hover:text-[#8b1a2a] transition-colors">
                {post.title}
              </CardTitle>
              <CardDescription className="line-clamp-2 leading-relaxed">{post.excerpt}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] text-neutral-400 font-medium">
                <Calendar size={12} />
                {post.date} · {post.readMin} min read
              </span>
              <Link
                to={`/blogs/${post.slug}`}
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#8b1a2a] hover:underline"
              >
                Read <ArrowRight size={12} />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageShell>
  );
};
