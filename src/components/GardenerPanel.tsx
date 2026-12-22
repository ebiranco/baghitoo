import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarOff,
  Camera,
  Check,
  CheckCircle2,
  FileCheck2,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatAbsenceStatusFa,
  formatNumberFa,
  formatPersianDate,
  formatToman,
  formatVisitStatusFa,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import {
  ABSENCE_REASON_OPTIONS,
  ASSETS,
  GARDENER_SPECIALTY_OPTIONS,
} from '../data/seed';
import { Logo } from './Logo';
import { LogoutConfirmButton } from './LogoutConfirmButton';
import type { Visit } from '../types/baghito';

export const GardenerPanel: React.FC = () => {
  const {
    state,
    currentUser,
    setActiveView,
    startVisit,
    toggleVisitChecklist,
    completeVisit,
    declareAbsence,
    updateCurrentUser,
    pushToast,
  } = useBaghito();

  const [tab, setTab] = useState<'schedule' | 'absence' | 'profile'>('schedule');
  const [activeVisitId, setActiveVisitId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [beforePhoto, setBeforePhoto] = useState<string | undefined>();
  const [afterPhoto, setAfterPhoto] = useState<string | undefined>();

  // Absence Declaration State
  const todayStr = new Date().toISOString().slice(0, 10);
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);
  const [absenceDate, setAbsenceDate] = useState<string>(tomorrowStr);
  const [isEmergency, setIsEmergency] = useState<boolean>(false);
  const [absenceReason, setAbsenceReason] = useState<string>(ABSENCE_REASON_OPTIONS[0]);
  const [absenceNote, setAbsenceNote] = useState<string>('');

  // Profile Editor State
  const [fullName, setFullName] = useState<string>(currentUser?.fullName || '');
  const [nationalId, setNationalId] = useState<string>(currentUser?.nationalId || '2001458921');
  const [homeAddress, setHomeAddress] = useState<string>(
    currentUser?.homeAddress || 'دزفول، خیابان طالقانی، کوچه بهار ۸',
  );
  const [emergencyName, setEmergencyName] = useState<string>(
    currentUser?.emergencyContactName || 'سارا رضوی (همسر)',
  );
  const [emergencyPhone, setEmergencyPhone] = useState<string>(
    currentUser?.emergencyContactPhone || '09168112233',
  );
  const [employmentType, setEmploymentType] = useState<'retired' | 'active_staff'>(
    currentUser?.employmentType || 'retired',
  );
  const [employmentStartDate, setEmploymentStartDate] = useState<string>(
    currentUser?.employmentStartDate || '2025-07-01',
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    currentUser?.skills || ['هرس تخصصی', 'چمن‌زنی'],
  );
  const [contractAgreed, setContractAgreed] = useState<boolean>(
    currentUser?.contractAccepted ?? true,
  );

  const myVisits = state.visits.filter(
    (v) => !currentUser || v.gardenerId === currentUser.id || currentUser.role === 'admin',
  );
  const myAbsences = state.absences.filter(
    (a) => !currentUser || a.userId === currentUser.id || currentUser.role === 'admin',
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

  const handleAbsenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDate = isEmergency ? todayStr : absenceDate;
    declareAbsence({
      date: targetDate,
      reason: absenceReason,
      note: absenceNote,
      isEmergency,
    });
    setAbsenceNote('');
    setIsEmergency(false);
    setAbsenceDate(tomorrowStr);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractAgreed) {
      pushToast('برای ذخیره اطلاعات پروفایل، تأیید قرارداد همکاری الزامی است.', 'error');
      return;
    }
    if (selectedSkills.length === 0) {
      pushToast('حداقل یک تخصص از فهرست مهارت‌ها انتخاب کنید.', 'error');
      return;
    }
    updateCurrentUser({
      fullName: fullName.trim() || currentUser?.fullName,
      nationalId: nationalId.trim(),
      homeAddress: homeAddress.trim(),
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      employmentType,
      employmentStartDate,
      skills: selectedSkills,
      contractAccepted: contractAgreed,
      contractAcceptedAt: currentUser?.contractAcceptedAt || new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      <header className="sticky top-0 z-30 border-b border-[#E8E0D5] bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:h-16 sm:py-0">
          <button type="button" onClick={() => setActiveView('landing')} className="shrink-0">
            <Logo size="sm" />
          </button>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { id: 'schedule', label: 'برنامه امروز' },
              { id: 'absence', label: 'اعلام عدم حضور' },
              { id: 'profile', label: 'پروفایل و قرارداد' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as typeof tab);
                  setActiveVisitId(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap ${
                  tab === item.id ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55] hover:bg-[#FAF6F0]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <LogoutConfirmButton compact />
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
                    className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-4"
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
          <div className="space-y-6 rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6">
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

        {/* ABSENCE DECLARATION TAB */}
        {tab === 'absence' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAbsenceSubmit}
              className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#1B4332]">
                <CalendarOff className="h-5 w-5" />
                <h2 className="text-lg font-bold text-[#081C15]">اعلام عدم حضور / مرخصی</h2>
              </div>
              <p className="text-xs leading-6 text-[#5F5B55]">
                چنانچه فردا یا در تاریخ دیگری امکان حضور در برنامه بازدید را ندارید، با ثبت این فرم بلافاصله به سرپرست منطقه هشدار ارسال می‌شود تا بازدیدها بدون وقفه به همکار جایگزین ارجاع داده شوند.
              </p>

              <label className="flex items-center gap-2.5 rounded-xl border border-[#D4A574] bg-[#FBF6EF] p-3.5 text-xs font-semibold text-[#8C5E14] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEmergency}
                  onChange={(e) => setIsEmergency(e.target.checked)}
                  className="h-4 w-4 accent-[#C1121F]"
                />
                اعلام عدم حضور اضطراری برای امروز ({formatPersianDate(todayStr)})
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">تاریخ غیبت</label>
                  <input
                    type="date"
                    disabled={isEmergency}
                    min={tomorrowStr}
                    value={isEmergency ? todayStr : absenceDate}
                    onChange={(e) => setAbsenceDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C] disabled:bg-[#FAF6F0]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">علت عدم حضور</label>
                  <select
                    value={absenceReason}
                    onChange={(e) => setAbsenceReason(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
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
                <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                  توضیحات تکمیلی برای سرپرست (اختیاری)
                </label>
                <textarea
                  rows={2}
                  value={absenceNote}
                  onChange={(e) => setAbsenceNote(e.target.value)}
                  placeholder="مثال: مراجعه به پزشک؛ از پس‌فردا آماده کار هستم."
                  className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-sm font-bold text-white hover:bg-[#2D6A4F]"
              >
                <CalendarOff className="h-4 w-4" />
                ثبت عدم حضور
              </button>
            </form>

            {/* History */}
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-[#081C15]">سابقه عدم حضورهای ثبت‌شده</h3>
              {myAbsences.length === 0 ? (
                <p className="text-xs text-[#5F5B55]">موردی ثبت نشده است.</p>
              ) : (
                <div className="divide-y divide-[#F0EBE3]">
                  {myAbsences.map((abs) => {
                    const st = formatAbsenceStatusFa(abs.status);
                    return (
                      <div key={abs.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#081C15]">
                              {formatPersianDate(abs.date)}
                            </span>
                            {abs.isEmergency && (
                              <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-bold text-[#C1121F]">
                                اضطراری
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#5F5B55]">
                            علت: {abs.reason} {abs.note ? `· ${abs.note}` : ''}
                          </p>
                          {abs.affectedVisitIds && abs.affectedVisitIds.length > 0 && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#8C5E14]">
                              <AlertCircle className="h-3.5 w-3.5" />
                              {formatNumberFa(abs.affectedVisitIds.length)} بازدید زمان‌بندی‌شده نیاز به جایگزین دارد
                            </p>
                          )}
                        </div>
                        <span className={`text-xs font-bold ${st.colorClass}`}>{st.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* UPGRADED PROFILE TAB */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Summary Metrics & Payslip */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                <p className="text-xs text-[#5F5B55]">امتیاز رضایت مالکان</p>
                <p className="mt-2 flex items-center gap-1 text-2xl font-extrabold text-[#1B4332] tabular-nums">
                  {toPersianDigits((currentUser?.rating || 4.9).toFixed(1))}
                  <Star className="h-5 w-5 fill-[#D4A574] text-[#D4A574]" />
                </p>
                <p className="mt-1 text-[11px] text-[#5F5B55]">
                  از {formatNumberFa(currentUser?.reviewCount || 28)} نظر ثبت‌شده
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                <p className="text-xs text-[#5F5B55]">کل بازدیدهای موفق</p>
                <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
                  {formatNumberFa(currentUser?.completedVisitsCount || 84)}
                </p>
                <p className="mt-1 text-[11px] text-[#5F5B55]">منطقه: {currentUser?.region || 'بن‌جعفر'}</p>
              </div>
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                <p className="text-xs text-[#5F5B55]">حقوق ثابت ماهانه</p>
                <p className="mt-2 text-xl font-extrabold text-[#1B4332] tabular-nums">
                  {formatToman(rialToToman(currentUser?.monthlySalaryRial || 265_000_000))}
                </p>
                <p className="mt-1 text-[11px] text-[#5F5B55]">
                  هدف: {formatNumberFa(currentUser?.effectiveHoursTarget || 80)} ساعت در ماه
                </p>
              </div>
            </div>

            {/* Identity & Emergency Contact */}
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 border-b border-[#F0EBE3] pb-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F7F4] text-[#1B4332]">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#081C15]">مشخصات هویتی و اطلاعات تماس</h2>
                  <p className="text-xs text-[#5F5B55]">
                    {formatNumberFa(currentUser?.experienceYears || 24)} سال سابقه فعالیت فضای سبز
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">کد ملی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-left text-sm tabular-nums outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">شماره موبایل</label>
                  <input
                    type="text"
                    dir="ltr"
                    disabled
                    value={currentUser?.mobile || ''}
                    className="w-full rounded-xl border border-[#E8E0D5] bg-[#FAF6F0] px-3.5 py-2.5 text-left text-sm tabular-nums text-[#5F5B55]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">تاریخ شروع همکاری</label>
                  <input
                    type="date"
                    value={employmentStartDate}
                    onChange={(e) => setEmploymentStartDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">نشانی محل سکونت</label>
                  <input
                    type="text"
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">نام تماس اضطراری</label>
                  <input
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">شماره تماس اضطراری</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] px-3.5 py-2.5 text-left text-sm tabular-nums outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5F5B55]">وضعیت شغلی</label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value as 'retired' | 'active_staff')}
                    className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  >
                    <option value="retired">بازنشسته شهرداری</option>
                    <option value="active_staff">کادر اجرایی فعال</option>
                  </select>
                </div>
                <div className="flex items-end pb-2 text-xs text-[#1B4332]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    تأیید دو مرحله‌ای (2FA):{' '}
                    <strong>{currentUser?.twoFactorEnabled ? 'فعال' : 'نیاز به فعال‌سازی'}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 15 Specialties Multi-Select */}
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-3">
              <h3 className="text-base font-bold text-[#081C15]">
                تخصص‌ها و مهارت‌های قابل انجام ({formatNumberFa(selectedSkills.length)} مورد انتخاب‌شده)
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {GARDENER_SPECIALTY_OPTIONS.map((skill) => {
                  const checked = selectedSkills.includes(skill);
                  return (
                    <label
                      key={skill}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                          : 'border-[#E8E0D5] text-[#4A4640] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSkill(skill)}
                        className="h-4 w-4 accent-[#1B4332]"
                      />
                      <span>{skill}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Digital Contract Clause + Required Agreement */}
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <FileCheck2 className="h-5 w-5" />
                <h3 className="text-base font-bold text-[#081C15]">قرارداد همکاری و تعهدنامه حرفه‌ای</h3>
              </div>
              <div className="max-h-40 overflow-y-auto rounded-xl bg-[#FAF6F0] p-4 text-xs leading-7 text-[#4A4640]">
                این قرارداد میان پلتفرم خدمات باغبانی باقیتو (دزفول) و همکار اجرایی امضا می‌گردد. همکار متعهد می‌شود در تمامی بازدیدها با یونیفرم مصوب حضور یافته، آدرس و اطلاعات محرمانه مالکان باغ را حفظ نماید، چک‌لیست هر خدمت و عکس‌های قبل و بعد را با کیفیت مناسب ثبت کند و در صورت عدم امکان حضور، حداقل ۲۴ ساعت پیش از موعد در بخش «اعلام عدم حضور» اطلاع‌رسانی نماید.
              </div>
              <label className="flex items-center gap-2.5 text-xs font-bold text-[#081C15] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contractAgreed}
                  onChange={(e) => setContractAgreed(e.target.checked)}
                  className="h-4 w-4 accent-[#1B4332]"
                />
                <span>من تمام بندهای این قرارداد را مطالعه کردم و با آن موافقم</span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0EBE3]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5F5B55]">
                  <Calendar className="h-4 w-4 text-[#40916C]" />
                  فیش حقوقی آذر ۱۴۰۵ تأیید و آماده واریز است.
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#2D6A4F]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  ذخیره پروفایل و تایید قرارداد
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
