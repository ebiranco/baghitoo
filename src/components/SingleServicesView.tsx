import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatNumberFa,
  formatToman,
  SERVICE_CATEGORY_LABELS,
  toPersianDigits,
} from '../lib/format';
import type { ServiceCategoryCode, ServiceItem } from '../types/baghito';

interface SingleServicesViewProps {
  preselectedGardenerId?: string;
  onClearPreselectedGardener?: () => void;
  onRequestNewGarden?: () => void;
}

export const SingleServicesView: React.FC<SingleServicesViewProps> = ({
  preselectedGardenerId,
  onClearPreselectedGardener,
  onRequestNewGarden,
}) => {
  const { state, currentUser, bookSingleService, openCheckout, pushToast } = useBaghito();

  const [category, setCategory] = useState<'all' | ServiceCategoryCode>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'duration'>('default');

  // Booking modal state
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);
  const myGardens = useMemo(
    () =>
      state.gardens.filter(
        (g) => !currentUser || g.ownerId === currentUser.id || currentUser.role === 'admin',
      ),
    [state.gardens, currentUser],
  );
  const activeGardeners = useMemo(
    () => state.users.filter((u) => u.role === 'gardener' && u.status === 'active'),
    [state.users],
  );

  const [selectedGardenId, setSelectedGardenId] = useState<string>(myGardens[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [timeWindowFa, setTimeWindowFa] = useState<string>('۰۸:۰۰ تا ۱۱:۳۰');
  const [deliveryTiming, setDeliveryTiming] = useState<'separate_visit' | 'next_visit'>('separate_visit');
  const [preferredGardenerId, setPreferredGardenerId] = useState<string>(preselectedGardenerId || '');
  const [notes, setNotes] = useState<string>('');

  const activeServices = useMemo(
    () => state.services.filter((s) => s.active !== false),
    [state.services],
  );

  const filteredServices = useMemo(() => {
    const q = search.trim();
    const list = activeServices.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (
        q &&
        !s.nameFa.includes(q) &&
        !s.descriptionFa.includes(q) &&
        !SERVICE_CATEGORY_LABELS[s.category].includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => (a.basePriceToman ?? 99_999_999) - (b.basePriceToman ?? 99_999_999),
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.basePriceToman ?? 0) - (a.basePriceToman ?? 0));
    }
    if (sortBy === 'duration') {
      return [...list].sort((a, b) => a.durationMinutes - b.durationMinutes);
    }
    return list;
  }, [activeServices, category, search, sortBy]);

  const openBookingModal = (srv: ServiceItem) => {
    const gId = selectedGardenId || myGardens[0]?.id || '';
    const garden = myGardens.find((g) => g.id === gId);
    let initialQty = 1;
    if (srv.unitCode === 'per_tree' && garden) {
      initialQty = Math.max(1, Math.min(garden.treeCount, 5));
    } else if (srv.unitCode === 'per_m2' && garden) {
      initialQty = Math.max(1, Math.ceil(garden.areaM2 / 100));
    }
    setSelectedGardenId(gId);
    setQuantity(initialQty);
    setPreferredGardenerId(preselectedGardenerId || '');
    setNotes('');
    setBookingService(srv);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;
    if (!selectedGardenId) {
      pushToast('لطفاً ابتدا یک باغ ثبت کنید یا از لیست انتخاب نمایید.', 'error');
      return;
    }

    if (bookingService.basePriceToman === null) {
      pushToast(
        'درخواست بازدید کارشناسی و استعلام قیمت ثبت شد؛ سرپرست منطقه ظرف ۲ ساعت تماس می‌گیرد.',
        'success',
      );
      setBookingService(null);
      return;
    }

    const { order } = bookSingleService({
      serviceId: bookingService.id,
      gardenId: selectedGardenId,
      quantity,
      scheduledDate,
      timeWindowFa,
      preferredGardenerId: preferredGardenerId || undefined,
      deliveryTiming,
      notes: notes.trim() || undefined,
    });

    setBookingService(null);
    if (onClearPreselectedGardener) onClearPreselectedGardener();

    openCheckout({
      orderId: order.id,
      orderNumber: order.orderNumber,
      titleFa: order.items[0]?.titleFa || bookingService.nameFa,
      amountRial: order.totalAmountRial,
    });
  };

  const preselectedGardener = activeGardeners.find((g) => g.id === preselectedGardenerId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#081C15]">منوی خدمات موردی و تخصصی (بدون نیاز به اشتراک)</h2>
          <p className="mt-1 text-xs leading-6 text-[#5F5B55]">
            هر یک از خدمات ۹ گانه باقیتو را به‌صورت تکی با پرداخت مستقیم و شفاف رزرو کنید یا به بازدید دوره‌ای بعدی خود بیفزایید.
          </p>
        </div>
        {preselectedGardener && (
          <div className="flex items-center gap-2 rounded-xl border border-[#40916C] bg-[#F0F7F4] px-3.5 py-2 text-xs text-[#1B4332]">
            <UserCheck className="h-4 w-4 shrink-0" />
            <span>باغبان پیشنهادی: {preselectedGardener.fullName}</span>
            {onClearPreselectedGardener && (
              <button
                type="button"
                onClick={onClearPreselectedGardener}
                className="mr-1 rounded p-0.5 hover:bg-white"
                aria-label="حذف انتخاب باغبان"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-[#E8E0D5] bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F5B55]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بین خدمات (مثلاً هرس نخل، سمپاشی، آبیاری قطره‌ای...)"
              className="w-full rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/50 py-2.5 pr-9 pl-3 text-sm outline-none focus:border-[#40916C] focus:bg-white"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-[#E8E0D5] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1A1A1A] outline-none focus:border-[#40916C]"
          >
            <option value="default">مرتب‌سازی: دسته‌بندی استاندارد</option>
            <option value="price_asc">ارزان‌ترین تعرفه پایه</option>
            <option value="price_desc">گران‌ترین تعرفه پایه</option>
            <option value="duration">کوتاه‌ترین زمان اجرا</option>
          </select>
        </div>

        {/* 9 Category Tabs */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              category === 'all'
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#FAF6F0] text-[#5F5B55] hover:bg-[#EDE6DA]'
            }`}
          >
            همه دسته‌ها ({formatNumberFa(activeServices.length)})
          </button>
          {(Object.keys(SERVICE_CATEGORY_LABELS) as ServiceCategoryCode[]).map((catKey) => {
            const count = activeServices.filter((s) => s.category === catKey).length;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setCategory(catKey)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === catKey
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-[#FAF6F0] text-[#5F5B55] hover:bg-[#EDE6DA]'
                }`}
              >
                {SERVICE_CATEGORY_LABELS[catKey]} ({formatNumberFa(count)})
              </button>
            );
          })}
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-10 text-center text-sm text-[#5F5B55]">
          خدمتی مطابق جستجوی شما پیدا نشد.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((srv) => (
            <div
              key={srv.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E0D5] bg-white p-5 transition-all hover:border-[#40916C]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#F0F7F4] px-2.5 py-1 font-semibold text-[#1B4332]">
                    {SERVICE_CATEGORY_LABELS[srv.category]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#5F5B55] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    حدود {formatNumberFa(srv.durationMinutes)} دقیقه
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#081C15]">{srv.nameFa}</h3>
                <p className="mt-2 text-xs leading-6 text-[#5F5B55]">{srv.descriptionFa}</p>

                {srv.requiredSkills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {srv.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded border border-[#E8E0D5] bg-[#FAF6F0] px-2 py-0.5 text-[11px] text-[#4A4640]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-[#F0EBE3] pt-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#5F5B55]">{srv.unitFa}</p>
                  <p className="text-sm font-extrabold text-[#1B4332] tabular-nums">
                    {srv.basePriceToman ? formatToman(srv.basePriceToman) : 'استعلام قیمت'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openBookingModal(srv)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F] whitespace-nowrap shrink-0"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  {srv.basePriceToman ? 'رزرو و پرداخت' : 'درخواست کارشناسی'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {bookingService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/55 p-4 backdrop-blur-sm"
          onClick={() => setBookingService(null)}
        >
          <form
            onSubmit={handleConfirmBooking}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E8E0D5] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#40916C]">
                  {SERVICE_CATEGORY_LABELS[bookingService.category]}
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#081C15]">{bookingService.nameFa}</h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {myGardens.length === 0 ? (
              <div className="rounded-xl border border-[#D4A574] bg-[#F6EDE3] p-4 text-sm space-y-3">
                <p className="font-semibold text-[#081C15]">هنوز باغی در حساب شما ثبت نشده است.</p>
                {onRequestNewGarden && (
                  <button
                    type="button"
                    onClick={() => {
                      setBookingService(null);
                      onRequestNewGarden();
                    }}
                    className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                  >
                    ثبت اولین باغ روی نقشه
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                      انتخاب باغ
                    </label>
                    <select
                      value={selectedGardenId}
                      onChange={(e) => setSelectedGardenId(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#40916C]"
                    >
                      {myGardens.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.region})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                      تعداد / مقدار ({bookingService.unitFa})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm tabular-nums outline-none focus:border-[#40916C]"
                    />
                  </div>
                </div>

                {/* Delivery Timing Toggle */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                    نحوه اجرای خدمت
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryTiming('separate_visit')}
                      className={`rounded-xl border p-3 text-right text-xs font-semibold transition-colors ${
                        deliveryTiming === 'separate_visit'
                          ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                          : 'border-[#E8E0D5] text-[#5F5B55]'
                      }`}
                    >
                      <span className="block font-bold">بازدید مستقل در تاریخ انتخابی</span>
                      <span className="mt-0.5 block font-normal text-[11px]">
                        اعزام جداگانه بدون انتظار برای اشتراک
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryTiming('next_visit')}
                      className={`rounded-xl border p-3 text-right text-xs font-semibold transition-colors ${
                        deliveryTiming === 'next_visit'
                          ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                          : 'border-[#E8E0D5] text-[#5F5B55]'
                      }`}
                    >
                      <span className="block font-bold">افزودن به بازدید دوره‌ای بعدی</span>
                      <span className="mt-0.5 block font-normal text-[11px]">
                        انجام هم‌زمان با سرکشی ماهانه باغ
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-[#081C15]">
                      <Calendar className="h-3.5 w-3.5 text-[#40916C]" />
                      تاریخ پیشنهادی
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm outline-none focus:border-[#40916C]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                      بازه زمانی
                    </label>
                    <select
                      value={timeWindowFa}
                      onChange={(e) => setTimeWindowFa(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#40916C]"
                    >
                      <option value="۰۸:۰۰ تا ۱۱:۳۰">نوبت صبح (۰۸:۰۰ تا ۱۱:۳۰)</option>
                      <option value="۱۳:۳۰ تا ۱۷:۰۰">نوبت عصر (۱۳:۳۰ تا ۱۷:۰۰)</option>
                    </select>
                  </div>
                </div>

                {/* Preferred Gardener Picker */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-[#081C15]">
                    <Star className="h-3.5 w-3.5 text-[#D4A574]" />
                    انتخاب باغبان ترجیحی (اختیاری)
                  </label>
                  <select
                    value={preferredGardenerId}
                    onChange={(e) => setPreferredGardenerId(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  >
                    <option value="">پیشنهاد هوشمند باقیتو (نزدیک‌ترین متخصص با امتیاز بالا)</option>
                    {activeGardeners.map((g) => {
                      const skillMatch = bookingService.requiredSkills.some((sk) =>
                        g.skills?.includes(sk),
                      );
                      return (
                        <option key={g.id} value={g.id}>
                          {g.fullName} — {g.region} · امتیاز{' '}
                          {toPersianDigits(g.rating?.toFixed(1) || '۴.۸')} ★
                          {skillMatch ? ' (متخصص مرتبط)' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <p className="mt-1 text-[11px] text-[#5F5B55]">
                    در صورت مرخصی یا تکمیل ظرفیت باغبان انتخابی در روز موردنظر، نزدیک‌ترین متخصص هم‌تراز با اطلاع قبلی اعزام می‌شود.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#081C15]">
                    توضیحات تکمیلی برای باغبان (اختیاری)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: دو اصله درخت نارنج سمت استخر نیاز به هرس بیشتر دارند."
                    className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>

                <div className="rounded-xl bg-[#FAF6F0] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#5F5B55]">مبلغ نهایی پرداخت آنلاین</p>
                    <p className="mt-0.5 text-xs text-[#1B4332]">
                      پرداخت مستقیم و قطعی از طریق زرین‌پال
                    </p>
                  </div>
                  <p className="text-lg font-extrabold text-[#1B4332] tabular-nums">
                    {bookingService.basePriceToman
                      ? formatToman(bookingService.basePriceToman * quantity)
                      : 'برآورد پس از بازدید'}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingService(null)}
                    className="rounded-xl border border-[#E8E0D5] px-4 py-2.5 text-xs font-semibold text-[#5F5B55]"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#2D6A4F]"
                  >
                    {bookingService.basePriceToman ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        تأیید و پرداخت آنلاین
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        ثبت درخواست کارشناسی رایگان
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
