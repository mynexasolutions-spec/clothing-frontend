import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Loader2, Share2 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useBlogPost } from '../hooks/useBlogs';

function renderContent(content: string) {
  const blocks = content.split(/\n\n+/).filter(Boolean);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (trimmed.startsWith('## ')) {
      return (
        <h2
          key={i}
          className="font-display text-lg sm:text-xl font-extrabold uppercase text-brand-charcoal mt-8 mb-3 first:mt-0"
        >
          {trimmed.replace(/^##\s+/, '')}
        </h2>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={i} className="font-display text-base font-bold uppercase text-[#8b1a2a] mt-6 mb-2">
          {trimmed.replace(/^###\s+/, '')}
        </h3>
      );
    }
    return (
      <p key={i} className="text-sm sm:text-base text-brand-text-muted leading-relaxed mb-4 last:mb-0">
        {trimmed}
      </p>
    );
  });
}

export const BlogDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, isError } = useBlogPost(slug);

  if (isLoading) {
    return (
      <PageShell>
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={36} />
        </div>
      </PageShell>
    );
  }

  if (isError || !post) {
    return (
      <PageShell>
        <div className="text-center py-20 space-y-4">
          <p className="text-brand-text-muted">This story could not be found.</p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 text-[#8b1a2a] text-xs font-bold uppercase tracking-widest"
          >
            <ArrowLeft size={14} /> Back to Journal
          </Link>
        </div>
      </PageShell>
    );
  }

  const dateStr = new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: post.title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="bg-brand-cream min-h-screen w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-[#8b1a2a] text-[10px] font-bold uppercase tracking-widest hover:underline mb-6 lg:mb-8"
        >
          <ArrowLeft size={14} /> Style Journal
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          {/* Left — cover image */}
          <aside className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24">
            <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[min(70vh,720px)] rounded-2xl overflow-hidden border border-brand-border/30 bg-neutral-200 shadow-lg">
              {post.coverImage ? (
                <img
                  src={post.coverImage}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#8b1a2a] via-[#6b1420] to-[#2a0a10] flex items-center justify-center p-8">
                  <span className="font-display text-white/90 text-2xl font-extrabold uppercase text-center tracking-tight">
                    Superior Trends
                  </span>
                </div>
              )}
            </div>
          </aside>

          {/* Right — title + article */}
          <div className="lg:col-span-7 xl:col-span-7 min-w-0">
            <header className="mb-6 sm:mb-8 text-left">
              <span className="inline-block text-[10px] font-black uppercase tracking-[0.25em] text-[#d4af37] mb-3">
                {post.tag || 'Editorial'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl xl:text-4xl font-extrabold uppercase text-brand-charcoal leading-tight tracking-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-brand-text-muted font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#8b1a2a] shrink-0" />
                  {dateStr}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="text-[#8b1a2a] shrink-0" />
                  {post.readMinutes} min read
                </span>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 text-[#8b1a2a] font-bold uppercase tracking-wider hover:underline"
                >
                  <Share2 size={14} /> Share
                </button>
              </div>
            </header>

            <article className="bg-white border border-brand-border/25 rounded-2xl shadow-sm p-5 sm:p-7 md:p-8">
              <p className="text-base sm:text-lg text-brand-charcoal font-display font-semibold leading-relaxed border-l-4 border-[#8b1a2a] pl-4 mb-6 sm:mb-8">
                {post.excerpt}
              </p>

              <div>{post.content ? renderContent(post.content) : null}</div>

              <div className="mt-8 sm:mt-10 pt-6 border-t border-brand-border/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-[10px] text-brand-text-muted uppercase tracking-wider">
                  Superior Trends · Al Alisha Collection
                </p>
                <Link
                  to="/shop"
                  className="inline-block text-center bg-[#8b1a2a] text-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-[#6b1420] transition-colors shrink-0"
                >
                  Shop the Collection
                </Link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
};
