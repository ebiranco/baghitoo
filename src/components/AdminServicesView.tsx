import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Save, Search, Trash2, Wrench, X } from 'lucide-react';
import { GARDENER_SPECIALTY_OPTIONS } from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  formatNumberFa,
  formatToman,
  SERVICE_CATEGORY_LABELS,
  toPersianDigits,
} from '../lib/format';
import type { ServiceCategoryCode, ServiceItem } from '../types/baghito';

export const AdminServicesView: React.FC = () => {
  const { state, createService, updateService, deleteService } = useBaghito();

  const [selectedCat, setSelectedCat] = useState<'all' | ServiceCategoryCode>('all');
  const [search, setSearch] = useState('');
  const [inlinePrices, setInlinePrices] = useState<Record<string, string>>({});
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);

  const categories = Object.keys(SERVICE_CATEGORY_LABELS) as ServiceCategoryCode[];

  const filteredServices = useMemo(
    () =>
      state.services.filter((s) => {
        const matchCat = selectedCat === 'all' || s.category === selectedCat;
        const q = search.trim();
        const matchQ =
          !q || s.nameFa.includes(q) || s.descriptionFa.includes(q) || s.code.toLowerCase().includes(q.toLowerCase());
        return matchCat && matchQ;
      }),
    [state.services, selectedCat, search],
  );

  const openCreateModal = () => {
    setEditingService({
      code: `custom_${Date.now().toString().slice(-4)}`,
      category: selectedCat === 'all' ? 'routine' : selectedCat,
      nameFa: '',
      unitFa: 'هر بازدید',
      unitCode: 'per_visit',
      basePriceToman: 750_000,
      durationMinutes: 90,
      requiredSkills: ['چمن‌زنی'],
      active: true,
      descriptionFa: '',
    });
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService || !editingService.nameFa?.trim()) return;

    const payload: Omit<ServiceItem, 'id'> = {
      code: editingService.code?.trim() || `srv_${Date.now().toString().slice(-4)}`,
      category: (editingService.category || 'routine') as ServiceCategoryCode,
      nameFa: editingService.nameFa.trim(),
      unitFa: editingService.unitFa?.trim() || 'هر بازدید',
      unitCode: editingService.unitCode || 'per_visit',
      basePriceToman:
        editingService.basePriceToman === null || editingService.basePriceToman === undefined
          ? null
          : Number(editingService.basePriceToman),
      durationMinutes: Number(editingService.durationMinutes || 60),
      requiredSkills: editingService.requiredSkills || [],
      active: editingService.active ?? true,
      descriptionFa: editingService.descriptionFa?.trim() || '',
    };

    if (editingService.id) {
      updateService(editingService.id, payload);
    } else {
      createService(payload);
    }
    setEditingService(null);
  };

  const toggleSkill = (skill: string) => {
    if (!editingService) return;
    const cur = editingService.requiredSkills || [];
    const next = cur.includes(skill) ? cur.filter((x) => x !== skill) : [...cur, skill];
    setEditingService({ ...editingService, requiredSkills: next });
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-[#081C15]">
            مدیریت دسته‌بندی‌ها و تعرفه خدمات موردی ({formatNumberFa(state.services.length)} خدمت)
          </h2>
          <p className="mt-1 text-xs text-[#5F5B55]">
            ویرایش لحظه‌ای قیمت پایه (تومان)، وضعیت فعال/غیرفعال، مدت زمان اجرا و مهارت‌های موردنیاز در ۹ دسته خدمات باقیتو
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
        >
          <Plus className="h-4 w-4" />
          افزودن خدمت جدید
        </button>
      </div>

      {/* Category Filter Pills + Search */}
      <div className="space-y-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              selectedCat === 'all' ? 'bg-[#1B4332] text-white' : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
            }`}
          >
            همه دسته‌ها ({formatNumberFa(state.services.length)})
          </button>
          {categories.map((cat) => {
            const count = state.services.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  selectedCat === cat ? 'bg-[#1B4332] text-white' : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
                }`}
              >
                {SERVICE_CATEGORY_LABELS[cat]} ({formatNumberFa(count)})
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
            placeholder="جستجوی نام خدمت یا کد..."
            className="w-full rounded-lg border border-[#E8E0D5] bg-[#FAF6F0]/50 py-2 pr-9 pl-3 text-sm outline-none focus:border-[#40916C]"
          />
        </div>
      </div>

      {/* Services Table with Inline Price Edit + Active Toggle */}
      <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
              <th className="p-4">نام خدمت</th>
              <th className="p-4">دسته‌بندی</th>
              <th className="p-4">واحد / زمان</th>
              <th className="p-4">قیمت پایه ویرایش سریع (تومان)</th>
              <th className="p-4">وضعیت</th>
              <th className="p-4 text-left">مدیریت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE3]">
            {filteredServices.map((srv) => {
              const draftVal =
                inlinePrices[srv.id] !== undefined
                  ? inlinePrices[srv.id]
                  : srv.basePriceToman === null
                    ? ''
                    : String(srv.basePriceToman);

              return (
                <tr key={srv.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4">
                    <div className="flex items-start gap-2.5">
                      <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#40916C]" />
                      <div>
                        <p className="font-bold text-[#081C15]">{srv.nameFa}</p>
                        <p className="mt-0.5 text-xs text-[#5F5B55] line-clamp-1">{srv.descriptionFa}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-semibold text-[#1B4332]">
                    {SERVICE_CATEGORY_LABELS[srv.category]}
                  </td>
                  <td className="p-4 text-xs text-[#5F5B55] tabular-nums">
                    <p>{srv.unitFa}</p>
                    <p>{toPersianDigits(srv.durationMinutes)} دقیقه</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        dir="ltr"
                        placeholder="توافقی"
                        value={draftVal}
                        onChange={(e) =>
                          setInlinePrices((prev) => ({ ...prev, [srv.id]: e.target.value }))
                        }
                        className="w-32 rounded-lg border border-[#E8E0D5] px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = draftVal.trim() === '' ? null : Number(draftVal);
                          updateService(srv.id, { basePriceToman: parsed });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2D6A4F]"
                        title="ذخیره قیمت"
                      >
                        <Save className="h-3.5 w-3.5" />
                        ذخیره
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-[#8A847B] tabular-nums">
                      {srv.basePriceToman === null ? 'پروژه‌ای (توافقی)' : formatToman(srv.basePriceToman)}
                    </p>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => updateService(srv.id, { active: !srv.active })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        srv.active
                          ? 'bg-[#E8F3ED] text-[#1B4332]'
                          : 'bg-[#FAF6F0] text-[#8A847B] border border-[#E8E0D5]'
                      }`}
                    >
                      {srv.active ? 'فعال' : 'غیرفعال'}
                    </button>
                  </td>
                  <td className="p-4 text-left">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...srv })}
                        className="rounded-lg border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] hover:text-[#1B4332]"
                        title="ویرایش کامل"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteService(srv.id)}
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

      {/* Add/Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <h3 className="text-base font-bold text-[#081C15]">
                {editingService.id ? 'ویرایش خدمت موردی' : 'افزودن خدمت جدید به کاتالوگ'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نام خدمت (فارسی) *</label>
                  <input
                    type="text"
                    required
                    value={editingService.nameFa || ''}
                    onChange={(e) => setEditingService({ ...editingService, nameFa: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">دسته‌بندی (۹ دسته)</label>
                  <select
                    value={editingService.category || 'routine'}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        category: e.target.value as ServiceCategoryCode,
                      })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {SERVICE_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">قیمت پایه (تومان — خالی = توافقی)</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={editingService.basePriceToman ?? ''}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        basePriceToman: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">واحد شمارش (فارسی)</label>
                  <input
                    type="text"
                    value={editingService.unitFa || ''}
                    onChange={(e) => setEditingService({ ...editingService, unitFa: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">نوع واحد</label>
                  <select
                    value={editingService.unitCode || 'per_visit'}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        unitCode: e.target.value as ServiceItem['unitCode'],
                      })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2"
                  >
                    <option value="per_visit">هر بازدید</option>
                    <option value="per_tree">هر اصله درخت</option>
                    <option value="per_m2">هر مترمربع / ۱۰۰ متر</option>
                    <option value="per_hour">هر ساعت</option>
                    <option value="per_project">پروژه‌ای</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">مدت زمان تخمینی (دقیقه)</label>
                  <input
                    type="number"
                    min={15}
                    value={editingService.durationMinutes || 60}
                    onChange={(e) =>
                      setEditingService({ ...editingService, durationMinutes: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#5F5B55]">مهارت‌های مورد نیاز باغبان</label>
                <div className="flex flex-wrap gap-1.5">
                  {GARDENER_SPECIALTY_OPTIONS.map((sk) => {
                    const active = (editingService.requiredSkills || []).includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill(sk)}
                        className={`rounded-lg border px-2.5 py-1 text-xs ${
                          active
                            ? 'border-[#1B4332] bg-[#1B4332] text-white'
                            : 'border-[#E8E0D5] bg-[#FAF6F0] text-[#5F5B55]'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#5F5B55]">توضیحات خدمت</label>
                <textarea
                  rows={2}
                  value={editingService.descriptionFa || ''}
                  onChange={(e) => setEditingService({ ...editingService, descriptionFa: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  ذخیره خدمت
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
