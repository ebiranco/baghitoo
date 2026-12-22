import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Gift,
  Home,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trees,
  User as UserIcon,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import {
  formatCategoryFa,
  formatGroundTypeFa,
  formatNumberFa,
  formatOrderStatusFa,
  formatOrderTypeFa,
  formatPersianDate,
  formatToman,
  formatVisitStatusFa,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import { Logo } from './Logo';
import { DezfulMap } from './DezfulMap';
import { NewGardenWizard } from './NewGardenWizard';
import { AIDiagnosisView } from './AIDiagnosisView';
import { PWAInstallButton } from './PWAInstallBanner';
import { SingleServicesView } from './SingleServicesView';
import { GardenerDirectoryView } from './GardenerDirectoryView';
import { LogoutConfirmButton } from './LogoutConfirmButton';
import type { Article, Garden, Product, Visit } from '../types/baghito';

const VisitReviewCard: React.FC<{ visit: Visit }> = ({ visit }) => {
  const { state, submitVisitReview, pushToast } = useBaghito();
  const [satisfied, setSatisfied] = useState<boolean>(true);
  const [disputeReason, setDisputeReason] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [reviewText, setReviewText] = useState<string>('');

  const garden = state.gardens.find((g) => g.id === visit.gardenId);
  const gardener = state.users.find((u) => u.id === visit.gardenerId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!satisfied && disputeReason.trim().length < 5) {
      pushToast('لطفاً علت عدم رضایت خود را به‌صورت کوتاه بنویسید.', 'error');
      return;
    }
    submitVisitReview(visit.id, {
      satisfied,
      disputeReason: satisfied ? undefined : disputeReason.trim(),
      rating,
      review:
        reviewText.trim() ||
        (satisfied ? 'کیفیت خدمات و رسیدگی باغ عالی بود.' : disputeReason.trim()),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#D4A574] bg-[#FBF6EF] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-md bg-[#1B4332] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            بازدید تکمیل‌شده — در انتظار امتیاز و نظر شما
          </span>
          <h3 className="mt-2 text-base font-bold text-[#081C15]">
            {garden?.name || 'باغ'} · {visit.visitTypeFa}
          </h3>
          <p className="mt-0.5 text-xs text-[#5F5B55]">
            تاریخ: {formatPersianDate(visit.scheduledDate)} · باغبان:{' '}
            <strong>{gardener?.fullName || 'تیم باقیتو'}</strong>
          </p>
        </div>
      </div>

      {/* Before / After Photos */}
      {(visit.beforePhotoUrl || visit.afterPhotoUrl) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {visit.beforePhotoUrl && (
            <div className="overflow-hidden rounded-xl border border-[#E8E0D5] bg-white p-2">
              <img
                src={visit.beforePhotoUrl}
                alt="عکس قبل از بازدید"
                referrerPolicy="no-referrer"
                className="h-44 w-full rounded-lg object-cover"
              />
              <p className="mt-2 px-1 text-xs font-medium text-[#5F5B55]">عکس قبل از انجام کار</p>
            </div>
          )}
          {visit.afterPhotoUrl && (
            <div className="overflow-hidden rounded-xl border border-[#E8E0D5] bg-white p-2">
              <img
                src={visit.afterPhotoUrl}
                alt="عکس بعد از بازدید"
                referrerPolicy="no-referrer"
                className="h-44 w-full rounded-lg object-cover"
              />
              <p className="mt-2 px-1 text-xs font-medium text-[#1B4332]">عکس بعد از انجام کار</p>
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      <div className="grid gap-3 rounded-xl bg-white p-4 text-xs border border-[#E8E0D5] sm:grid-cols-2">
        <div>
          <span className="font-bold text-[#081C15]">گزارش باغبان:</span>
          <p className="mt-1 leading-6 text-[#4A4640]">{visit.gardenerNotes || 'انجام شد.'}</p>
        </div>
        <div>
          <span className="font-bold text-[#1B4332]">تأیید کیفی سرپرست:</span>
          <p className="mt-1 leading-6 text-[#4A4640]">
            {visit.supervisorNotes || 'تأیید شده توسط سرپرست منطقه.'}
          </p>
        </div>
      </div>

      {/* Satisfaction Toggle */}
      <div className="space-y-3 rounded-xl bg-white p-4 border border-[#E8E0D5]">
        <p className="text-sm font-bold text-[#081C15]">آیا از این بازدید راضی بودید؟</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSatisfied(true)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-colors ${
              satisfied
                ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                : 'border-[#E8E0D5] text-[#5F5B55] hover:bg-[#FAF6F0]'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            بله، راضی هستم
          </button>
          <button
            type="button"
            onClick={() => {
              setSatisfied(false);
              if (rating > 3) setRating(2);
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-colors ${
              !satisfied
                ? 'border-[#C1121F] bg-red-50 text-[#C1121F]'
                : 'border-[#E8E0D5] text-[#5F5B55] hover:bg-[#FAF6F0]'
            }`}
          >
            <ThumbsDown className="h-4 w-4" />
            نه، راضی نبودم
          </button>
        </div>

        {!satisfied && (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#C1121F]">
              علت نارضایتی (الزامی برای پیگیری و اعزام اصلاحی رایگان):
            </label>
            <textarea
              rows={2}
              required
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="مثال: علف‌های هرز اطراف آلاچیق کامل تمیز نشده بودند."
              className="w-full rounded-xl border border-red-200 px-3 py-2 text-xs outline-none focus:border-[#C1121F]"
            />
          </div>
        )}

        {/* 5-Star Rating */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs font-semibold text-[#081C15]">امتیاز به کیفیت کار:</span>
          <div className="flex items-center gap-1" dir="ltr">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 transition-transform hover:scale-110"
                aria-label={`امتیاز ${star}`}
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= rating
                      ? 'fill-[#D4A574] text-[#D4A574]'
                      : 'text-[#D8CFC2]'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-[#1B4332] tabular-nums">
              {toPersianDigits(rating)} / ۵
            </span>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#5F5B55]">
            نظر شما درباره کیفیت کار و برخورد باغبان
          </label>
          <textarea
            rows={2}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="تجربه خود را بنویسید تا به دیگر مالکان و ارتقای کیفیت تیم کمک کند..."
            className="w-full rounded-xl border border-[#E8E0D5] px-3 py-2 text-xs outline-none focus:border-[#40916C]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#2D6A4F]"
          >
            <CheckCircle2 className="h-4 w-4" />
            ثبت نظر
          </button>
        </div>
      </div>
    </form>
  );
};

export const CustomerPanel: React.FC = () => {
  const {
    state,
    currentUser,
    setActiveView,
    customerTab,
    setCustomerTab,
    toggleContractStatus,
    openCheckout,
    addPlant,
    addToCart,
    updateCartQty,
    checkoutCart,
    updateCurrentUser,
    pushToast,
  } = useBaghito();

  const [selectedGardenId, setSelectedGardenId] = useState<string | null>(null);
  const [gardenDetailTab, setGardenDetailTab] = useState<'info' | 'plants' | 'timeline' | 'reports'>('info');
  const [newPlantSpecies, setNewPlantSpecies] = useState('');
  const [newPlantCount, setNewPlantCount] = useState(1);
  const [storeCat, setStoreCat] = useState<'all' | Product['category']>('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);
  const [profileName, setProfileName] = useState(currentUser?.fullName || '');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');
  const [preselectedGardenerId, setPreselectedGardenerId] = useState<string | undefined>();

  const myGardens = useMemo(
    () =>
      state.gardens.filter(
        (g) => !currentUser || g.ownerId === currentUser.id || currentUser.role === 'admin',
      ),
    [state.gardens, currentUser],
  );

  const myContracts = useMemo(
    () =>
      state.contracts.filter(
        (c) => !currentUser || c.customerId === currentUser.id || currentUser.role === 'admin',
      ),
    [state.contracts, currentUser],
  );

  const myOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => !currentUser || o.customerId === currentUser.id || currentUser.role === 'admin',
      ),
    [state.orders, currentUser],
  );

  const myVisits = useMemo(
    () =>
      state.visits.filter(
        (v) => !currentUser || v.customerId === currentUser.id || currentUser.role === 'admin',
      ),
    [state.visits, currentUser],
  );

  const myReferralsCount = useMemo(
    () => state.referrals.filter((r) => r.referrerId === currentUser?.id).length,
    [state.referrals, currentUser],
  );

  const hasWithoutMaterialsContract = myContracts.some((c) => !c.withMaterials && c.status === 'active');

  const cartCount = state.cart.reduce((sum, ci) => sum + ci.quantity, 0);
  const cartTotalToman = state.cart.reduce((sum, ci) => {
    const p = state.products.find((pr) => pr.id === ci.productId);
    return sum + (p ? p.priceToman * ci.quantity : 0);
  }, 0);

  const selectedGarden: Garden | undefined = myGardens.find((g) => g.id === selectedGardenId);
  const nextVisit = myVisits.find((v) => v.status === 'scheduled');
  const awaitingMyReview = myVisits.filter((v) => v.status === 'awaiting_customer');

  const filteredProducts = useMemo(() => {
    const active = state.products.filter((p) => p.active !== false);
    return storeCat === 'all' ? active : active.filter((p) => p.category === storeCat);
  }, [state.products, storeCat]);

  const navItems = [
    { id: 'overview', label: 'داشبورد', icon: Home },
    { id: 'services', label: 'خدمات موردی', icon: Wrench },
    { id: 'gardeners', label: 'باغبانان ما', icon: Users },
    { id: 'gardens', label: 'باغ‌های من', icon: Trees },
    { id: 'new-garden', label: 'ثبت باغ جدید', icon: Plus },
    { id: 'contracts', label: 'قراردادها', icon: FileText },
    { id: 'orders', label: 'سفارش‌ها', icon: CreditCard },
    { id: 'ai-diagnosis', label: 'تشخیص هوشمند', icon: Camera },
    { id: 'store', label: 'فروشگاه', icon: ShoppingBag },
    { id: 'education', label: 'آموزش', icon: BookOpen },
    { id: 'profile', label: 'پروفایل', icon: UserIcon },
  ];

  const handleCheckoutCart = () => {
    const order = checkoutCart();
    if (!order) return;
    setCartOpen(false);
    openCheckout({
      orderId: order.id,
      orderNumber: order.orderNumber,
      titleFa: `خرید فروشگاه (${formatNumberFa(order.items.length)} قلم کالا)`,
      amountRial: order.totalAmountRial,
    });
  };

  const handleBookWithGardener = (gardenerId: string) => {
    setPreselectedGardenerId(gardenerId);
    setCustomerTab('services');
  };

  const copyReferralCode = () => {
    const code = currentUser?.referralCode || 'BAGHITO-MR456';
    navigator.clipboard?.writeText(code).catch(() => undefined);
    pushToast(`کد معرفی ${code} کپی شد.`);
  };

  const storeFilterTabs: Array<{ id: 'all' | Product['category']; label: string }> = [
    { id: 'all', label: 'همه' },
    { id: 'fertilizer', label: 'کود' },
    { id: 'pesticide', label: 'سم' },
    { id: 'sapling', label: 'نهال' },
    { id: 'flower', label: 'گل' },
    { id: 'soil', label: 'خاک' },
    { id: 'pot', label: 'گلدان' },
    { id: 'tool', label: 'ابزار' },
    { id: 'seed', label: 'بذر' },
    { id: 'irrigation', label: 'آبیاری' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] lg:flex">
      {/* Sidebar */}
      <aside className="flex flex-col border-b border-[#E8E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-l">
        <div className="flex h-16 items-center justify-between border-b border-[#E8E0D5] px-5">
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#5F5B55]">پنل مشتری</span>
            <div className="lg:hidden">
              <LogoutConfirmButton compact />
            </div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = customerTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCustomerTab(item.id);
                  if (item.id !== 'gardens') setSelectedGardenId(null);
                }}
                className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4A4640] hover:bg-[#FAF6F0] hover:text-[#1B4332]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-[#E8E0D5] p-4 space-y-2 lg:block">
          <button
            type="button"
            onClick={() => setActiveView('landing')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            صفحه اصلی سایت
          </button>
          <LogoutConfirmButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Top contextual bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E0D5] pb-4">
            <div>
              <p className="text-xs text-[#5F5B55]">
                پنل مشتریان / {navItems.find((n) => n.id === customerTab)?.label}
              </p>
              <h1 className="mt-1 text-xl font-bold text-[#081C15]">
                سلام، {currentUser?.fullName || 'مهمان'}
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCustomerTab('services')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
              >
                <Wrench className="h-3.5 w-3.5" />
                سفارش خدمت موردی
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2 text-xs font-medium text-[#1B4332] hover:bg-[#F0F7F4]"
              >
                <ShoppingCart className="h-4 w-4" />
                سبد خرید
                {cartCount > 0 && (
                  <span className="tabular-nums font-bold text-[#B89060]">
                    ({formatNumberFa(cartCount)})
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* OVERVIEW */}
          {customerTab === 'overview' && (
            <div className="space-y-6">
              {awaitingMyReview.length > 0 && (
                <div className="space-y-4">
                  {awaitingMyReview.map((v) => (
                    <VisitReviewCard key={v.id} visit={v} />
                  ))}
                </div>
              )}

              {/* Next visit + Quick actions */}
              <div className="grid gap-5 md:grid-cols-3">
                <div className="rounded-2xl bg-[#1B4332] p-6 text-white md:col-span-2">
                  <div className="flex items-center gap-2 text-xs text-[#D4A574]">
                    <Calendar className="h-4 w-4" />
                    بازدید بعدی برنامه‌ریزی‌شده
                  </div>
                  {nextVisit ? (
                    <>
                      <p className="mt-3 text-2xl font-bold tabular-nums">
                        {formatPersianDate(nextVisit.scheduledDate)} · {nextVisit.timeWindowFa}
                      </p>
                      <p className="mt-1.5 text-sm text-white/80">
                        {nextVisit.visitTypeFa} · باغ:{' '}
                        {state.gardens.find((g) => g.id === nextVisit.gardenId)?.name || '—'}
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-lg font-semibold">بازدید فعالی در پیش نیست.</p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCustomerTab('services')}
                      className="rounded-lg bg-[#D4A574] px-4 py-2 text-xs font-bold text-[#081C15]"
                    >
                      رزرو خدمت موردی
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('gardeners')}
                      className="rounded-lg border border-white/40 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                    >
                      مشاهده باغبانان
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('ai-diagnosis')}
                      className="rounded-lg border border-white/40 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                    >
                      تشخیص هوشمند گیاه
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('store')}
                      className="rounded-lg border border-white/40 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                    >
                      فروشگاه کود و ابزار
                    </button>
                  </div>
                </div>

                <div className="grid grid-rows-2 gap-4">
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                    <p className="text-xs text-[#5F5B55]">باغ‌های ثبت‌شده</p>
                    <p className="mt-2 text-3xl font-extrabold text-[#1B4332] tabular-nums">
                      {formatNumberFa(myGardens.length)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                    <p className="text-xs text-[#5F5B55]">قراردادهای فعال</p>
                    <p className="mt-2 text-3xl font-extrabold text-[#1B4332] tabular-nums">
                      {formatNumberFa(myContracts.filter((c) => c.status === 'active').length)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Contracts Summary */}
              <div>
                <h2 className="text-lg font-bold text-[#081C15]">خلاصه اشتراک‌های فعال</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {myContracts.map((cnt) => {
                    const garden = state.gardens.find((g) => g.id === cnt.gardenId);
                    const pkg = state.packages.find((p) => p.id === cnt.packageId);
                    return (
                      <div
                        key={cnt.id}
                        className="rounded-2xl border border-[#E8E0D5] bg-white p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-[#5F5B55]">
                            <span className="tabular-nums">{toPersianDigits(cnt.contractNumber)}</span>
                            <span className="font-semibold text-[#1B4332]">
                              {cnt.status === 'active'
                                ? 'فعال'
                                : cnt.status === 'paused'
                                  ? 'متوقف موقت'
                                  : 'پیش‌نویس'}
                            </span>
                          </div>
                          <h3 className="mt-2 text-base font-bold text-[#081C15]">
                            {garden?.name || 'باغ'}
                          </h3>
                          <p className="mt-1 text-sm text-[#5F5B55]">
                            {pkg?.nameFa} · {cnt.withMaterials ? 'با مواد مصرفی' : 'بدون مواد'}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#F0EBE3] pt-3 text-sm">
                          <span className="font-bold text-[#1B4332] tabular-nums">
                            {formatToman(rialToToman(cnt.monthlyPriceRial))} / ماه
                          </span>
                          {!cnt.withMaterials && (
                            <button
                              type="button"
                              onClick={() => setCustomerTab('store')}
                              className="text-xs font-semibold text-[#B89060] underline"
                            >
                              خرید مستقیم مواد
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SINGLE SERVICES MENU */}
          {customerTab === 'services' && (
            <SingleServicesView
              preselectedGardenerId={preselectedGardenerId}
              onClearPreselectedGardener={() => setPreselectedGardenerId(undefined)}
              onRequestNewGarden={() => setCustomerTab('new-garden')}
            />
          )}

          {/* GARDENER DIRECTORY */}
          {customerTab === 'gardeners' && (
            <GardenerDirectoryView onBookWithGardener={handleBookWithGardener} />
          )}

          {/* GARDENS LIST / DETAIL */}
          {customerTab === 'gardens' && !selectedGarden && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#081C15]">باغ‌های من</h2>
                <button
                  type="button"
                  onClick={() => setCustomerTab('new-garden')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  <Plus className="h-4 w-4" />
                  افزودن باغ جدید
                </button>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {myGardens.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGardenId(g.id)}
                    className="overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white text-right transition-all hover:-translate-y-0.5 hover:border-[#40916C]"
                  >
                    {g.coverImage ? (
                      <img
                        src={g.coverImage}
                        alt={g.name}
                        referrerPolicy="no-referrer"
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-[#F0F7F4] text-[#40916C]">
                        <MapPin className="h-8 w-8" />
                      </div>
                    )}
                    <div className="p-5">
                      <p className="text-xs text-[#5F5B55]">
                        {g.region} · <span className="tabular-nums">{formatNumberFa(g.areaM2)} متر مربع</span>
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#081C15]">{g.name}</h3>
                      <p className="mt-1 text-xs text-[#5F5B55] tabular-nums">
                        {formatNumberFa(g.treeCount)} اصله درخت · سطح {formatGroundTypeFa(g.groundType)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {customerTab === 'gardens' && selectedGarden && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedGardenId(null)}
                    className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-[#5F5B55] hover:text-[#1B4332]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    بازگشت به لیست باغ‌ها
                  </button>
                  <h2 className="text-2xl font-bold text-[#081C15]">{selectedGarden.name}</h2>
                  <p className="mt-1 text-sm text-[#5F5B55]">
                    {selectedGarden.region} ·{' '}
                    <span className="tabular-nums">{formatNumberFa(selectedGarden.areaM2)} متر مربع</span> ·{' '}
                    {formatNumberFa(selectedGarden.treeCount)} درخت
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-lg border border-[#E8E0D5] bg-white p-1">
                {[
                  { id: 'info', label: 'اطلاعات باغ' },
                  { id: 'plants', label: 'گیاهان' },
                  { id: 'timeline', label: 'تاریخچه' },
                  { id: 'reports', label: 'گزارش‌ها و نظردهی' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGardenDetailTab(t.id as typeof gardenDetailTab)}
                    className={`rounded-md px-4 py-2 text-xs font-semibold ${
                      gardenDetailTab === t.id ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {gardenDetailTab === 'info' && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <DezfulMap
                      center={selectedGarden.location}
                      zoom={16}
                      heightClass="h-[360px]"
                      defaultLayer="satellite"
                      polygon={selectedGarden.boundary}
                      pins={[
                        {
                          id: selectedGarden.id,
                          lat: selectedGarden.location.lat,
                          lng: selectedGarden.location.lng,
                          titleFa: selectedGarden.name,
                          subtitleFa: selectedGarden.region,
                          color: '#D4A574',
                        },
                      ]}
                    />
                  </div>
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3 text-sm lg:col-span-5">
                    <h3 className="font-bold text-[#081C15]">مشخصات ثبت‌شده</h3>
                    <div className="flex justify-between border-b border-[#F0EBE3] pb-2">
                      <span className="text-[#5F5B55]">آدرس</span>
                      <span className="font-medium text-left">{selectedGarden.address}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#F0EBE3] pb-2">
                      <span className="text-[#5F5B55]">نوع سطح</span>
                      <span>{formatGroundTypeFa(selectedGarden.groundType)}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#F0EBE3] pb-2">
                      <span className="text-[#5F5B55]">سیستم آبیاری</span>
                      <span>
                        {selectedGarden.hasIrrigation === 'yes'
                          ? 'دارد'
                          : selectedGarden.hasIrrigation === 'no'
                            ? 'ندارد'
                            : 'نامشخص'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-[#F0EBE3] pb-2">
                      <span className="text-[#5F5B55]">حیوان خانگی / کودک</span>
                      <span>
                        {selectedGarden.hasPets ? 'حیوان خانگی دارد' : 'بدون حیوان'} ·{' '}
                        {selectedGarden.hasKids ? 'کودک دارد' : 'بدون کودک'}
                      </span>
                    </div>
                    {selectedGarden.entryNote && (
                      <div className="pt-2">
                        <p className="text-xs text-[#5F5B55]">یادداشت ورود برای باغبان</p>
                        <p className="mt-1 leading-6 text-[#1A1A1A]">{selectedGarden.entryNote}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {gardenDetailTab === 'plants' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="flex-1 min-w-[200px]">
                        <label className="mb-1 block text-xs text-[#5F5B55]">گونه گیاه یا درخت</label>
                        <input
                          type="text"
                          value={newPlantSpecies}
                          onChange={(e) => setNewPlantSpecies(e.target.value)}
                          placeholder="مثال: پرتقال خونی دزفول"
                          className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm outline-none focus:border-[#40916C]"
                        />
                      </div>
                      <div className="w-28">
                        <label className="mb-1 block text-xs text-[#5F5B55]">تعداد</label>
                        <input
                          type="number"
                          min={1}
                          value={newPlantCount}
                          onChange={(e) => setNewPlantCount(Number(e.target.value))}
                          className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm tabular-nums outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newPlantSpecies.trim()) return;
                          addPlant({
                            gardenId: selectedGarden.id,
                            species: newPlantSpecies.trim(),
                            count: Math.max(1, newPlantCount),
                            health: 'healthy',
                            lastCareDate: new Date().toISOString().slice(0, 10),
                            lastCareAction: 'ثبت اولیه در شناسنامه باغ',
                          });
                          setNewPlantSpecies('');
                          setNewPlantCount(1);
                        }}
                        className="rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
                      >
                        افزودن گیاه
                      </button>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white overflow-x-auto">
                    <table className="w-full min-w-[540px] text-sm">
                      <thead>
                        <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                          <th className="p-4">گونه</th>
                          <th className="p-4">تعداد</th>
                          <th className="p-4">وضعیت سلامت</th>
                          <th className="p-4">آخرین اقدام</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EBE3]">
                        {state.plants
                          .filter((p) => p.gardenId === selectedGarden.id)
                          .map((pl) => (
                            <tr key={pl.id}>
                              <td className="p-4 font-semibold text-[#081C15]">{pl.species}</td>
                              <td className="p-4 tabular-nums">{formatNumberFa(pl.count)}</td>
                              <td className="p-4">
                                {pl.health === 'healthy'
                                  ? 'سالم'
                                  : pl.health === 'attention'
                                    ? 'نیازمند توجه'
                                    : 'حساس'}
                              </td>
                              <td className="p-4 text-[#5F5B55]">
                                {pl.lastCareAction} · {formatPersianDate(pl.lastCareDate)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {gardenDetailTab === 'timeline' && (
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                  <h3 className="font-bold text-[#081C15]">آخرین اقدامات ثبت‌شده</h3>
                  <div className="divide-y divide-[#F0EBE3]">
                    {state.visits
                      .filter((v) => v.gardenId === selectedGarden.id)
                      .map((v) => {
                        const st = formatVisitStatusFa(v.status);
                        return (
                          <div key={v.id} className="py-4 flex flex-wrap justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-[#081C15]">{v.visitTypeFa}</p>
                              <p className="mt-1 text-xs text-[#5F5B55]">
                                {formatPersianDate(v.scheduledDate)} ·{' '}
                                {v.gardenerNotes || 'در انتظار گزارش باغبان'}
                              </p>
                              {v.customerReview && (
                                <p className="mt-1 text-xs text-[#1B4332]">
                                  نظر شما ({toPersianDigits(v.customerRating || 5)}★): «{v.customerReview}»
                                </p>
                              )}
                            </div>
                            <span className={`text-xs font-semibold ${st.colorClass}`}>{st.label}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {gardenDetailTab === 'reports' && (
                <div className="space-y-5">
                  {state.visits
                    .filter((v) => v.gardenId === selectedGarden.id && v.status === 'awaiting_customer')
                    .map((v) => (
                      <VisitReviewCard key={v.id} visit={v} />
                    ))}

                  <div className="grid gap-4 md:grid-cols-2">
                    {state.visits
                      .filter(
                        (v) =>
                          v.gardenId === selectedGarden.id &&
                          v.afterPhotoUrl &&
                          v.status !== 'awaiting_customer',
                      )
                      .map((v) => (
                        <div
                          key={v.id}
                          className="rounded-2xl border border-[#E8E0D5] bg-white p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#081C15]">
                              {formatPersianDate(v.scheduledDate)} — {v.visitTypeFa}
                            </p>
                            {typeof v.customerRating === 'number' && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#FAF6F0] px-2 py-0.5 text-xs font-bold text-[#8C5E14] tabular-nums">
                                {toPersianDigits(v.customerRating)}
                                <Star className="h-3 w-3 fill-[#D4A574] text-[#D4A574]" />
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {v.beforePhotoUrl && (
                              <img
                                src={v.beforePhotoUrl}
                                alt="قبل"
                                referrerPolicy="no-referrer"
                                className="h-32 w-full rounded-lg object-cover"
                              />
                            )}
                            {v.afterPhotoUrl && (
                              <img
                                src={v.afterPhotoUrl}
                                alt="بعد"
                                referrerPolicy="no-referrer"
                                className="h-32 w-full rounded-lg object-cover"
                              />
                            )}
                          </div>
                          <p className="text-xs leading-6 text-[#5F5B55]">{v.gardenerNotes}</p>
                          {v.customerReview && (
                            <div className="rounded-lg bg-[#F0F7F4] p-2.5 text-xs text-[#1B4332]">
                              نظر شما: «{v.customerReview}»
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* NEW GARDEN WIZARD */}
          {customerTab === 'new-garden' && (
            <NewGardenWizard onComplete={() => setCustomerTab('gardens')} />
          )}

          {/* CONTRACTS */}
          {customerTab === 'contracts' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#081C15]">قراردادهای اشتراک</h2>
              {myContracts.map((cnt) => {
                const garden = state.gardens.find((g) => g.id === cnt.gardenId);
                const pkg = state.packages.find((p) => p.id === cnt.packageId);
                return (
                  <div
                    key={cnt.id}
                    className="rounded-2xl border border-[#E8E0D5] bg-white p-6 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-[#5F5B55] tabular-nums">
                        {toPersianDigits(cnt.contractNumber)} · سررسید بعدی:{' '}
                        {formatPersianDate(cnt.nextBillingDate)}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#081C15]">
                        {garden?.name || 'باغ'} — {pkg?.nameFa}
                      </h3>
                      <p className="mt-1 text-sm text-[#5F5B55]">
                        {cnt.withMaterials ? 'با مواد مصرفی' : 'بدون مواد'} ·{' '}
                        <span className="font-semibold text-[#1B4332] tabular-nums">
                          {formatToman(rialToToman(cnt.monthlyPriceRial))} / ماه
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {cnt.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => toggleContractStatus(cnt.id, 'paused')}
                          className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55] hover:bg-[#FAF6F0]"
                        >
                          توقف موقت
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleContractStatus(cnt.id, 'active')}
                          className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                        >
                          فعال‌سازی مجدد
                        </button>
                      )}
                      {!cnt.withMaterials && (
                        <button
                          type="button"
                          onClick={() => setCustomerTab('store')}
                          className="rounded-lg border border-[#D4A574] px-4 py-2 text-xs font-semibold text-[#8C5E14] hover:bg-[#F6EDE3]"
                        >
                          خرید مستقیم مواد
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ORDERS */}
          {customerTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#081C15]">تاریخچه سفارش‌ها و پرداخت‌ها</h2>
              <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                      <th className="p-4">شماره سفارش</th>
                      <th className="p-4">تاریخ</th>
                      <th className="p-4">نوع سفارش</th>
                      <th className="p-4">مبلغ</th>
                      <th className="p-4">وضعیت</th>
                      <th className="p-4 text-left">اقدام</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBE3]">
                    {myOrders.map((ord) => {
                      const st = formatOrderStatusFa(ord.status);
                      return (
                        <tr key={ord.id} className="hover:bg-[#FAF6F0]/60">
                          <td className="p-4 font-semibold tabular-nums">
                            {toPersianDigits(ord.orderNumber)}
                          </td>
                          <td className="p-4 text-[#5F5B55]">{formatPersianDate(ord.createdAt)}</td>
                          <td className="p-4 text-[#5F5B55]">{formatOrderTypeFa(ord.orderType)}</td>
                          <td className="p-4 font-bold text-[#1B4332] tabular-nums">
                            {formatToman(rialToToman(ord.totalAmountRial))}
                          </td>
                          <td className={`p-4 font-semibold ${st.colorClass}`}>{st.label}</td>
                          <td className="p-4 text-left">
                            {ord.status === 'pending_payment' && (
                              <button
                                type="button"
                                onClick={() =>
                                  openCheckout({
                                    orderId: ord.id,
                                    orderNumber: ord.orderNumber,
                                    titleFa: ord.items[0]?.titleFa || 'پرداخت سفارش',
                                    amountRial: ord.totalAmountRial,
                                    contractId: ord.contractId,
                                  })
                                }
                                className="rounded-lg bg-[#1B4332] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                              >
                                پرداخت
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI DIAGNOSIS */}
          {customerTab === 'ai-diagnosis' && <AIDiagnosisView />}

          {/* STORE */}
          {customerTab === 'store' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#081C15]">
                    فروشگاه تخصصی کود، سم، نهال، خاک و تجهیزات
                  </h2>
                  {hasWithoutMaterialsContract && (
                    <p className="mt-1 text-xs font-medium text-[#8C5E14]">
                      شما یک قرارداد «بدون مواد» فعال دارید — اقلام مصرفی پیشنهادی با ارسال به دزفول آماده خرید مستقیم است.
                    </p>
                  )}
                </div>
                <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E8E0D5] bg-white p-1">
                  {storeFilterTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStoreCat(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                        storeCat === tab.id ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((prd) => (
                  <div
                    key={prd.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white"
                  >
                    {prd.imageUrl ? (
                      <img
                        src={prd.imageUrl}
                        alt={prd.nameFa}
                        referrerPolicy="no-referrer"
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-[#FAF6F0] text-[#40916C]">
                        <ShoppingBag className="h-9 w-9" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-xs text-[#5F5B55]">
                          {formatCategoryFa(prd.category)} · {prd.unitFa}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-[#081C15]">{prd.nameFa}</h3>
                        <p className="mt-2 text-xs leading-6 text-[#5F5B55]">{prd.descriptionFa}</p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-[#F0EBE3] pt-4">
                        <span className="font-bold text-[#1B4332] tabular-nums">
                          {formatToman(prd.priceToman)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(prd.id)}
                          className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                        >
                          افزودن به سبد
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EDUCATION */}
          {customerTab === 'education' && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-[#081C15]">آموزش باغبانی در اقلیم دزفول</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {state.articles.map((art) => (
                  <article
                    key={art.id}
                    onClick={() => setReadingArticle(art)}
                    className="cursor-pointer overflow-hidden rounded-2xl border border-[#E8E0D5] bg-white hover:border-[#40916C]"
                  >
                    {art.imageUrl && (
                      <img
                        src={art.imageUrl}
                        alt={art.titleFa}
                        referrerPolicy="no-referrer"
                        className="h-44 w-full object-cover"
                      />
                    )}
                    <div className="p-5">
                      <p className="text-xs text-[#5F5B55]">
                        {art.categoryFa} · {toPersianDigits(art.readingTimeMin)} دقیقه مطالعه
                      </p>
                      <h3 className="mt-2 text-base font-bold text-[#081C15]">{art.titleFa}</h3>
                      <p className="mt-2 text-xs leading-6 text-[#5F5B55]">{art.excerptFa}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* PROFILE */}
          {customerTab === 'profile' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#081C15]">اطلاعات حساب کاربری</h2>
                <div>
                  <label className="mb-1 block text-xs text-[#5F5B55]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#5F5B55]">شماره موبایل</label>
                  <input
                    type="text"
                    dir="ltr"
                    disabled
                    value={currentUser?.mobile || ''}
                    className="w-full rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] px-4 py-2.5 text-left text-sm tabular-nums text-[#5F5B55]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#5F5B55]">ایمیل دریافت گزارش ماهانه</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#E8E0D5] px-4 py-2.5 text-left text-sm outline-none focus:border-[#40916C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => updateCurrentUser({ fullName: profileName, email: profileEmail })}
                  className="rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  ذخیره تغییرات
                </button>
              </div>

              <div className="space-y-5">
                {/* Referral Box */}
                <div className="rounded-2xl border border-[#D4A574] bg-[#FBF6EF] p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[#1B4332]">
                    <Gift className="h-5 w-5 text-[#B89060]" />
                    <h3 className="text-base font-bold">دعوت از دوستان (۱۰٪ تخفیف متقابل)</h3>
                  </div>
                  <p className="text-xs leading-6 text-[#5F5B55]">
                    با ارسال کد معرفی اختصاصی خود به سایر باغ‌داران دزفول، دوست شما ۱۰٪ تخفیف ماه اول دریافت می‌کند و اعتبار هدیه روی تمدید اشتراک شما اعمال می‌شود.
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E0D5] bg-white px-4 py-2.5">
                    <span dir="ltr" className="font-mono text-sm font-bold text-[#1B4332]">
                      {currentUser?.referralCode || 'BAGHITO-MR456'}
                    </span>
                    <button
                      type="button"
                      onClick={copyReferralCode}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      کپی کد
                    </button>
                  </div>
                  <p className="text-xs text-[#1B4332] tabular-nums">
                    تعداد معرفی‌های موفق شما: <strong>{formatNumberFa(myReferralsCount)} باغ‌دار</strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#081C15]">تنظیمات اعلان‌ها</h3>
                  {[
                    { key: 'sms' as const, label: 'ارسال پیامک یادآوری بازدید و پرداخت' },
                    { key: 'push' as const, label: 'اعلان لحظه‌ای داخل وب‌اپلیکیشن' },
                    { key: 'reportEmail' as const, label: 'ارسال فایل خلاصه گزارش ماهانه به ایمیل' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between text-sm cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={currentUser?.notifications?.[item.key] ?? true}
                        onChange={(e) =>
                          updateCurrentUser({
                            notifications: {
                              sms: currentUser?.notifications?.sms ?? true,
                              push: currentUser?.notifications?.push ?? true,
                              reportEmail: currentUser?.notifications?.reportEmail ?? false,
                              [item.key]: e.target.checked,
                            },
                          })
                        }
                        className="h-4 w-4 accent-[#1B4332]"
                      />
                    </label>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#081C15]">نصب اپلیکیشن باقیتو</h3>
                  <p className="text-xs leading-6 text-[#5F5B55]">
                    برای دسترسی سریع‌تر به خط زمانی باغ و گزارش‌های بازدید، نسخه PWA باقیتو را روی صفحه اصلی گوشی نصب کنید.
                  </p>
                  <PWAInstallButton variant="banner" />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#081C15]/50 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-4">
              <h3 className="text-lg font-bold text-[#081C15]">سبد خرید فروشگاه</h3>
              <button type="button" onClick={() => setCartOpen(false)} className="p-1.5 text-[#5F5B55]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {state.cart.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5F5B55]">سبد خرید شما خالی است.</p>
              ) : (
                state.cart.map((ci) => {
                  const prd = state.products.find((p) => p.id === ci.productId);
                  if (!prd) return null;
                  return (
                    <div
                      key={ci.productId}
                      className="flex items-center justify-between gap-3 border-b border-[#F0EBE3] pb-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#081C15]">{prd.nameFa}</p>
                        <p className="text-xs text-[#5F5B55] tabular-nums">
                          {formatToman(prd.priceToman)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(ci.productId, -1)}
                          className="rounded border border-[#E8E0D5] p-1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">
                          {formatNumberFa(ci.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(ci.productId, 1)}
                          className="rounded border border-[#E8E0D5] p-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {state.cart.length > 0 && (
              <div className="border-t border-[#E8E0D5] pt-4 space-y-3">
                <div className="flex justify-between text-base font-bold text-[#1B4332]">
                  <span>جمع کل</span>
                  <span className="tabular-nums">{formatToman(cartTotalToman)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckoutCart}
                  className="w-full rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
                >
                  تکمیل خرید و پرداخت با زرین‌پال
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {readingArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/60 p-4 backdrop-blur-sm"
          onClick={() => setReadingArticle(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-xl font-bold text-[#081C15]">{readingArticle.titleFa}</h3>
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
              >
                <X className="h-5 w-5 text-[#5F5B55]" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-8 text-[#2E2C29]">
              {readingArticle.contentFa.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
