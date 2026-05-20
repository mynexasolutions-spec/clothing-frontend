import React, { useState } from 'react';
import { useCategories } from '../../hooks/useProducts';
import { createCategory, updateCategory, deleteCategory, uploadImage } from '../../lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit2, Loader2, FolderTree, Image as ImageIcon } from 'lucide-react';
import { getRootCategories } from '../../lib/categoryHelpers';

export const AdminCategories: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: flatCategories, isLoading } = useCategories({ flat: true });
  const rootCategories = getRootCategories(flatCategories);

  const sortedForTable = [...(flatCategories ?? [])].sort((a, b) => {
    const aRoot = a.parentId ? 1 : 0;
    const bRoot = b.parentId ? 1 : 0;
    if (aRoot !== bRoot) return aRoot - bRoot;
    if (a.parentId && b.parentId && a.parentId !== b.parentId) {
      return a.parentId.localeCompare(b.parentId);
    }
    return a.name.localeCompare(b.name);
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [parentId, setParentId] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const data = await uploadImage(file);
      setImage(data.url);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setImage('');
    setParentId('');
    setEditingCategory(null);
    setIsFormOpen(false);
  };

  // Add Mutation
  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      resetForm();
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to create category');
    },
  });

  // Edit Mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      resetForm();
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to update category');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to delete category');
    },
  });

  const handleEditClick = (cat: any) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setParentId(cat.parentId || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name,
      description: description || undefined,
      image: image || undefined,
      parentId: parentId || undefined,
    };

    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 text-left">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-light text-neutral-900">Manage Categories</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Create <strong>main groups</strong> (Women, Men) then <strong>subcategories</strong> (Jeans, Tops, Dresses) under each parent.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420] transition-colors"
        >
          <Plus size={16} />
          Create Category
        </button>
      </div>

      {/* Form Overlay Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-100 my-4 sm:my-0">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-neutral-900">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button onClick={resetForm} className="text-neutral-400 hover:text-neutral-600 font-bold">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jeans, Tops, Dresses"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Belongs under (parent)
                </label>
                <select
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] bg-white"
                >
                  <option value="">— Main category (Women / Men / Accessories) —</option>
                  {rootCategories
                    .filter((cat) => !editingCategory || cat.id !== editingCategory.id)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <p className="text-[10px] text-neutral-400">
                  For Jeans or Tops, choose parent <strong>Women</strong> or <strong>Men</strong>. Leave empty only for top-level groups.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Category Image</label>
                <div className="flex items-start gap-4">
                  {image ? (
                    <div className="relative size-24 rounded-lg overflow-hidden border border-neutral-200">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImage('')}
                        className="absolute top-1 right-1 bg-white/80 rounded-full p-1 text-red-500 hover:bg-white"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="size-24 rounded-lg border-2 border-dashed border-neutral-300 flex items-center justify-center bg-neutral-50">
                      <ImageIcon className="text-neutral-300" size={24} />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <label className="flex items-center justify-center px-4 py-2 border border-neutral-200 rounded-lg shadow-sm text-sm font-medium text-neutral-700 bg-white hover:bg-neutral-50 cursor-pointer">
                      {isUploading ? (
                        <>
                          <Loader2 className="animate-spin mr-2" size={16} />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2" size={16} />
                          Upload Image
                        </>
                      )}
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                      />
                    </label>
                    <p className="text-xs text-neutral-500">
                      PNG, JPG, GIF up to 10MB.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Description</label>
                <textarea
                  placeholder="Brief summary of collection..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-500 hover:bg-neutral-50 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420] transition-colors flex items-center gap-2"
                >
                  {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="animate-spin" size={14} />}
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid or Table list */}
      {isLoading ? (
        <div className="py-20 flex items-center justify-center text-neutral-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading categories...
        </div>
      ) : !flatCategories || flatCategories.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-neutral-300 bg-white rounded-2xl">
          <FolderTree className="mx-auto text-neutral-300 mb-3" size={32} />
          <p className="text-sm font-medium text-neutral-600">No categories found</p>
          <p className="text-xs text-neutral-400 mt-1">Create one above to begin structuring products.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 shadow-sm rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[520px] text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Category Name</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Parent</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Slug ID</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Description</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {sortedForTable.map((cat: any) => {
                const parentCat = cat.parentId ? flatCategories.find((c: any) => c.id === cat.parentId) : null;
                const isSub = Boolean(cat.parentId);
                return (
                  <tr key={cat.id} className="hover:bg-neutral-50/55 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="size-10 rounded-lg object-cover border border-neutral-200" />
                      ) : (
                        <div className="size-10 bg-neutral-100 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-400">
                          <FolderTree size={16} />
                        </div>
                      )}
                      <span className={`text-xs font-bold text-neutral-800 ${isSub ? 'pl-4' : ''}`}>
                        {isSub && <span className="text-neutral-300 mr-2">└</span>}
                        {cat.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {parentCat ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#8b1a2a]/10 text-[#8b1a2a]">
                          {parentCat.name}
                        </span>
                      ) : (
                        <span className="text-xs text-neutral-400 font-medium">Root</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-neutral-500">{cat.slug}</td>
                    <td className="px-6 py-4 text-xs text-neutral-500 max-w-xs truncate">{cat.description || '—'}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleEditClick(cat)}
                        className="p-2 text-neutral-400 hover:text-neutral-800 transition-colors inline-block"
                        title="Edit Category"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
                            deleteMutation.mutate(cat.id);
                          }
                        }}
                        className="p-2 text-neutral-400 hover:text-red-600 transition-colors inline-block"
                        title="Delete Category"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
