import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  MapPin,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatNumberFa, formatPersianDate, formatVisitStatusFa } from '../lib/format';
import { Logo } from './Logo';
import { DezfulMap } from './DezfulMap';

export const SupervisorPanel: React.FC = () => {
  const {
    state,
    currentUser,
    setActiveView,
    logout,
    supervisorReviewVisit,
    reassignVisit,
  } = useBaghito();

  const [tab, setTab] = useState<'dashboard' | 'queue' | 'team'>('dashboard');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approveNote, setApproveNote] = useState('کیفیت کار و تصاویر قبل و بعد مورد تأیید است.');

  const gardeners = state.users.filter((u) => u.role === 'gardener' && u.status === 'active');
  const approvalQueue = state.visits.filter((v) => v.status === 'awaiting_supervisor');
  const openVisits = state.visits.filter(
    (v) => v.status === 'scheduled' || v.status === 'in_progress' || v.status === 'rejected',
  );

  const mapPins = useMemo(
    () =>
      state.gardens.map((g) => ({
        id: g.id,
        lat: g.location.lat,
        lng: g.location.lng,
        titleFa: g.name,
        subtitleFa: `${g.region} · ${formatNumberFa(g.areaM2)} متر مربع`,
        color: '#1B4332',
      })),
    [state.gardens],
  );

  return (
    <div className="min-h-screen bg-[#FAF6F0] lg:flex">
      <aside className="flex flex-col border-b border-[#E8E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-l">
        <div className="flex h-16 items-center justify-between border-b border-[#E8E0D5] px-5">
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
          <span className="text-xs font-medium text-[#5F5B55]">پنل سرپرست</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col">
          {[
            { id: 'dashboard', label: 'داشبورد تیم', icon: MapPin },
            {
              id: 'queue',
              label: `صف تأیید (${formatNumberFa(approvalQueue.length)})`,
              icon: ClipboardCheck,
            },
            { id: 'team', label: 'تیم و ارجاع مجدد', icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 ${
                  tab === item.id ? 'bg-[#1B4332] text-white' : 'text-[#4A4640] hover:bg-[#FAF6F0]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-[#E8E0D5] p-4 lg:block">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#C1121F] hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            خروج از حساب
          </button>
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="border-b border-[#E8E0D5] pb-4">
            <h1 className="text-xl font-bold text-[#081C15]">
              سرپرستی عملیات — {currentUser?.fullName || 'حاج‌آقا کریمی'}
            </h1>
            <p className="mt-1 text-xs text-[#5F5B55]">
              مدیریت تیم {formatNumberFa(gardeners.length)} نفره باغبانان بازنشسته · منطقه محوری: بن‌جعفر (مجهز به وانت سیار)
            </p>
          </div>

          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">باغبانان فعال تحت سرپرستی</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#1B4332] tabular-nums">
                    {formatNumberFa(gardeners.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">بازدیدهای منتظر تأیید</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#B89060] tabular-nums">
                    {formatNumberFa(approvalQueue.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">بازدیدهای باز در برنامه</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#1B4332] tabular-nums">
                    {formatNumberFa(openVisits.length)}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <DezfulMap heightClass="h-[380px]" pins={mapPins} zoom={12} />
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 space-y-3 lg:col-span-5">
                  <h2 className="text-base font-bold text-[#081C15]">وضعیت تیم امروز</h2>
                  <div className="divide-y divide-[#F0EBE3]">
                    {gardeners.map((g) => {
                      const assignedCount = state.visits.filter(
                        (v) => v.gardenerId === g.id && v.status !== 'customer_approved',
                      ).length;
                      return (
                        <div key={g.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <p className="font-bold text-[#081C15]">{g.fullName}</p>
                            <p className="text-xs text-[#5F5B55]">
                              {g.region} · {g.skills?.slice(0, 2).join('، ')}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
                            {formatNumberFa(assignedCount)} بازدید
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'queue' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#081C15]">صف تأیید گزارش‌های تکمیل‌شده</h2>
              {approvalQueue.length === 0 ? (
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-10 text-center text-sm text-[#5F5B55]">
                  همه گزارش‌های بازدید بررسی شده‌اند.
                </div>
              ) : (
                approvalQueue.map((visit) => {
                  const garden = state.gardens.find((g) => g.id === visit.gardenId);
                  const gardener = state.users.find((u) => u.id === visit.gardenerId);
                  return (
                    <div
                      key={visit.id}
                      className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#5F5B55]">
                            {formatPersianDate(visit.scheduledDate)} · باغبان: {gardener?.fullName}
                          </p>
                          <h3 className="mt-1 text-lg font-bold text-[#081C15]">{garden?.name}</h3>
                        </div>
                        <span className="text-xs font-semibold text-[#8C5E14]">
                          {formatVisitStatusFa(visit.status).label}
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {visit.beforePhotoUrl && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-[#5F5B55]">عکس قبل</p>
                            <img
                              src={visit.beforePhotoUrl}
                              alt="قبل"
                              className="h-48 w-full rounded-xl object-cover"
                            />
                          </div>
                        )}
                        {visit.afterPhotoUrl && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-[#5F5B55]">عکس بعد</p>
                            <img
                              src={visit.afterPhotoUrl}
                              alt="بعد"
                              className="h-48 w-full rounded-xl object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-[#FAF6F0] p-4 text-sm space-y-2">
                        <p className="font-semibold text-[#081C15]">یادداشت باغبان:</p>
                        <p className="text-[#4A4640]">{visit.gardenerNotes}</p>
                        <div className="pt-2 flex flex-wrap gap-3 text-xs text-[#1B4332]">
                          {visit.checklist.map((c) => (
                            <span key={c.id}>
                              {c.done ? '✓' : '○'} {c.labelFa}
                            </span>
                          ))}
                        </div>
                      </div>

                      {rejectingId === visit.id ? (
                        <div className="space-y-3 border-t border-[#E8E0D5] pt-4">
                          <label className="block text-xs font-bold text-[#C1121F]">
                            دلیل رد و بازگشت برای اصلاح:
                          </label>
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="مثال: عکس بخش شمالی باغ واضح نیست؛ لطفاً اصلاح شود."
                            className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-sm outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (!rejectReason.trim()) return;
                                supervisorReviewVisit(visit.id, false, rejectReason.trim());
                                setRejectingId(null);
                                setRejectReason('');
                              }}
                              className="rounded-lg bg-[#C1121F] px-5 py-2 text-sm font-semibold text-white"
                            >
                              ثبت رد و ارجاع به باغبان
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectingId(null)}
                              className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-sm text-[#5F5B55]"
                            >
                              انصراف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 border-t border-[#E8E0D5] pt-4">
                          <input
                            type="text"
                            value={approveNote}
                            onChange={(e) => setApproveNote(e.target.value)}
                            className="flex-1 min-w-[200px] rounded-lg border border-[#E8E0D5] px-3.5 py-2 text-sm outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => supervisorReviewVisit(visit.id, true, approveNote)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            تأیید و ارسال به مالک
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingId(visit.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-[#C1121F] hover:bg-red-50"
                          >
                            <XCircle className="h-4 w-4" />
                            رد با دلیل
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'team' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#081C15]">ارجاع مجدد بازدیدهای باز بین باغبانان</h2>
              <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                      <th className="p-4">باغ</th>
                      <th className="p-4">تاریخ</th>
                      <th className="p-4">وضعیت</th>
                      <th className="p-4">باغبان تخصیص‌یافته</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBE3]">
                    {openVisits.map((v) => {
                      const garden = state.gardens.find((g) => g.id === v.gardenId);
                      return (
                        <tr key={v.id}>
                          <td className="p-4 font-semibold text-[#081C15]">
                            {garden?.name} ({garden?.region})
                          </td>
                          <td className="p-4 text-[#5F5B55]">{formatPersianDate(v.scheduledDate)}</td>
                          <td className="p-4 text-[#5F5B55]">{formatVisitStatusFa(v.status).label}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <RefreshCw className="h-3.5 w-3.5 text-[#5F5B55]" />
                              <select
                                value={v.gardenerId}
                                onChange={(e) => reassignVisit(v.id, e.target.value)}
                                className="rounded-lg border border-[#E8E0D5] bg-white px-3 py-1.5 text-xs font-medium outline-none focus:border-[#40916C]"
                              >
                                {gardeners.map((g) => (
                                  <option key={g.id} value={g.id}>
                                    {g.fullName} ({g.region})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
