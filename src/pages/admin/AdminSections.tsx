import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit2, Loader2, GripVertical } from 'lucide-react';
import { useAdminSections, useProducts } from '../../hooks/useProducts';
import { createSection, updateSection, deleteSection, uploadImage } from '../../lib/api';

export const SECTION_LAYOUT_TYPES = [
  { value: 'COLLECTIONS', label: '1 — Collections scroll (small cards, Our Collections style)' },
  { value: 'CAROUSEL', label: '2 — Product carousel (horizontal, Accessories style)' },
  { value: 'SPLIT', label: '3 — Two split boxes (left + right promo banners)' },
  { value: 'DEPARTMENTS', label: '4 — Department cards (large tiles, Shop by Department)' },
] as const;

export const AdminSections: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: sections, isLoading: isLoadingSections } = useAdminSections();
  const { data: allProducts, isLoading: isLoadingProducts } = useProducts({ admin: true });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<any | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [type, setType] = useState('CAROUSEL');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [buttonText, setButtonText] = useState('Shop Now');
  const [linkUrl, setLinkUrl] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#8b1a2a');
  const [splitAlign, setSplitAlign] = useState('IMAGE_LEFT');
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);

  const [titleRight, setTitleRight] = useState('');
  const [subtitleRight, setSubtitleRight] = useState('');
  const [descriptionRight, setDescriptionRight] = useState('');
  const [bannerImageRight, setBannerImageRight] = useState('');
  const [buttonTextRight, setButtonTextRight] = useState('Shop Now');
  const [linkUrlRight, setLinkUrlRight] = useState('');
  const [backgroundColorRight, setBackgroundColorRight] = useState('#9c8485');
  const [isUploadingBannerRight, setIsUploadingBannerRight] = useState(false);

  const resetForm = () => {
    setTitle('');
    setType('CAROUSEL');
    setIsActive(true);
    setSortOrder(0);
    setSelectedProductIds([]);
    setSubtitle('');
    setDescription('');
    setBannerImage('');
    setButtonText('Shop Now');
    setLinkUrl('');
    setBackgroundColor('#8b1a2a');
    setSplitAlign('IMAGE_LEFT');
    setTitleRight('');
    setSubtitleRight('');
    setDescriptionRight('');
    setBannerImageRight('');
    setButtonTextRight('Shop Now');
    setLinkUrlRight('');
    setBackgroundColorRight('#9c8485');
    setEditingSection(null);
    setIsFormOpen(false);
  };

  const handleEdit = (section: any) => {
    setEditingSection(section);
    setTitle(section.title);
    setType(section.type === 'GRID' ? 'CAROUSEL' : section.type);
    setIsActive(section.isActive);
    setSortOrder(section.sortOrder);
    setSubtitle(section.subtitle || '');
    setDescription(section.description || '');
    setBannerImage(section.bannerImage || '');
    setButtonText(section.buttonText || 'Shop Now');
    setLinkUrl(section.linkUrl || '');
    setBackgroundColor(section.backgroundColor || '#8b1a2a');
    setSplitAlign(section.splitAlign || 'IMAGE_LEFT');
    setTitleRight(section.titleRight || '');
    setSubtitleRight(section.subtitleRight || '');
    setDescriptionRight(section.descriptionRight || '');
    setBannerImageRight(section.bannerImageRight || '');
    setButtonTextRight(section.buttonTextRight || 'Shop Now');
    setLinkUrlRight(section.linkUrlRight || '');
    setBackgroundColorRight(section.backgroundColorRight || '#9c8485');
    const ordered =
      section.orderedProductIds?.length > 0
        ? section.orderedProductIds
        : section.products?.map((p: any) => p.id) || [];
    setSelectedProductIds(ordered);
    setIsFormOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: createSection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      queryClient.invalidateQueries({ queryKey: ['sections', 'admin'] });
      resetForm();
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to create section');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { id: string; payload: any }) => updateSection(data.id, data.payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      queryClient.invalidateQueries({ queryKey: ['sections', 'admin'] });
      resetForm();
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to update section');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      queryClient.invalidateQueries({ queryKey: ['sections', 'admin'] });
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to delete section');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      type,
      isActive,
      sortOrder: Number(sortOrder),
      productIds: selectedProductIds,
      subtitle: subtitle.trim() || undefined,
      description: description.trim() || undefined,
      bannerImage: bannerImage.trim() || undefined,
      buttonText: buttonText.trim() || 'Shop Now',
      linkUrl: linkUrl.trim() || undefined,
      backgroundColor: backgroundColor || '#8b1a2a',
      splitAlign,
      titleRight: titleRight.trim() || undefined,
      subtitleRight: subtitleRight.trim() || undefined,
      descriptionRight: descriptionRight.trim() || undefined,
      bannerImageRight: bannerImageRight.trim() || undefined,
      buttonTextRight: buttonTextRight.trim() || 'Shop Now',
      linkUrlRight: linkUrlRight.trim() || undefined,
      backgroundColorRight: backgroundColorRight || '#9c8485',
    };

    if (editingSection) {
      updateMutation.mutate({ id: editingSection.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleProductSelection = (productId: string) => {
    if (selectedProductIds.includes(productId)) {
      setSelectedProductIds((prev) => prev.filter((id) => id !== productId));
    } else {
      setSelectedProductIds((prev) => {
        const next = [...prev, productId];
        if (type === 'SPLIT' && next.length > 2) {
          alert('Split layout: max 2 products (left + right box)');
          return prev;
        }
        return next;
      });
    }
  };

  /** Reorder selected products (controls carousel left-to-right order) */
  const moveProduct = (productId: string, direction: 'up' | 'down') => {
    setSelectedProductIds((prev) => {
      const idx = prev.indexOf(productId);
      if (idx < 0) return prev;
      const next = [...prev];
      const swap = direction === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  if (isLoadingSections || isLoadingProducts) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-[#8b1a2a]" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">Homepage Sections</h2>
          <p className="text-neutral-500 text-sm mt-1">Manage dynamic sections for the storefront homepage.</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#7a1725] transition-colors shadow-sm"
        >
          <Plus size={18} /> Add Section
        </button>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider w-16">Sort</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Products</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {sections?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-neutral-400">
                    No sections found. Add one to display on the homepage.
                  </td>
                </tr>
              ) : (
                sections?.map((section) => (
                  <tr key={section.id} className="hover:bg-neutral-50 transition-colors group">
                    <td className="px-6 py-4 text-neutral-400">
                      <div className="flex items-center gap-2">
                        <GripVertical size={14} className="cursor-grab opacity-50 hover:opacity-100" />
                        <span className="text-xs font-bold">{section.sortOrder}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-neutral-800">{section.title}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-neutral-500">Slug: {section.slug}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-wider">
                          {section.type || 'CAROUSEL'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-neutral-100 text-neutral-600 px-2 py-1 rounded text-xs font-medium">
                        {section.products?.length || 0} items
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-full ${section.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>
                        {section.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleEdit(section)}
                        className="text-neutral-400 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this section?')) {
                            deleteMutation.mutate(section.id);
                          }
                        }}
                        className="text-neutral-400 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-white z-10">
              <h3 className="text-xl font-bold text-neutral-800">
                {editingSection ? 'Edit Section' : 'Add New Section'}
              </h3>
              <button
                onClick={resetForm}
                className="text-neutral-400 hover:text-neutral-700 bg-neutral-100 hover:bg-neutral-200 size-8 rounded-full flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
              <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Section Title {type === 'SPLIT' ? '(left box headline)' : ''}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    placeholder={type === 'SPLIT' ? 'Bridal Lehenga & Designer Sarees' : 'e.g. Accessories'}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Layout Type (4 alignments)</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] bg-white cursor-pointer"
                  >
                    {SECTION_LAYOUT_TYPES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                  />
                  <p className="text-[10px] text-neutral-400 leading-relaxed">
                    Homepage order after Hero: 0 = first, 1 = second, etc.
                  </p>
                </div>
              </div>

              {type === 'SPLIT' && (
                <div className="space-y-4 p-4 bg-amber-50/50 rounded-xl border border-amber-100">
                  <p className="text-xs text-amber-900 font-medium">
                    Two boxes side by side (left = image | text, right = text | image). Upload images below — no URL needed.
                  </p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* LEFT BOX */}
                    <div className="space-y-3 p-4 bg-white rounded-xl border border-neutral-200">
                      <h4 className="text-xs font-bold uppercase text-[#8b1a2a]">Left box (Ethnic style)</h4>
                      <input type="text" placeholder="Subtitle e.g. Ethnic Collection" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <input type="text" placeholder="Button e.g. Shop Ethnic" value={buttonText} onChange={(e) => setButtonText(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <div>
                        <label className="text-[10px] font-bold uppercase text-neutral-400">Link URL (where click goes)</label>
                        <input type="text" placeholder="/shop?category=women" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg mt-1" />
                        <p className="text-[9px] text-neutral-400 mt-1">Page opened when customer clicks this box — shop page or category.</p>
                      </div>
                      <input type="text" placeholder="Panel color #8b1a2a" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <div>
                        <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-2">Banner photo (upload)</label>
                        {bannerImage && <img src={bannerImage} alt="" className="w-full h-28 object-cover rounded-lg mb-2 border" />}
                        <label className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-[#8b1a2a] bg-neutral-50">
                          {isUploadingBanner ? <Loader2 className="animate-spin" size={18} /> : null}
                          <span className="text-xs font-bold">{isUploadingBanner ? 'Uploading…' : bannerImage ? 'Change image' : 'Upload left banner image'}</span>
                          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setIsUploadingBanner(true);
                            try {
                              const data = await uploadImage(file);
                              setBannerImage(data.url);
                            } catch (err: any) {
                              alert(err.response?.data?.message || 'Upload failed — log in as admin first');
                            } finally {
                              setIsUploadingBanner(false);
                              e.target.value = '';
                            }
                          }} />
                        </label>
                      </div>
                    </div>
                    {/* RIGHT BOX */}
                    <div className="space-y-3 p-4 bg-white rounded-xl border border-neutral-200">
                      <h4 className="text-xs font-bold uppercase text-[#9c8485]">Right box (Western style)</h4>
                      <input type="text" placeholder="Gold line e.g. Western Trend" value={subtitleRight} onChange={(e) => setSubtitleRight(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <input type="text" placeholder="Headline e.g. Cord Sets & Dresses" value={titleRight} onChange={(e) => setTitleRight(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg font-medium" />
                      <textarea placeholder="Description" value={descriptionRight} onChange={(e) => setDescriptionRight(e.target.value)} rows={2} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <input type="text" placeholder="Button e.g. Shop Western" value={buttonTextRight} onChange={(e) => setButtonTextRight(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <div>
                        <label className="text-[10px] font-bold uppercase text-neutral-400">Link URL (where click goes)</label>
                        <input type="text" placeholder="/shop?category=women" value={linkUrlRight} onChange={(e) => setLinkUrlRight(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg mt-1" />
                      </div>
                      <input type="text" placeholder="Panel color #9c8485" value={backgroundColorRight} onChange={(e) => setBackgroundColorRight(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
                      <div>
                        <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-2">Banner photo (upload)</label>
                        {bannerImageRight && <img src={bannerImageRight} alt="" className="w-full h-28 object-cover rounded-lg mb-2 border" />}
                        <label className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-[#8b1a2a] bg-neutral-50">
                          {isUploadingBannerRight ? <Loader2 className="animate-spin" size={18} /> : null}
                          <span className="text-xs font-bold">{isUploadingBannerRight ? 'Uploading…' : bannerImageRight ? 'Change image' : 'Upload right banner image'}</span>
                          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setIsUploadingBannerRight(true);
                            try {
                              const data = await uploadImage(file);
                              setBannerImageRight(data.url);
                            } catch (err: any) {
                              alert(err.response?.data?.message || 'Upload failed — log in as admin first');
                            } finally {
                              setIsUploadingBannerRight(false);
                              e.target.value = '';
                            }
                          }} />
                        </label>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-neutral-500">Optional: select up to 2 products below to use product photos if you skip banner upload.</p>
                </div>
              )}
              
              <div className="space-y-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-[#8b1a2a] border-neutral-300 rounded focus:ring-[#8b1a2a]"
                  />
                  <span className="text-sm font-medium text-neutral-700">Section is Active (Visible on Homepage)</span>
                </label>
              </div>

              <div className="border-t border-neutral-100 pt-6">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1 block">
                  {type === 'SPLIT' ? 'Optional products (max 2 for banner photos)' : `Select Products (${selectedProductIds.length} Selected)`}
                  {type === 'DEPARTMENTS' && ' — pick 3 for best layout'}
                  {type === 'SPLIT' && ' — or use uploads above'}
                </label>
                <p className="text-[10px] text-neutral-400 mb-3">
                  Order below = left-to-right in carousel. Use arrows to reorder after selecting.
                </p>
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 max-h-[300px] overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                    {allProducts?.map((product: any) => {
                      const isSelected = selectedProductIds.includes(product.id);
                      return (
                        <div
                          key={product.id}
                          onClick={() => handleProductSelection(product.id)}
                          className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-white border-neutral-200 hover:border-blue-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-neutral-800 truncate">{product.name}</p>
                            <p className="text-xs text-neutral-500 truncate capitalize">{product.category}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {selectedProductIds.length > 0 && (
                    <div className="border-t border-neutral-200 pt-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                        Carousel order (first → last)
                      </p>
                      {selectedProductIds.map((pid, index) => {
                        const product = allProducts?.find((p: any) => p.id === pid);
                        if (!product) return null;
                        return (
                          <div
                            key={pid}
                            className="flex items-center justify-between gap-2 bg-white border border-neutral-200 rounded-lg px-3 py-2"
                          >
                            <span className="text-xs text-neutral-500 w-5">{index + 1}.</span>
                            <span className="text-sm font-medium text-neutral-800 flex-1 truncate">{product.name}</span>
                            <div className="flex gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveProduct(pid, 'up')}
                                disabled={index === 0}
                                className="text-[10px] px-2 py-1 border border-neutral-200 rounded disabled:opacity-30 hover:bg-neutral-50"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                onClick={() => moveProduct(pid, 'down')}
                                disabled={index === selectedProductIds.length - 1}
                                className="text-[10px] px-2 py-1 border border-neutral-200 rounded disabled:opacity-30 hover:bg-neutral-50"
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-neutral-100 bg-neutral-50/50">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 text-sm font-bold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-6 py-2.5 text-sm font-bold text-white bg-[#8b1a2a] hover:bg-[#7a1725] rounded-lg transition-colors flex items-center gap-2 disabled:opacity-70"
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="animate-spin" size={16} />
                )}
                {editingSection ? 'Save Changes' : 'Create Section'}
              </button>
            </div>
          </form>
        </div>
      </div>
      )}
    </div>
  );
};
