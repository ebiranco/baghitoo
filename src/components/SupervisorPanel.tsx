import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  RefreshCw,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatAbsenceStatusFa,
  formatNumberFa,
  formatPersianDate,
  formatVisitStatusFa,
  toPersianDigits,
} from '../lib/format';
import { ABSENCE_REASON_OPTIONS } from '../data/seed';
import { Logo } from './Logo';
import { DezfulMap } from './DezfulMap';
import { LogoutConfirmButton } from './LogoutConfirmButton';

export const SupervisorPanel: React.FC = () => {
  const {
    state,
    currentUser,
    setActiveView,
    supervisorReviewVisit,
    reassignVisit,
    reviewAbsence,
    declareAbsence,
  } = useBaghito();

  const [tab, setTab] = useState<'dashboard' | 'queue' | 'team' | 'absence'>('dashboard');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [approveNote, setApproveNote] = useState('کیفیت کار و تصاویر قبل و بعد مورد تأیید است.');

  // Supervisor's own absence declaration
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);
  const [supAbsenceDate, setSupAbsenceDate] = useState<string>(tomorrowStr);
  const [supAbsenceReason, setSupAbsenceReason] = useState<string>(ABSENCE_REASON_OPTIONS[1]);
  const [supAbsenceNote, setSupAbsenceNote] = useState<string>('');

  const gardeners = state.users.filter((u) => u.role === 'gardener' && u.status === 'active');
  const approvalQueue = state.visits.filter((v) => v.status === 'awaiting_supervisor');
  const openVisits = state.visits.filter(
    (v) => v.status === 'scheduled' || v.status === 'in_progress' || v.status === 'rejected',
  );
  const activeAbsences = state.absences.filter((a) => a.status !== 'rejected');

  const mapPins = useMemo(() => {
    const gardenPins = state.gardens.map((g) => ({
      id: g.id,
      lat: g.location.lat,
      lng: g.location.lng,
      titleFa: `باغ: ${g.name}`,
      subtitleFa: `${g.region} · ${formatNumberFa(g.areaM2)} متر مربع`,
      color: '#1B4332',
    }));

    const gardenerPins = gardeners
      .filter((gr) => gr.liveLocation)
      .map((gr) => ({
        id: `live_${gr.id}`,
        lat: gr.liveLocation!.lat,
        lng: gr.liveLocation!.lng,
        titleFa: `باغبان: ${gr.fullName}`,
        subtitleFa: `${gr.region || 'دزفول'} · موقعیت لحظه‌ای`,
        color: '#6D28D9',
      }));

    return [...gardenPins, ...gardenerPins];
  }, [state.gardens, gardeners]);

  const handleSupAbsence = (e: React.FormEvent) => {
    e.preventDefault();
    declareAbsence({
      date: supAbsenceDate,
      reason: supAbsenceReason,
      note: supAbsenceNote,
    });
    setSupAbsenceNote('');
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] lg:flex">
      <aside className="flex flex-col border-b border-[#E8E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-l">
        <div className="flex h-16 items-center justify-between border-b border-[#E8E0D5] px-5">
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#5F5B55]">پنل سرپرست</span>
            <div className="lg:hidden">
              <LogoutConfirmButton compact />
            </div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col">
          {[
            { id: 'dashboard', label: 'داشبورد تیم و نقشه', icon: MapPin },
            {
              id: 'queue',
              label: `صف تأیید (${formatNumberFa(approvalQueue.length)})`,
              icon: ClipboardCheck,
            },
            { id: 'team', label: 'تیم، غیبت و ارجاع', icon: Users },
            { id: 'absence', label: 'پروفایل و مرخصی سرپرست', icon: CalendarOff },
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
          <LogoutConfirmButton />
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D5] pb-4">
            <div>
              <h1 className="text-xl font-bold text-[#081C15]">
                سرپرستی عملیات — {currentUser?.fullName || 'حاج‌آقا کریمی'}
              </h1>
              <p className="mt-1 text-xs text-[#5F5B55]">
                مدیریت {formatNumberFa(gardeners.length)} باغبان فعال · منطقه محوری:{' '}
                {currentUser?.region || 'بن‌جعفر'} ·{' '}
                {currentUser?.vehicleType || 'وانت نیسان مجهز به ابزار و سمپاش'}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2 text-xs text-[#1B4332]">
              <Clock className="h-4 w-4 text-[#40916C]" />
              <span>میانگین زمان تأیید گزارش: ۴۲ دقیقه</span>
            </div>
          </div>

          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">باغبانان فعال</p>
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
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">هشدار عدم حضور تیم</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#C1121F] tabular-nums">
                    {formatNumberFa(activeAbsences.filter((a) => a.status === 'reported').length)}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-2">
                  <div className="flex flex-wrap items-center justify-between text-xs text-[#5F5B55]">
                    <span className="font-bold text-[#081C15]">
                      نقشه زنده باغ‌ها و موقعیت باغبانان
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#1B4332]" />
                        باغ تحت پوشش
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#6D28D9]" />
                        باغبان آنلاین
                      </span>
                    </div>
                  </div>
                  <DezfulMap
                    heightClass="h-[380px]"
                    pins={mapPins}
                    zoom={12}
                    coveragePolygons={state.coverageAreas.map((a) => ({
                      id: a.id,
                      nameFa: a.nameFa,
                      polygon: a.polygon,
                      isActive: a.isActive,
                    }))}
                  />
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 space-y-3 lg:col-span-5">
                  <h2 className="text-base font-bold text-[#081C15]">وضعیت تیم امروز</h2>
                  <div className="divide-y divide-[#F0EBE3] max-h-[340px] overflow-y-auto">
                    {gardeners.map((g) => {
                      const assignedCount = state.visits.filter(
                        (v) => v.gardenerId === g.id && v.status !== 'customer_approved',
                      ).length;
                      const isAbsent = state.absences.some(
                        (a) => a.userId === g.id && a.status !== 'rejected',
                      );
                      return (
                        <div key={g.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-[#081C15]">{g.fullName}</p>
                              {isAbsent && (
                                <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-[#C1121F]">
                                  مرخصی ثبت‌شده
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#5F5B55]">
                              {g.region} · امتیاز {toPersianDigits((g.rating || 4.8).toFixed(1))} ★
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#081C15]">صف تأیید گزارش‌های تکمیل‌شده</h2>
                <span className="text-xs text-[#5F5B55]">
                  میانگین زمان پاسخ سرپرست در هفته جاری: ۴۲ دقیقه
                </span>
              </div>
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
                              referrerPolicy="no-referrer"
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
                              referrerPolicy="no-referrer"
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
                            تأیید و ارسال برای نظردهی مالک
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
            <div className="space-y-6">
              {/* Absence Alerts & Reassignment */}
              <div className="rounded-2xl border border-[#D4A574] bg-[#FBF6EF] p-5 space-y-4">
                <div className="flex items-center gap-2 text-[#8C5E14]">
                  <AlertTriangle className="h-5 w-5" />
                  <h2 className="text-base font-bold text-[#081C15]">
                    هشدارهای عدم حضور تیم و جایگزینی سریع
                  </h2>
                </div>
                {state.absences.length === 0 ? (
                  <p className="text-xs text-[#5F5B55]">درخواست غیبتی ثبت نشده است.</p>
                ) : (
                  <div className="space-y-3">
                    {state.absences.map((abs) => {
                      const staff = state.users.find((u) => u.id === abs.userId);
                      const st = formatAbsenceStatusFa(abs.status);
                      const affected = state.visits.filter((v) =>
                        abs.affectedVisitIds?.includes(v.id),
                      );
                      return (
                        <div
                          key={abs.id}
                          className="rounded-xl border border-[#E8E0D5] bg-white p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-[#081C15]">
                                {staff?.fullName || 'همکار'} · {formatPersianDate(abs.date)}
                              </p>
                              <p className="text-xs text-[#5F5B55]">
                                علت: {abs.reason} {abs.note ? `· ${abs.note}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold ${st.colorClass}`}>{st.label}</span>
                              {abs.status === 'reported' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => reviewAbsence(abs.id, 'approved')}
                                    className="rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white"
                                  >
                                    تأیید مرخصی
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => reviewAbsence(abs.id, 'rejected')}
                                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-[#C1121F]"
                                  >
                                    رد
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {affected.length > 0 && (
                            <div className="rounded-lg bg-[#FAF6F0] p-3 space-y-2">
                              <p className="text-[11px] font-bold text-[#8C5E14]">
                                بازدیدهای نیازمند جایگزینی در این تاریخ:
                              </p>
                              {affected.map((av) => {
                                const grd = state.gardens.find((g) => g.id === av.gardenId);
                                return (
                                  <div
                                    key={av.id}
                                    className="flex flex-wrap items-center justify-between gap-2 text-xs"
                                  >
                                    <span>
                                      {grd?.name} ({av.timeWindowFa})
                                    </span>
                                    <select
                                      value={av.gardenerId}
                                      onChange={(e) => reassignVisit(av.id, e.target.value)}
                                      className="rounded-lg border border-[#E8E0D5] bg-white px-2.5 py-1 text-xs"
                                    >
                                      {gardeners.map((g) => (
                                        <option key={g.id} value={g.id}>
                                          ارجاع به: {g.fullName} ({g.region})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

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

          {tab === 'absence' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F7F4] text-[#1B4332]">
                    <Truck className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#081C15]">
                      {currentUser?.fullName || 'حاج‌آقا کریمی'}
                    </h2>
                    <p className="text-xs text-[#5F5B55]">
                      سرپرست منطقه {currentUser?.region || 'بن‌جعفر'} ·{' '}
                      {formatNumberFa(currentUser?.experienceYears || 28)} سال سابقه
                    </p>
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF6F0] p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#5F5B55]">خودروی عملیاتی</span>
                    <span className="font-bold text-[#1B4332]">
                      {currentUser?.vehicleType || 'وانت نیسان مجهز به ابزار و سمپاش'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5F5B55]">تعداد باغبانان تحت پوشش</span>
                    <span className="font-bold tabular-nums">{formatNumberFa(gardeners.length)} نفر</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5F5B55]">امتیاز کیفی منطقه</span>
                    <span className="font-bold tabular-nums">
                      {toPersianDigits((currentUser?.rating || 4.9).toFixed(1))} ★
                    </span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSupAbsence}
                className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4"
              >
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <CalendarOff className="h-5 w-5" />
                  <h3 className="text-base font-bold text-[#081C15]">اعلام مرخصی / عدم حضور سرپرست</h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[#5F5B55]">تاریخ</label>
                    <input
                      type="date"
                      min={tomorrowStr}
                      value={supAbsenceDate}
                      onChange={(e) => setSupAbsenceDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[#5F5B55]">علت</label>
                    <select
                      value={supAbsenceReason}
                      onChange={(e) => setSupAbsenceReason(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3 py-2 text-sm outline-none"
                    >
                      {ABSENCE_REASON_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#5F5B55]">یادداشت برای سوپر ادمین</label>
                  <textarea
                    rows={2}
                    value={supAbsenceNote}
                    onChange={(e) => setSupAbsenceNote(e.target.value)}
                    placeholder="معرفی سرپرست جانشین یا توضیحات..."
                    className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2D6A4F]"
                >
                  ثبت عدم حضور سرپرست
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
