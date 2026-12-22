import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  MapPin,
  PackageCheck,
  Search,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trees,
  Wrench,
  X,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatAcquisitionSourceFa,
  formatNumberFa,
  formatOrderStatusFa,
  formatPersianDate,
  formatToman,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import type { User } from '../types/baghito';

export const AdminCustomersView: React.FC = () => {
  const { state, updateUserStatus } = useBaghito();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

  const customers = useMemo(
    () =>
      state.users
        .filter((u) => u.role === 'customer')
        .filter((c) => {
          const q = search.trim();
          return (
            !q ||
            c.fullName.includes(q) ||
            c.mobile.includes(q) ||
            (c.city || '').includes(q) ||
            (c.referralCode || '').toLowerCase().includes(q.toLowerCase())
          );
        }),
    [state.users, search],
  );

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-[#081C15]">
            مدیریت مشتریان و پرونده ۳۶۰ درجه ({formatNumberFa(customers.length)} مالک باغ)
          </h2>
          <p className="mt-1 text-xs text-[#5F5B55]">
            مشاهده مشخصات کامل باغ‌ها، امتیازها و نظرات رضایت پس از بازدید، قراردادها و سفارش‌های خدمات موردی هر مشتری
          </p>
        </div>
        <div className="relative min-w-[260px]">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A847B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام، موبایل، شهر یا کد معرف..."
            className="w-full rounded-lg border border-[#E8E0D5] bg-[#FAF6F0]/60 py-2 pr-9 pl-3 text-sm outline-none focus:border-[#40916C]"
          />
        </div>
      </div>

      {/* Customers Directory Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
              <th className="p-4">مشتری</th>
              <th className="p-4">کانال جذب / کد معرف</th>
              <th className="p-4">تعداد باغ و قرارداد</th>
              <th className="p-4">سفارش‌های موردی</th>
              <th className="p-4">میانگین رضایت</th>
              <th className="p-4">مجموع پرداختی</th>
              <th className="p-4 text-left">پرونده کامل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE3]">
            {customers.map((c) => {
              const custGardens = state.gardens.filter((g) => g.ownerId === c.id);
              const custContracts = state.contracts.filter((cnt) => cnt.customerId === c.id);
              const custSingleOrders = state.orders.filter(
                (o) => o.customerId === c.id && o.orderType === 'single_service',
              );
              const custReviews = state.visits.filter(
                (v) => v.customerId === c.id && typeof v.customerRating === 'number',
              );
              const avgRating =
                custReviews.length > 0
                  ? (
                      custReviews.reduce((acc, v) => acc + (v.customerRating || 5), 0) /
                      custReviews.length
                    ).toFixed(1)
                  : null;
              const totalPaidToman = state.orders
                .filter((o) => o.customerId === c.id && (o.status === 'paid' || o.status === 'completed'))
                .reduce((sum, o) => sum + rialToToman(o.totalAmountRial), 0);

              return (
                <tr key={c.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.avatarUrl}
                        alt={c.fullName}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-full border border-[#E8E0D5] object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#081C15]">{c.fullName}</p>
                        <p className="text-xs text-[#5F5B55] tabular-nums">
                          {toPersianDigits(c.mobile)} · {c.city}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs">
                    <p className="font-semibold text-[#1B4332]">
                      {c.acquisitionSource ? formatAcquisitionSourceFa(c.acquisitionSource) : 'مستقیم'}
                    </p>
                    <p className="text-[#5F5B55] tabular-nums" dir="ltr">
                      {c.referralCode || '—'}
                    </p>
                  </td>
                  <td className="p-4 text-xs tabular-nums">
                    <p className="font-semibold text-[#081C15]">{formatNumberFa(custGardens.length)} باغ</p>
                    <p className="text-[#5F5B55]">{formatNumberFa(custContracts.length)} قرارداد</p>
                  </td>
                  <td className="p-4 text-xs tabular-nums">
                    <span className="rounded bg-[#FAF6F0] px-2 py-1 font-semibold text-[#1B4332] border border-[#E8E0D5]">
                      {formatNumberFa(custSingleOrders.length)} خدمت موردی
                    </span>
                  </td>
                  <td className="p-4 text-xs tabular-nums">
                    {avgRating ? (
                      <span className="inline-flex items-center gap-1 font-bold text-[#8C5E14]">
                        <Star className="h-3.5 w-3.5 fill-[#D4A574] text-[#D4A574]" />
                        {toPersianDigits(avgRating)} ({formatNumberFa(custReviews.length)} نظر)
                      </span>
                    ) : (
                      <span className="text-[#8A847B]">بدون نظر ثبت‌شده</span>
                    )}
                  </td>
                  <td className="p-4 text-xs font-bold text-[#1B4332] tabular-nums">
                    {totalPaidToman > 0 ? formatToman(totalPaidToman) : '۰ تومان'}
                  </td>
                  <td className="p-4 text-left">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        مشاهده پرونده
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateUserStatus(c.id, c.status === 'active' ? 'suspended' : 'active')
                        }
                        className="rounded-lg border border-[#E8E0D5] px-2.5 py-1.5 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
                      >
                        {c.status === 'active' ? 'تعلیق' : 'فعال'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Customer 360 Profile Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-xl space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8E0D5] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedCustomer.avatarUrl}
                  alt={selectedCustomer.fullName}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border border-[#E8E0D5] object-cover"
                />
                <div>
                  <h3 className="text-lg font-bold text-[#081C15]">{selectedCustomer.fullName}</h3>
                  <p className="text-xs text-[#5F5B55] tabular-nums">
                    موبایل: {toPersianDigits(selectedCustomer.mobile)} · شهر: {selectedCustomer.city} · کانال جذب:{' '}
                    {selectedCustomer.acquisitionSource
                      ? formatAcquisitionSourceFa(selectedCustomer.acquisitionSource)
                      : 'مستقیم'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Section 1: Customer Garden Profiles */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <Trees className="h-4 w-4" />
                <h4 className="text-sm font-bold">پروفایل باغ‌های ثبت‌شده</h4>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {state.gardens
                  .filter((g) => g.ownerId === selectedCustomer.id)
                  .map((g) => (
                    <div key={g.id} className="rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/60 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#081C15]">{g.name}</span>
                        <span className="rounded bg-[#E8F3ED] px-2 py-0.5 text-[11px] font-bold text-[#1B4332]">
                          {g.region}
                        </span>
                      </div>
                      <p className="flex items-center gap-1 text-xs text-[#5F5B55]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {g.address}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-[#4A4640] tabular-nums">
                        <span>مساحت: {formatNumberFa(g.areaM2)} مترمربع</span>
                        <span>تعداد درخت: {formatNumberFa(g.treeCount)} اصله</span>
                        <span>آبیاری: {g.hasIrrigation === 'yes' ? 'قطره‌ای دارد' : 'دستی / نامشخص'}</span>
                      </div>
                    </div>
                  ))}
                {state.gardens.filter((g) => g.ownerId === selectedCustomer.id).length === 0 && (
                  <p className="text-xs text-[#5F5B55]">باغی برای این مشتری ثبت نشده است.</p>
                )}
              </div>
            </div>

            {/* Section 2: Completed Visits with Satisfaction + Rating + Review */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <CheckCircle2 className="h-4 w-4" />
                <h4 className="text-sm font-bold">بازدیدهای انجام‌شده و نظرات رضایت مشتری</h4>
              </div>
              <div className="space-y-3">
                {state.visits
                  .filter((v) => v.customerId === selectedCustomer.id && (v.customerReview || v.customerRating))
                  .map((v) => {
                    const gardener = state.users.find((u) => u.id === v.gardenerId);
                    const garden = state.gardens.find((g) => g.id === v.gardenId);
                    return (
                      <div key={v.id} className="rounded-xl border border-[#E8E0D5] bg-white p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#081C15]">
                              {garden?.name || 'باغ ویلا'} — {v.visitTypeFa}
                            </p>
                            <p className="text-xs text-[#5F5B55]">
                              باغبان: {gardener?.fullName || 'باغبان'} · تاریخ: {formatPersianDate(v.scheduledDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {v.customerSatisfaction !== false ? (
                              <span className="inline-flex items-center gap-1 rounded bg-[#E8F3ED] px-2.5 py-1 text-xs font-bold text-[#1B4332]">
                                <ThumbsUp className="h-3.5 w-3.5" />
                                راضی
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2.5 py-1 text-xs font-bold text-[#C1121F]">
                                <ThumbsDown className="h-3.5 w-3.5" />
                                ناراضی
                              </span>
                            )}
                            {typeof v.customerRating === 'number' && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#F6EDE3] px-2.5 py-1 text-xs font-bold text-[#8C5E14] tabular-nums">
                                <Star className="h-3.5 w-3.5 fill-[#D4A574] text-[#D4A574]" />
                                {toPersianDigits(v.customerRating)} از ۵
                              </span>
                            )}
                          </div>
                        </div>
                        {v.customerReview && (
                          <p className="rounded-lg bg-[#FAF6F0] p-3 text-xs text-[#1A1A1A] leading-relaxed">
                            «{v.customerReview}»
                          </p>
                        )}
                      </div>
                    );
                  })}
                {state.visits.filter((v) => v.customerId === selectedCustomer.id && v.customerRating).length === 0 && (
                  <p className="text-xs text-[#5F5B55]">هنوز نظرسنجی پس از بازدید برای این مشتری ثبت نشده است.</p>
                )}
              </div>
            </div>

            {/* Section 3: Single-Service Orders + Subscriptions */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <Wrench className="h-4 w-4" />
                  <h4 className="text-sm font-bold">تاریخچه سفارش خدمات موردی</h4>
                </div>
                <div className="divide-y divide-[#F0EBE3] rounded-xl border border-[#E8E0D5]">
                  {state.orders
                    .filter((o) => o.customerId === selectedCustomer.id && o.orderType === 'single_service')
                    .map((o) => {
                      const st = formatOrderStatusFa(o.status);
                      return (
                        <div key={o.id} className="p-3 text-xs flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#081C15]">{o.items[0]?.titleFa || 'خدمت موردی'}</p>
                            <p className="text-[#5F5B55] tabular-nums">
                              {toPersianDigits(o.orderNumber)} · {formatPersianDate(o.createdAt)}
                            </p>
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-[#1B4332] tabular-nums">
                              {formatToman(rialToToman(o.totalAmountRial))}
                            </p>
                            <p className={`font-semibold ${st.colorClass}`}>{st.label}</p>
                          </div>
                        </div>
                      );
                    })}
                  {state.orders.filter((o) => o.customerId === selectedCustomer.id && o.orderType === 'single_service')
                    .length === 0 && (
                    <p className="p-4 text-center text-xs text-[#5F5B55]">سفارش خدمت موردی ثبت نشده است.</p>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <PackageCheck className="h-4 w-4" />
                  <h4 className="text-sm font-bold">قراردادهای اشتراک و فروشگاه</h4>
                </div>
                <div className="divide-y divide-[#F0EBE3] rounded-xl border border-[#E8E0D5]">
                  {state.contracts
                    .filter((cnt) => cnt.customerId === selectedCustomer.id)
                    .map((cnt) => {
                      const pkg = state.packages.find((p) => p.id === cnt.packageId);
                      return (
                        <div key={cnt.id} className="p-3 text-xs flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#081C15]">
                              {pkg?.nameFa || 'بسته اشتراک'} ({cnt.withMaterials ? 'با مواد' : 'بدون مواد'})
                            </p>
                            <p className="text-[#5F5B55] tabular-nums">{toPersianDigits(cnt.contractNumber)}</p>
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-[#1B4332] tabular-nums">
                              {formatToman(rialToToman(cnt.monthlyPriceRial))}
                            </p>
                            <p className="text-[#2D6A4F] font-semibold">
                              {cnt.status === 'active' ? 'فعال' : 'معوق / متوقف'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  {state.contracts.filter((cnt) => cnt.customerId === selectedCustomer.id).length === 0 && (
                    <p className="p-4 text-center text-xs text-[#5F5B55]">قرارداد اشتراک فعالی وجود ندارد.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
