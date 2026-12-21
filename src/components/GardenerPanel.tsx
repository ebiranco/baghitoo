import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  Lock,
  LogOut,
  MapPin,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatNumberFa,
  formatPersianDate,
  formatToman,
  formatVisitStatusFa,
  rialToToman,
} from '../lib/format';
import { ASSETS } from '../data/seed';
import { Logo } from './Logo';
import type { Visit } from '../types/baghito';

export const GardenerPanel: React.FC = () => {
  const {
    state,
    currentUser,
    setActiveView,
    logout,
    startVisit,
    toggleVisitChecklist,
    completeVisit,
    pushToast,
  } = useBaghito();

  const [tab, setTab] = useState<'schedule' | 'profile'>('schedule');
  const [activeVisitId, setActiveVisitId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [beforePhoto, setBeforePhoto] = useState<string | undefined>();
  const [afterPhoto, setAfterPhoto] = useState<string | undefined>();

  const myVisits = state.visits.filter(
    (v) => !currentUser || v.gardenerId === currentUser.id || currentUser.role === 'admin',
  );
  const activeVisit: Visit | undefined = state.visits.find((v) => v.id === activeVisitId);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, slot: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      if (slot === 'before') setBeforePhoto(url);
      else setAfterPhoto(url);
      pushToast(`عکس ${slot === 'before' ? 'قبل' : 'بعد'} بارگذاری شد.`);
    };
    reader.readAsDataURL(file);
  };

  const handleComplete = (visit: Visit) => {
    completeVisit(
      visit.id,
      notes.trim() || 'تمام موارد چک‌لیست طبق استاندارد باقیتو انجام شد.',
      beforePhoto || visit.beforePhotoUrl || ASSETS.aiLeaf,
      afterPhoto || visit.afterPhotoUrl || ASSETS.villaPatio,
    );
    setActiveVisitId(null);
    setNotes('');
    setBeforePhoto(undefined);
    setAfterPhoto(undefined);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      <header className="sticky top-0 z-30 border-b border-[#E8E0D5] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4">
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('schedule');
                setActiveVisitId(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                tab === 'schedule' ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
              }`}
            >
              برنامه امروز
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('profile');
                setActiveVisitId(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                tab === 'profile' ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
              }`}
            >
              پروفایل و حقوق
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-2 text-[#C1121F] hover:bg-red-50"
              aria-label="خروج"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        {tab === 'schedule' && !activeVisit && (
          <>
            <div>
              <h1 className="text-2xl font-bold text-[#081C15]">
                سلام، {currentUser?.fullName || 'باغبان گرامی'}
              </h1>
              <p className="mt-1 text-sm text-[#5F5B55]">
                برای حفظ حریم خصوصی مالکان، نشانی دقیق باغ تنها پس از شروع رسمی بازدید نمایش داده می‌شود.
              </p>
            </div>

            <div className="space-y-4">
              {myVisits.map((visit) => {
                const garden = state.gardens.find((g) => g.id === visit.gardenId);
                const st = formatVisitStatusFa(visit.status);
                const unlocked = visit.addressUnlocked || visit.status !== 'scheduled';
                return (
                  <div
                    key={visit.id}
                    className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#5F5B55]">
                          {formatPersianDate(visit.scheduledDate)} · {visit.timeWindowFa}
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-[#081C15]">
                          {garden?.name || 'باغ مشتری'}
                        </h2>
                        <p className="mt-1 text-sm text-[#4A4640]">{visit.visitTypeFa}</p>
                      </div>
                      <span className={`text-sm font-bold ${st.colorClass}`}>{st.label}</span>
                    </div>

                    <div className="rounded-xl bg-[#FAF6F0] p-4 text-sm flex items-start gap-2.5">
                      {unlocked ? (
                        <>
                          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                          <div>
                            <p className="font-semibold text-[#081C15]">{garden?.address}</p>
                            {garden?.entryNote && (
                              <p className="mt-1 text-xs text-[#5F5B55]">یادداشت ورود: {garden.entryNote}</p>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#8C5E14]" />
                          <div>
                            <p className="font-semibold text-[#081C15]">
                              منطقه: {garden?.region || 'دزفول'}
                            </p>
                            <p className="mt-0.5 text-xs text-[#5F5B55]">
                              آدرس کامل پس از زدن دکمه «شروع بازدید» باز می‌شود.
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {visit.rejectionReason && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-[#C1121F]">
                        دلیل بازگشت سرپرست: {visit.rejectionReason}
                      </div>
                    )}

                    {(visit.status === 'scheduled' ||
                      visit.status === 'in_progress' ||
                      visit.status === 'rejected') && (
                      <button
                        type="button"
                        onClick={() => {
                          if (visit.status === 'scheduled') startVisit(visit.id);
                          setActiveVisitId(visit.id);
                          setNotes(visit.gardenerNotes || '');
                        }}
                        className="w-full rounded-xl bg-[#1B4332] py-4 text-base font-bold text-white hover:bg-[#2D6A4F]"
                      >
                        {visit.status === 'scheduled' ? 'شروع بازدید و نمایش آدرس' : 'ادامه چک‌لیست و ثبت عکس'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'schedule' && activeVisit && (
          <div className="space-y-6 rounded-2xl border border-[#E8E0D5] bg-white p-6">
            <button
              type="button"
              onClick={() => setActiveVisitId(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5F5B55] hover:text-[#1B4332]"
            >
              <ArrowRight className="h-4 w-4" />
              بازگشت به برنامه روزانه
            </button>

            <div>
              <h2 className="text-xl font-bold text-[#081C15]">
                {state.gardens.find((g) => g.id === activeVisit.gardenId)?.name}
              </h2>
              <p className="mt-1 text-sm text-[#5F5B55]">
                {state.gardens.find((g) => g.id === activeVisit.gardenId)?.address}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#081C15]">چک‌لیست خدمات (برای تیک زدن لمس کنید)</h3>
              {activeVisit.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleVisitChecklist(activeVisit.id, item.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-right text-base font-medium transition-colors ${
                    item.done
                      ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                      : 'border-[#E8E0D5] bg-white text-[#1A1A1A]'
                  }`}
                >
                  <span>{item.labelFa}</span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                      item.done
                        ? 'border-[#1B4332] bg-[#1B4332] text-white'
                        : 'border-[#D8CFC2] bg-[#FAF6F0]'
                    }`}
                  >
                    {item.done && <Check className="h-4 w-4" />}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D8CFC2] bg-[#FAF6F0] p-5 text-center hover:border-[#40916C]">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e, 'before')}
                />
                {beforePhoto ? (
                  <img src={beforePhoto} alt="عکس قبل" className="h-32 w-full rounded-lg object-cover" />
                ) : (
                  <>
                    <Camera className="h-7 w-7 text-[#40916C]" />
                    <span className="mt-2 text-sm font-bold text-[#081C15]">بارگذاری عکس قبل</span>
                  </>
                )}
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D8CFC2] bg-[#FAF6F0] p-5 text-center hover:border-[#40916C]">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e, 'after')}
                />
                {afterPhoto ? (
                  <img src={afterPhoto} alt="عکس بعد" className="h-32 w-full rounded-lg object-cover" />
                ) : (
                  <>
                    <Camera className="h-7 w-7 text-[#1B4332]" />
                    <span className="mt-2 text-sm font-bold text-[#081C15]">بارگذاری عکس بعد</span>
                  </>
                )}
              </label>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#081C15]">
                یادداشت برای سرپرست
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: شیر آبیاری ردیف دوم کمی نشتی داشت که سفت شد."
                className="w-full rounded-xl border border-[#E8E0D5] px-4 py-3 text-base outline-none focus:border-[#40916C]"
              />
            </div>

            <button
              type="button"
              onClick={() => handleComplete(activeVisit)}
              className="w-full rounded-xl bg-[#1B4332] py-4 text-base font-bold text-white hover:bg-[#2D6A4F]"
            >
              ثبت اتمام و ارسال برای تأیید سرپرست
            </button>
          </div>
        )}

        {tab === 'profile' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F7F4] text-[#1B4332]">
                  <UserIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#081C15]">{currentUser?.fullName}</h2>
                  <p className="text-xs text-[#5F5B55]">
                    منطقه فعالیت: {currentUser?.region || 'دزفول'} ·{' '}
                    {formatNumberFa(currentUser?.experienceYears || 24)} سال سابقه شهرداری
                  </p>
                </div>
              </div>
              {currentUser?.skills && (
                <p className="text-sm text-[#4A4640]">
                  مهارت‌های ثبت‌شده: {currentUser.skills.join(' · ')}
                </p>
              )}
              <div className="flex items-center gap-2 border-t border-[#F0EBE3] pt-3 text-sm text-[#1B4332]">
                <ShieldCheck className="h-4 w-4" />
                تأیید دو مرحله‌ای (2FA) دستگاه جدید:{' '}
                <strong>{currentUser?.twoFactorEnabled ? 'فعال' : 'نیاز به فعال‌سازی'}</strong>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <Calendar className="h-5 w-5" />
                <h3 className="text-base font-bold">فیش حقوقی آذر ۱۴۰۵</h3>
              </div>
              <div className="flex justify-between border-b border-[#F0EBE3] py-2 text-sm">
                <span className="text-[#5F5B55]">حقوق ثابت ماهانه</span>
                <span className="font-bold text-[#1B4332] tabular-nums">
                  {formatToman(rialToToman(currentUser?.monthlySalaryRial || 250_000_000))}
                </span>
              </div>
              <div className="flex justify-between py-2 text-sm">
                <span className="text-[#5F5B55]">ساعات مؤثر هدف ماهانه</span>
                <span className="font-bold tabular-nums">
                  {formatNumberFa(currentUser?.effectiveHoursTarget || 80)} ساعت
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
