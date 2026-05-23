import React, { useState, useRef } from 'react';
import { Plus, Trash2, Edit2, Loader2, FileText, Upload, ExternalLink } from 'lucide-react';
import { useAdminBlogs, useBlogMutations } from '../../hooks/useBlogs';
import { uploadImage } from '../../lib/api';
import type { BlogPost } from '../../lib/blogTypes';

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '',
  tag: 'Editorial',
  readMinutes: 5,
  isPublished: false,
};

export const AdminBlogs: React.FC = () => {
  const { data: posts, isLoading } = useAdminBlogs();
  const { create, update, remove } = useBlogMutations();
  const fileRef = useRef<HTMLInputElement>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setIsFormOpen(false);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditing(null);
    setIsFormOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditing(post);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content || '',
      coverImage: post.coverImage || '',
      tag: post.tag || 'Editorial',
      readMinutes: post.readMinutes,
      isPublished: post.isPublished ?? false,
    });
    setIsFormOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setForm((f) => ({ ...f, coverImage: url }));
    } catch {
      alert('Cover image upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) return;

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      coverImage: form.coverImage.trim() || undefined,
      tag: form.tag.trim() || 'Editorial',
      readMinutes: form.readMinutes,
      isPublished: form.isPublished,
    };

    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, payload });
      } else {
        await create.mutateAsync(payload);
      }
      resetForm();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save blog';
      alert(msg);
    }
  };

  const pending = create.isPending || update.isPending;

  return (
    <div className="space-y-6 sm:space-y-8 text-left font-display">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 uppercase tracking-tight">
            Blog Posts
          </h1>
          <p className="text-xs text-neutral-500 mt-1">Create and publish stories for the Style Journal.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#8b1a2a] text-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420]"
        >
          <Plus size={16} /> New Post
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto"
          data-lenis-prevent
        >
          <h2 className="font-display text-lg font-extrabold uppercase text-neutral-900">
            {editing ? 'Edit Post' : 'New Post'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Slug (optional)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm font-mono"
                placeholder="auto-from-title"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Tag</label>
              <input
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Excerpt *</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm resize-y"
                required
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-neutral-400">
                Content * (use ## for headings, blank line between paragraphs)
              </label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={12}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm font-mono resize-y min-h-[200px]"
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Cover image</label>
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-neutral-200 rounded-lg text-xs font-bold uppercase"
                >
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  Upload
                </button>
                <input
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  className="flex-1 min-w-[200px] px-3 py-2 border border-neutral-200 rounded-lg text-sm"
                  placeholder="Or paste image URL"
                />
              </div>
              {form.coverImage && (
                <img src={form.coverImage} alt="" className="mt-2 h-32 w-auto rounded-lg object-cover border" />
              )}
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-neutral-400">Read time (min)</label>
              <input
                type="number"
                min={1}
                value={form.readMinutes}
                onChange={(e) => setForm({ ...form, readMinutes: Number(e.target.value) || 5 })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer pt-6">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="rounded border-neutral-300 text-[#8b1a2a]"
              />
              <span className="text-xs font-bold uppercase text-neutral-700">Publish on storefront</span>
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase disabled:opacity-60"
            >
              {pending ? 'Saving…' : editing ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2.5 border border-neutral-200 rounded-lg text-xs font-bold uppercase"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={28} />
        </div>
      ) : !posts?.length ? (
        <div className="text-center py-16 border border-dashed border-neutral-300 rounded-2xl bg-white">
          <FileText className="mx-auto mb-3 text-neutral-300" size={40} />
          <p className="text-sm text-neutral-500">No blog posts yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-4 py-3 text-[10px] font-bold uppercase text-neutral-400">Title</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase text-neutral-400">Status</th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase text-neutral-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {posts.map((post: BlogPost) => (
                <tr key={post.id} className="hover:bg-neutral-50/60">
                  <td className="px-4 py-3">
                    <p className="text-sm font-bold text-neutral-900">{post.title}</p>
                    <p className="text-[10px] text-neutral-400 font-mono">{post.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        post.isPublished
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {post.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {post.isPublished && (
                        <a
                          href={`/blogs/${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 text-neutral-500 hover:text-[#8b1a2a]"
                          title="View"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="p-2 text-neutral-500 hover:text-[#8b1a2a]"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete this post?')) remove.mutate(post.id);
                        }}
                        className="p-2 text-neutral-500 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
