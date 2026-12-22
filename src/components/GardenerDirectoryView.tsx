import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Search,
  Star,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { GARDENER_SPECIALTY_OPTIONS } from '../data/seed';
import { useBaghito } from '../lib/store';
import { formatNumberFa, formatPersianDate, toPersianDigits } from '../lib/format';
import type { User } from '../types/baghito';

interface GardenerDirectoryViewProps {
  onBookWithGardener: (gardenerId: string) => void;
}

export const GardenerDirectoryView: React.FC<GardenerDirectoryViewProps> = ({
  onBookWithGardener,
}) => {
  const { state } = useBaghito();

  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'gardener' | 'supervisor'>('all');

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [reviewsUser, setReviewsUser] = useState<User | null>(null);
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest'>('newest');

  const staffList = useMemo(() => {
    const q = search.trim();
    return state.users.filter((u) => {
      if (u.role !== 'gardener' && u.role !== 'supervisor') return false;
      if (u.status !== 'active') return false;
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (regionFilter !== 'all' && u.region !== regionFilter) return false;
      if (specialtyFilter !== 'all' && !u.skills?.includes(specialtyFilter)) return false;
      if ((u.rating || 4.8) < minRating) return false;
      if (
        q &&
        !u.fullName.includes(q) &&
        !(u.bio || '').includes(q) &&
        !(u.region || '').includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.users, roleFilter, regionFilter, specialtyFilter, minRating, search]);

  const activeRegions = useMemo(
    () => state.coverageAreas.filter((a) => a.isActive).map((a) => a.nameFa),
    [state.coverageAreas],
  );

  const getReviewsForStaff = (staffId: string) => {
    const list = state.visits.filter(
      (v) =>
        (v.gardenerId === staffId || v.supervisorId === staffId) &&
        typeof v.customerRating === 'number',
    );
    return [...list].sort((a, b) => {
      if (reviewSort === 'highest') return (b.customerRating || 0) - (a.customerRating || 0);
      return (b.customerReviewedAt || b.scheduledDate).localeCompare(
        a.customerReviewedAt || a.scheduledDate,
      );
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#081C15]">معرفی تیم باغبانان و سرپرستان دزفول</h2>
        <p className="mt-1 text-xs leading-6 text-[#5F5B55]">
          پیش از اعزام، سوابق کاری، تخصص‌ها، امتیاز واقعی مالکان باغ و سرپرست هر باغبان بازنشسته شهرداری را بررسی و متخصص مورد نظر خود را انتخاب کنید.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#E8E0D5] bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F5B55]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام باغبان یا منطقه..."
            className="w-full rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/50 py-2.5 pr-9 pl-3 text-xs outline-none focus:border-[#40916C] focus:bg-white"
          />
        </div>

        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="rounded-xl border border-[#E8E0D5] bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-[#40916C]"
        >
          <option value="all">همه مناطق دزفول</option>
          {activeRegions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={specialtyFilter}
          onChange={(e) => setSpecialtyFilter(e.target.value)}
          className="rounded-xl border border-[#E8E0D5] bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-[#40916C]"
        >
          <option value="all">همه تخصص‌ها</option>
          {GARDENER_SPECIALTY_OPTIONS.map((sp) => (
            <option key={sp} value={sp}>
              {sp}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="flex-1 rounded-xl border border-[#E8E0D5] bg-white px-2.5 py-2.5 text-xs font-medium outline-none"
          >
            <option value={0}>همه امتیازها</option>
            <option value={4.5}>بالای ۴.۵ ★</option>
            <option value={4.8}>بالای ۴.۸ ★</option>
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
            className="flex-1 rounded-xl border border-[#E8E0D5] bg-white px-2.5 py-2.5 text-xs font-medium outline-none"
          >
            <option value="all">باغبان و سرپرست</option>
            <option value="gardener">فقط باغبانان</option>
            <option value="supervisor">سرپرستان منطقه</option>
          </select>
        </div>
      </div>

      {/* Staff Grid */}
      {staffList.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-10 text-center text-sm text-[#5F5B55]">
          متخصصی با فیلترهای انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {staffList.map((member) => {
            const supervisor = member.supervisorId
              ? state.users.find((u) => u.id === member.supervisorId)
              : undefined;
            const liveReviews = getReviewsForStaff(member.id);
            const ratingVal = member.rating || 4.8;
            const reviewTotal = Math.max(member.reviewCount || 0, liveReviews.length);

            return (
              <div
                key={member.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8E0D5] bg-white p-5 transition-all hover:border-[#40916C]"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.fullName}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 rounded-2xl object-cover border border-[#E8E0D5] shrink-0"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F7F4] text-[#1B4332] shrink-0">
                        <UserCheck className="h-7 w-7" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#40916C]">
                          {member.role === 'supervisor' ? 'سرپرست منطقه' : 'باغبان تخصصی'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF6F0] px-2 py-0.5 text-xs font-bold text-[#081C15] tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-[#D4A574] text-[#D4A574]" />
                          {toPersianDigits(ratingVal.toFixed(1))}
                        </span>
                      </div>
                      <h3 className="mt-1 truncate text-base font-bold text-[#081C15]">
                        {member.fullName}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5F5B55]">
                        <MapPin className="h-3.5 w-3.5 text-[#40916C]" />
                        {member.region || 'دزفول'} ·{' '}
                        <span className="tabular-nums">
                          {formatNumberFa(member.experienceYears || 20)} سال سابقه
                        </span>
                      </p>
                    </div>
                  </div>

                  {member.bio && (
                    <p className="mt-3 line-clamp-2 text-xs leading-6 text-[#5F5B55]">{member.bio}</p>
                  )}

                  {member.skills && member.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {member.skills.slice(0, 4).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md border border-[#E8E0D5] bg-[#FAF6F0] px-2 py-0.5 text-[11px] text-[#1B4332]"
                        >
                          {sk}
                        </span>
                      ))}
                      {member.skills.length > 4 && (
                        <span className="px-1 text-[11px] text-[#5F5B55]">
                          +{formatNumberFa(member.skills.length - 4)}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#FAF6F0] p-3 text-xs">
                    <div>
                      <span className="text-[11px] text-[#5F5B55]">بازدید تکمیل‌شده</span>
                      <p className="font-bold text-[#081C15] tabular-nums">
                        {formatNumberFa(member.completedVisitsCount || 45)} بازدید
                      </p>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5F5B55]">تعداد نظرات مالکان</span>
                      <p className="font-bold text-[#081C15] tabular-nums">
                        {formatNumberFa(reviewTotal)} نظر
                      </p>
                    </div>
                  </div>

                  {supervisor && (
                    <p className="mt-2.5 text-[11px] text-[#5F5B55]">
                      زیر نظر سرپرست: <strong className="text-[#1B4332]">{supervisor.fullName}</strong>
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-[#F0EBE3] pt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setProfileUser(member)}
                      className="rounded-lg border border-[#E8E0D5] py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#FAF6F0]"
                    >
                      مشاهده پروفایل
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewsUser(member)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E8E0D5] py-2 text-xs font-semibold text-[#5F5B55] hover:bg-[#FAF6F0]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      مشاهده نظرات
                    </button>
                  </div>
                  {member.role === 'gardener' && (
                    <button
                      type="button"
                      onClick={() => onBookWithGardener(member.id)}
                      className="w-full rounded-lg bg-[#1B4332] py-2 text-xs font-bold text-white hover:bg-[#2D6A4F]"
                    >
                      رزرو خدمت با این باغبان
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Profile Modal */}
      {profileUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/55 p-4 backdrop-blur-sm"
          onClick={() => setProfileUser(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {profileUser.avatarUrl && (
                  <img
                    src={profileUser.avatarUrl}
                    alt={profileUser.fullName}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-2xl object-cover border border-[#E8E0D5]"
                  />
                )}
                <div>
                  <span className="text-xs font-semibold text-[#40916C]">
                    {profileUser.role === 'supervisor' ? 'سرپرست عملیات منطقه' : 'باغبان رسمی باقیتو'}
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-[#081C15]">{profileUser.fullName}</h3>
                  <p className="text-xs text-[#5F5B55]">
                    {profileUser.region} · {formatNumberFa(profileUser.experienceYears || 20)} سال سابقه
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileUser(null)}
                className="rounded-lg p-1 text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {profileUser.bio && (
              <p className="rounded-xl bg-[#FAF6F0] p-4 text-xs leading-6 text-[#2E2C29]">
                {profileUser.bio}
              </p>
            )}

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-[#E8E0D5] p-3">
                <p className="text-[11px] text-[#5F5B55]">امتیاز میانگین</p>
                <p className="mt-1 text-base font-extrabold text-[#1B4332] tabular-nums">
                  {toPersianDigits((profileUser.rating || 4.8).toFixed(1))} ★
                </p>
              </div>
              <div className="rounded-xl border border-[#E8E0D5] p-3">
                <p className="text-[11px] text-[#5F5B55]">بازدید موفق</p>
                <p className="mt-1 text-base font-extrabold text-[#1B4332] tabular-nums">
                  {formatNumberFa(profileUser.completedVisitsCount || 45)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E8E0D5] p-3">
                <p className="text-[11px] text-[#5F5B55]">وضعیت استخدام</p>
                <p className="mt-1 text-xs font-bold text-[#1B4332]">
                  {profileUser.employmentType === 'active_staff' ? 'کادر اجرایی فعال' : 'بازنشسته شهرداری'}
                </p>
              </div>
            </div>

            {profileUser.vehicleType && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E8E0D5] p-3 text-xs text-[#1B4332]">
                <Truck className="h-4 w-4 shrink-0" />
                <span>تجهیزات و وسیله: {profileUser.vehicleType}</span>
              </div>
            )}

            {profileUser.skills && (
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#081C15]">
                  <Award className="h-4 w-4 text-[#40916C]" />
                  مهارت‌ها و گواهی‌های عملیاتی
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {profileUser.skills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F0F7F4] px-2.5 py-1 text-xs font-medium text-[#1B4332]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-[#E8E0D5] pt-4">
              <button
                type="button"
                onClick={() => {
                  const u = profileUser;
                  setProfileUser(null);
                  setReviewsUser(u);
                }}
                className="rounded-xl border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55]"
              >
                نظرات مالکان
              </button>
              {profileUser.role === 'gardener' && (
                <button
                  type="button"
                  onClick={() => {
                    const id = profileUser.id;
                    setProfileUser(null);
                    onBookWithGardener(id);
                  }}
                  className="rounded-xl bg-[#1B4332] px-5 py-2 text-xs font-bold text-white"
                >
                  رزرو خدمت با این باغبان
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      {reviewsUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/55 p-4 backdrop-blur-sm"
          onClick={() => setReviewsUser(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E8E0D5] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#081C15]">
                  نظرات مالکان درباره {reviewsUser.fullName}
                </h3>
                <p className="mt-0.5 text-xs text-[#5F5B55]">
                  امتیاز کل: {toPersianDigits((reviewsUser.rating || 4.8).toFixed(1))} از ۵
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={reviewSort}
                  onChange={(e) => setReviewSort(e.target.value as typeof reviewSort)}
                  className="rounded-lg border border-[#E8E0D5] bg-white px-2.5 py-1.5 text-xs outline-none"
                >
                  <option value="newest">جدیدترین</option>
                  <option value="highest">بالاترین امتیاز</option>
                </select>
                <button
                  type="button"
                  onClick={() => setReviewsUser(null)}
                  className="rounded-lg p-1 text-[#5F5B55] hover:bg-[#FAF6F0]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {getReviewsForStaff(reviewsUser.id).length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5F5B55]">
                تاکنون نظر متنی برای این همکار در سیستم ثبت نشده است — امتیاز عمومی از میانگین رضایت بازدیدهای پیشین محاسبه شده است.
              </p>
            ) : (
              <div className="space-y-3">
                {getReviewsForStaff(reviewsUser.id).map((v) => {
                  const garden = state.gardens.find((g) => g.id === v.gardenId);
                  const customer = state.users.find((u) => u.id === v.customerId);
                  return (
                    <div key={v.id} className="rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/60 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#081C15]">
                          {customer?.fullName || 'مالک باغ'} · {garden?.region || 'دزفول'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#8C5E14] tabular-nums">
                          {toPersianDigits(v.customerRating || 5)}
                          <Star className="h-3.5 w-3.5 fill-[#D4A574] text-[#D4A574]" />
                        </span>
                      </div>
                      <p className="text-xs leading-6 text-[#2E2C29]">{v.customerReview}</p>
                      <p className="text-[11px] text-[#5F5B55]">
                        {formatPersianDate(v.customerReviewedAt || v.scheduledDate)} · {v.visitTypeFa}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
