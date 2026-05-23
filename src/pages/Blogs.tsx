import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { PageHeader } from '../components/PageHeader';
import { usePublishedBlogs } from '../hooks/useBlogs';
import type { BlogPost } from '../lib/blogTypes';

function formatBlogDate(post: BlogPost) {
  const d = post.publishedAt || post.createdAt;
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const Blogs: React.FC = () => {
  const { data: posts, isLoading, isError } = usePublishedBlogs();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Editorial"
        title="Style Journal"
        subtitle="Trends, styling tips, and stories from Superior Trends — Al Alisha Collection."
      />

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={32} />
        </div>
      ) : isError ? (
        <p className="text-center text-red-600 py-12">Could not load blog posts.</p>
      ) : !posts?.length ? (
        <div className="text-center py-16 border border-dashed border-brand-border/40 rounded-2xl bg-white">
          <p className="text-sm text-brand-text-muted">New stories coming soon. Check back shortly.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {posts.map((post: BlogPost) => (
            <Link
              key={post.id}
              to={`/blogs/${post.slug}`}
              className="group bg-white border border-brand-border/25 rounded-2xl overflow-hidden hover:border-[#8b1a2a]/30 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#8b1a2a]/15 via-brand-cream to-[#d4af37]/15">
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : null}
              </div>
              <div className="p-5 flex flex-col flex-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#d4af37]">
                  {post.tag || 'Editorial'}
                </span>
                <h2 className="font-display text-lg font-extrabold text-brand-charcoal mt-2 group-hover:text-[#8b1a2a] transition-colors line-clamp-2">
                  {post.title}
                </h2>
                <p className="text-sm text-brand-text-muted mt-2 line-clamp-2 leading-relaxed flex-1">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-brand-border/20">
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-neutral-400 font-medium">
                    <Calendar size={12} />
                    {formatBlogDate(post)} · {post.readMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#8b1a2a]">
                    Read <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
};
