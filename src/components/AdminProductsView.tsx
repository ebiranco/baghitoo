import React, { useMemo, useState } from 'react';
import { AlertCircle, Edit3, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { ASSETS } from '../data/seed';
import { useBaghito } from '../lib/store';
import { formatCategoryFa, formatNumberFa, formatToman } from '../lib/format';
import type { Product } from '../types/baghito';

const PRODUCT_CATEGORIES: Product['category'][] = [
  'fertilizer',
  'pesticide',
  'sapling',
  'flower',
  'soil',
  'pot',
  'tool',
  'seed',
  'irrigation',
];

export const AdminProductsView: React.FC = () => {
  const { state, createProduct, updateProduct, deleteProduct, updateProductPrice } = useBaghito();

  const [catFilter, setCatFilter] = useState<'all' | Product['category']>('all');
  const [search, setSearch] = useState('');
  const [draftEdits, setDraftEdits] = useState<Record<string, { price: string; stock: string }>>({});
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const filteredProducts = useMemo(
    () =>
      state.products.filter((p) => {
        const matchCat = catFilter === 'all' || p.category === catFilter;
        const q = search.trim();
        const matchQ =
          !q ||
          p.nameFa.includes(q) ||
          p.sku.toLowerCase().includes(q.toLowerCase()) ||
          (p.supplier || '').includes(q);
        return matchCat && matchQ;
      }),
    [state.products, catFilter, search],
  );

  const openCreateModal = () => {
    setImageError(null);
    setEditingProduct({
      sku: `PRD-${Date.now().toString().slice(-4)}`,
      nameFa: '',
      category: catFilter === 'all' ? 'fertilizer' : catFilter,
      unitFa: 'کیسه / عدد',
      priceToman: 450_000,
      stock: 20,
      descriptionFa: '',
      imageUrl: ASSETS.storeFertilizer,
      supplier: 'تأمین‌کننده تخصصی دزفول',
      active: true,
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.nameFa?.trim()) return;
    if (!editingProduct.imageUrl?.trim()) {
      setImageError('وارد کردن نشانی تصویر محصول (imageUrl) برای نمایش در فروشگاه الزامی است.');
      return;
    }
    setImageError(null);

    const payload: Omit<Product, 'id'> = {
      sku: editingProduct.sku?.trim() || `PRD-${Date.now().toString().slice(-4)}`,
      nameFa: editingProduct.nameFa.trim(),
      category: (editingProduct.category || 'fertilizer') as Product['category'],
      unitFa: editingProduct.unitFa?.trim() || 'عدد',
      priceToman: Number(editingProduct.priceToman || 0),
      stock: Number(editingProduct.stock || 0),
      descriptionFa: editingProduct.descriptionFa?.trim() || '',
      imageUrl: editingProduct.imageUrl.trim(),
      supplier: editingProduct.supplier?.trim() || 'فروشگاه باقیتو',
      active: editingProduct.active ?? true,
    };

    if (editingProduct.id) {
      updateProduct(editingProduct.id, payload);
    } else {
      createProduct(payload);
    }
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-[#081C15]">
            مدیریت فروشگاه و موجودی محصولات ({formatNumberFa(state.products.length)} محصول در ۹ دسته)
          </h2>
          <p className="mt-1 text-xs text-[#5F5B55]">
            ویرایش مستقیم قیمت و موجودی انبار، فعال‌سازی محصولات و مدیریت تصاویر کاتالوگ
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
        >
          <Plus className="h-4 w-4" />
          افزودن محصول جدید
        </button>
      </div>

      {/* Category Filter + Search */}
      <div className="space-y-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              catFilter === 'all' ? 'bg-[#1B4332] text-white' : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
            }`}
          >
            همه محصولات ({formatNumberFa(state.products.length)})
          </button>
          {PRODUCT_CATEGORIES.map((cat) => {
            const count = state.products.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  catFilter === cat ? 'bg-[#1B4332] text-white' : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
                }`}
              >
                {formatCategoryFa(cat)} ({formatNumberFa(count)})
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A847B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام محصول، کد SKU یا تأمین‌کننده..."
            className="w-full rounded-lg border border-[#E8E0D5] bg-[#FAF6F0]/50 py-2 pr-9 pl-3 text-sm outline-none focus:border-[#40916C]"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
        <table className="w-full min-w-[940px] text-sm">
          <thead>
            <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
              <th className="p-4">محصول و تصویر</th>
              <th className="p-4">دسته / تأمین‌کننده</th>
              <th className="p-4">قیمت (تومان)</th>
              <th className="p-4">موجودی انبار</th>
              <th className="p-4">وضعیت</th>
              <th className="p-4 text-left">اقدام</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE3]">
            {filteredProducts.map((prd) => {
              const draft = draftEdits[prd.id] || {
                price: String(prd.priceToman),
                stock: String(prd.stock),
              };
              const isLowStock = prd.stock <= 10;

              return (
                <tr key={prd.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prd.imageUrl}
                        alt={prd.nameFa}
                        referrerPolicy="no-referrer"
                        className="h-12 w-16 rounded-lg border border-[#E8E0D5] object-cover bg-[#FAF6F0] shrink-0"
                      />
                      <div>
                        <p className="font-bold text-[#081C15]">{prd.nameFa}</p>
                        <p className="text-[11px] text-[#5F5B55] tabular-nums" dir="ltr">
                          {prd.sku} · {prd.unitFa}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs">
                    <p className="font-semibold text-[#1B4332]">{formatCategoryFa(prd.category)}</p>
                    <p className="text-[#5F5B55]">{prd.supplier || 'تأمین‌کننده دزفول'}</p>
                  </td>
                  <td className="p-4">
                    <input
                      type="number"
                      dir="ltr"
                      value={draft.price}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [prd.id]: { ...draft, price: e.target.value },
                        }))
                      }
                      className="w-28 rounded-lg border border-[#E8E0D5] px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#8A847B] tabular-nums">{formatToman(prd.priceToman)}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        dir="ltr"
                        value={draft.stock}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [prd.id]: { ...draft, stock: e.target.value },
                          }))
                        }
                        className={`w-20 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums ${
                          isLowStock ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-[#E8E0D5]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateProductPrice(prd.id, Number(draft.price || prd.priceToman), Number(draft.stock || 0))
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2D6A4F]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        ثبت
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => updateProduct(prd.id, { active: !(prd.active ?? true) })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        (prd.active ?? true)
                          ? 'bg-[#E8F3ED] text-[#1B4332]'
                          : 'bg-[#FAF6F0] text-[#8A847B] border border-[#E8E0D5]'
                      }`}
                    >
                      {(prd.active ?? true) ? 'موجود و فعال' : 'غیرفعال'}
                    </button>
                  </td>
                  <td className="p-4 text-left">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setImageError(null);
                          setEditingProduct({ ...prd });
                        }}
                        className="rounded-lg border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] hover:text-[#1B4332]"
                        title="ویرایش"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(prd.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-[#C1121F] hover:bg-red-50"
                        title="حذف"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <h3 className="text-base font-bold text-[#081C15]">
                {editingProduct.id ? 'ویرایش محصول فروشگاه' : 'افزودن محصول جدید'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {imageError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#C1121F]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {imageError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نام محصول *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.nameFa || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameFa: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">دسته‌بندی</label>
                  <select
                    value={editingProduct.category || 'fertilizer'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as Product['category'],
                      })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {formatCategoryFa(cat)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">قیمت فروش (تومان) *</label>
                  <input
                    type="number"
                    required
                    dir="ltr"
                    value={editingProduct.priceToman ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, priceToman: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">موجودی انبار *</label>
                  <input
                    type="number"
                    required
                    dir="ltr"
                    value={editingProduct.stock ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">واحد بسته‌بندی</label>
                  <input
                    type="text"
                    value={editingProduct.unitFa || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unitFa: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">تأمین‌کننده</label>
                  <input
                    type="text"
                    value={editingProduct.supplier || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, supplier: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">
                  نشانی تصویر محصول (اجباری) *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    placeholder="https://... یا /src/assets/images/..."
                    className="flex-1 rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-xs"
                  />
                  {editingProduct.imageUrl && (
                    <img
                      src={editingProduct.imageUrl}
                      alt="پیش‌نمایش"
                      referrerPolicy="no-referrer"
                      className="h-12 w-16 rounded-lg border border-[#E8E0D5] object-cover shrink-0"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">توضیحات فنی</label>
                <textarea
                  rows={2}
                  value={editingProduct.descriptionFa || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, descriptionFa: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  ذخیره محصول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
