import React, { useState } from 'react';
import { Edit2, MapPin, Plus, Power, Trash2, X } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatNumberFa, toPersianDigits } from '../lib/format';
import { DezfulMap } from './DezfulMap';
import type { CoverageArea, LatLng } from '../types/baghito';

export const AdminCoverageAreasView: React.FC = () => {
  const {
    state,
    createCoverageArea,
    updateCoverageArea,
    softDeleteCoverageArea,
    pushToast,
  } = useBaghito();

  const supervisors = state.users.filter((u) => u.role === 'supervisor');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameFa, setNameFa] = useState('');
  const [descriptionFa, setDescriptionFa] = useState('');
  const [supervisorId, setSupervisorId] = useState(supervisors[0]?.id || 'u_sup_1');
  const [polygon, setPolygon] = useState<LatLng[]>([]);

  const openCreate = () => {
    setEditingId(null);
    setNameFa('');
    setDescriptionFa('');
    setSupervisorId(supervisors[0]?.id || 'u_sup_1');
    setPolygon([]);
    setModalOpen(true);
  };

  const openEdit = (area: CoverageArea) => {
    setEditingId(area.id);
    setNameFa(area.nameFa);
    setDescriptionFa(area.descriptionFa || '');
    setSupervisorId(area.supervisorId || supervisors[0]?.id || 'u_sup_1');
    setPolygon(area.polygon);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (nameFa.trim().length < 2) {
      pushToast('لطفاً نام منطقه را وارد کنید.', 'error');
      return;
    }
    const effectivePolygon =
      polygon.length >= 3
        ? polygon
        : [
            { lat: 32.395, lng: 48.39 },
            { lat: 32.395, lng: 48.42 },
            { lat: 32.37, lng: 48.42 },
            { lat: 32.37, lng: 48.39 },
          ];
    const centerLat =
      effectivePolygon.reduce((acc, p) => acc + p.lat, 0) / effectivePolygon.length;
    const centerLng =
      effectivePolygon.reduce((acc, p) => acc + p.lng, 0) / effectivePolygon.length;

    if (editingId) {
      updateCoverageArea(editingId, {
        nameFa: nameFa.trim(),
        descriptionFa: descriptionFa.trim(),
        supervisorId,
        polygon: effectivePolygon,
        center: { lat: Number(centerLat.toFixed(5)), lng: Number(centerLng.toFixed(5)) },
      });
    } else {
      createCoverageArea({
        nameFa: nameFa.trim(),
        descriptionFa: descriptionFa.trim(),
        supervisorId,
        polygon: effectivePolygon,
        center: { lat: Number(centerLat.toFixed(5)), lng: Number(centerLng.toFixed(5)) },
        isActive: true,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-[#081C15]">مدیریت مناطق تحت پوشش (Coverage Areas)</h2>
          <p className="mt-1 text-xs text-[#5F5B55]">
            غیرفعال‌سازی هر منطقه بلافاصله ثبت باغ جدید در آن محدوده را مسدود و نقشه سایت اصلی را به‌روزرسانی می‌کند
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
        >
          <Plus className="h-4 w-4" />
          افزودن منطقه جدید با چندضلعی
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
              <th className="p-4">نام منطقه</th>
              <th className="p-4">مرکز مختصات</th>
              <th className="p-4">سرپرست مسئول</th>
              <th className="p-4">تعداد باغ / مشتری</th>
              <th className="p-4">وضعیت</th>
              <th className="p-4 text-left">مدیریت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE3]">
            {state.coverageAreas.map((area) => {
              const sup = supervisors.find((s) => s.id === area.supervisorId);
              const gardensInArea = state.gardens.filter((g) => g.region === area.nameFa);
              const uniqueOwners = new Set(gardensInArea.map((g) => g.ownerId)).size;
              return (
                <tr key={area.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4">
                    <div className="flex items-center gap-2 font-bold text-[#081C15]">
                      <MapPin className="h-4 w-4 text-[#40916C]" />
                      {area.nameFa}
                    </div>
                    {area.descriptionFa && (
                      <p className="mt-1 text-xs text-[#5F5B55]">{area.descriptionFa}</p>
                    )}
                  </td>
                  <td className="p-4 text-xs tabular-nums text-[#5F5B55]" dir="ltr">
                    {toPersianDigits(area.center.lat.toFixed(4))}, {toPersianDigits(area.center.lng.toFixed(4))}
                  </td>
                  <td className="p-4">
                    <select
                      value={area.supervisorId || ''}
                      onChange={(e) =>
                        updateCoverageArea(area.id, { supervisorId: e.target.value })
                      }
                      className="rounded-lg border border-[#E8E0D5] bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      {supervisors.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-xs tabular-nums">
                    <span className="font-bold text-[#1B4332]">{formatNumberFa(gardensInArea.length)} باغ</span>
                    <span className="mx-1.5 text-[#5F5B55]">·</span>
                    <span>{formatNumberFa(uniqueOwners)} مشتری</span>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => updateCoverageArea(area.id, { isActive: !area.isActive })}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                        area.isActive
                          ? 'bg-[#F0F7F4] text-[#1B4332]'
                          : 'bg-red-50 text-[#C1121F]'
                      }`}
                    >
                      <Power className="h-3 w-3" />
                      {area.isActive ? 'فعال' : 'غیرفعال'}
                    </button>
                  </td>
                  <td className="p-4 text-left">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(area)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8E0D5] px-3 py-1.5 text-xs font-medium hover:bg-[#FAF6F0]"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        ویرایش
                      </button>
                      {area.isActive && (
                        <button
                          type="button"
                          onClick={() => softDeleteCoverageArea(area.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-[#C1121F] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          توقف پوشش
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Polygon Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-3">
              <h3 className="text-lg font-bold text-[#081C15]">
                {editingId ? 'ویرایش منطقه پوشش' : 'تعریف منطقه پوشش جدید'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[#5F5B55]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <label className="mb-1 block text-xs text-[#5F5B55]">نام منطقه (دزفول)</label>
                <input
                  type="text"
                  value={nameFa}
                  onChange={(e) => setNameFa(e.target.value)}
                  placeholder="مثال: شهرک پیام نور"
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5F5B55]">سرپرست مسئول</label>
                <select
                  value={supervisorId}
                  onChange={(e) => setSupervisorId(e.target.value)}
                  className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2 text-sm"
                >
                  {supervisors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">توضیح کوتاه برای مشتریان</label>
              <input
                type="text"
                value={descriptionFa}
                onChange={(e) => setDescriptionFa(e.target.value)}
                placeholder="مثال: پوشش هفتگی باغات مسیر پیام نور و جاده اندیمشک"
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#1B4332]">
                روی نقشه کلیک کنید تا چندضلعی محدوده منطقه رسم شود (حداقل ۳ نقطه):
              </p>
              <DezfulMap
                center={polygon[0] || { lat: 32.3811, lng: 48.4058 }}
                zoom={12}
                heightClass="h-[320px]"
                mode="draw-polygon"
                polygon={polygon}
                onPolygonChange={(pts) => setPolygon(pts)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55]"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-[#1B4332] px-6 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
              >
                ذخیره منطقه پوشش
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
