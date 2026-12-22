import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarOff,
  ChevronRight,
  Cpu,
  CreditCard,
  FileText,
  Globe,
  Map,
  MapPin,
  Menu,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  formatAbsenceStatusFa,
  formatNumberFa,
  formatOrderStatusFa,
  formatPersianDate,
  formatToman,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import { Logo } from './Logo';
import { LogoutConfirmButton } from './LogoutConfirmButton';
import { AdminDashboardView } from './AdminDashboardView';
import { AdminHealthView } from './AdminHealthView';
import { AdminAcquisitionView } from './AdminAcquisitionView';
import { AdminSettingsView } from './AdminSettingsView';
import { AdminLiveMapView } from './AdminLiveMapView';
import { AdminCoverageAreasView } from './AdminCoverageAreasView';
import { AdminTeamView } from './AdminTeamView';
import { AdminServicesView } from './AdminServicesView';
import { AdminProductsView } from './AdminProductsView';
import { AdminCustomersView } from './AdminCustomersView';
import type { Payment, PaymentEvent } from '../types/baghito';

type AdminTab =
  | 'dashboard'
  | 'health'
  | 'acquisition'
  | 'live-map'
  | 'coverage'
  | 'team'
  | 'customers'
  | 'services'
  | 'products'
  | 'education'
  | 'settings-ai'
  | 'settings-analytics'
  | 'users'
  | 'approvals'
  | 'contracts'
  | 'orders'
  | 'payments'
  | 'pricing'
  | 'disputes';

export const AdminPanel: React.FC = () => {
  const {
    state,
    setActiveView,
    updateUserStatus,
    approveGardener,
    reviewAbsence,
    toggleContractStatus,
    updatePackagePrice,
    updateProductPrice,
    createArticle,
    deleteArticle,
    resolveDispute,
    refundOrder,
    applyReconciledPayments,
    pushToast,
    resetDemoData,
  } = useBaghito();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [reconciling, setReconciling] = useState(false);
  const [newArticleTitle, setNewArticleTitle] = useState('');
  const [newArticleCategory, setNewArticleCategory] = useState('هرس تخصصی');
  const [newArticleExcerpt, setNewArticleExcerpt] = useState('');

  const pendingGardeners = state.users.filter((u) => u.status === 'pending_approval');
  const reportedAbsences = state.absences.filter((a) => a.status === 'reported');
  const openDisputesCount = state.disputes.filter((d) => d.status === 'open').length;

  const filteredUsers = state.users.filter(
    (u) =>
      u.fullName.includes(userSearch.trim()) ||
      u.mobile.includes(userSearch.trim()) ||
      u.role.includes(userSearch.trim().toLowerCase()),
  );

  const handleReconcile = async () => {
    setReconciling(true);
    try {
      const res = await fetch('/api/payments/reconcile', { method: 'POST' });
      const data = (await res.json()) as {
        reconciledCount: number;
        reconciled: Array<{
          paymentId: string;
          orderId: string;
          amountRial: number;
          authority: string;
          idempotencyKey: string;
          refId?: number;
          cardPan?: string;
          gatewayCode?: number;
          verifiedAt?: string;
        }>;
        events: PaymentEvent[];
      };

      const mapped: Payment[] = (data.reconciled || []).map((p) => ({
        id: p.paymentId,
        orderId: p.orderId,
        userId: 'u_cust_1',
        gateway: 'zarinpal',
        amountRial: p.amountRial,
        status: 'verified',
        authority: p.authority,
        refId: p.refId,
        cardPan: p.cardPan,
        gatewayCode: p.gatewayCode,
        idempotencyKey: p.idempotencyKey,
        createdAt: new Date().toISOString(),
        verifiedAt: p.verifiedAt,
      }));

      const localStale = state.payments.filter((p) => p.status === 'pending');
      if (mapped.length > 0 || localStale.length > 0) {
        const localMapped: Payment[] = localStale.map((p) => ({
          ...p,
          status: 'verified',
          gatewayCode: 101,
          refId: p.refId || 604819223,
          verifiedAt: new Date().toISOString(),
        }));
        const syntheticEvent: PaymentEvent = {
          id: `pev_rec_${Date.now()}`,
          paymentId: localStale[0]?.id || 'batch',
          eventType: 'reconciled',
          messageFa: `تطبیق خودکار اجرا شد: ${formatNumberFa(localStale.length || mapped.length)} تراکنش معلق تعیین تکلیف گردید.`,
          rawPayload: { count: localStale.length || mapped.length },
          createdAt: new Date().toISOString(),
        };
        applyReconciledPayments([...mapped, ...localMapped], [syntheticEvent]);
        pushToast(`${formatNumberFa(localStale.length || mapped.length)} تراکنش معلق تطبیق داده شد.`);
      } else {
        pushToast('تراکنش معلقی در صف تطبیق وجود ندارد.', 'info');
      }
    } catch {
      pushToast('خطا در اجرای تطبیق پرداخت‌ها.', 'error');
    } finally {
      setReconciling(false);
    }
  };

  const navGroups: Array<{
    title: string;
    items: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }>;
  }> = [
    {
      title: 'مدیریت اجرایی و تحلیل',
      items: [
        { id: 'dashboard', label: 'داشبورد مدیرعامل', icon: BarChart3 },
        { id: 'health', label: 'سلامت سیستم', icon: Activity },
        { id: 'acquisition', label: 'کانال‌های جذب', icon: TrendingUp },
      ],
    },
    {
      title: 'تیم، مشتریان و عملیات دزفول',
      items: [
        { id: 'live-map', label: 'نقشه زنده عملیات', icon: Map },
        { id: 'coverage', label: 'مناطق پوشش', icon: MapPin },
        { id: 'team', label: 'سرپرستان و باغبانان', icon: UserCheck },
        { id: 'customers', label: 'مشتریان و پرونده ۳۶۰°', icon: Users },
        { id: 'approvals', label: 'تأیید باغبان و غیبت‌ها', icon: CalendarOff, count: pendingGardeners.length + reportedAbsences.length },
        { id: 'disputes', label: 'اختلافات و کیفیت', icon: AlertTriangle, count: openDisputesCount },
      ],
    },
    {
      title: 'کاتالوگ، محتوا و مالی',
      items: [
        { id: 'services', label: 'خدمات موردی (۹ دسته)', icon: Wrench },
        { id: 'products', label: 'محصولات فروشگاه', icon: ShoppingBag },
        { id: 'pricing', label: 'تعرفه بسته‌های اشتراک', icon: Package },
        { id: 'contracts', label: 'قراردادها', icon: FileText },
        { id: 'orders', label: 'سفارش‌ها', icon: CreditCard },
        { id: 'payments', label: 'پرداخت و تطبیق', icon: ShieldCheck },
        { id: 'education', label: 'آموزش و مقالات', icon: BookOpen },
      ],
    },
    {
      title: 'کاربران و تنظیمات پلتفرم',
      items: [
        { id: 'users', label: 'همه کاربران', icon: Users },
        { id: 'settings-ai', label: 'تنظیمات هوش مصنوعی', icon: Cpu },
        { id: 'settings-analytics', label: 'تحلیل‌گرهای شخص ثالث', icon: Globe },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  return (
    <div className="min-h-screen bg-[#FAF6F0] lg:flex">
      {/* Mobile Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E8E0D5] bg-white px-4 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-[#E8E0D5] p-2 text-[#1B4332]"
            aria-label="منو"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#5F5B55]">سوپر ادمین</span>
          <LogoutConfirmButton compact />
        </div>
      </div>

      {/* Sidebar (desktop + slide mobile) */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col border-b border-[#E8E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:border-b-0 lg:border-l transition-all ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-68'
        }`}
      >
        <div className="hidden h-16 items-center justify-between border-b border-[#E8E0D5] px-4 lg:flex">
          {!sidebarCollapsed && (
            <button type="button" onClick={() => setActiveView('landing')}>
              <Logo size="sm" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
            title={sidebarCollapsed ? 'باز کردن منو' : 'جمع کردن منو'}
          >
            <ChevronRight className={`h-4 w-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!sidebarCollapsed && (
                <p className="px-3 text-[11px] font-semibold text-[#8A847B]">{group.title}</p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#1B4332] text-white'
                        : 'text-[#4A4640] hover:bg-[#FAF6F0] hover:text-[#1B4332]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-[#F6EDE3] text-[#8C5E14]'
                        }`}
                      >
                        {formatNumberFa(item.count)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-[#E8E0D5] p-3 space-y-1.5">
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={resetDemoData}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              بازنشانی داده‌های نمونه
            </button>
          )}
          <LogoutConfirmButton compact={sidebarCollapsed} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7 min-w-0">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D5] pb-4">
            <div>
              <p className="text-xs text-[#5F5B55]">
                پنل مدیریت ارشد باقیتو / {allNavItems.find((n) => n.id === tab)?.label}
              </p>
              <h1 className="mt-1 text-xl font-bold text-[#081C15]">
                {allNavItems.find((n) => n.id === tab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView('landing')}
                className="rounded-lg border border-[#E8E0D5] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
              >
                مشاهده سایت عمومی
              </button>
            </div>
          </div>

          {tab === 'dashboard' && <AdminDashboardView />}
          {tab === 'health' && <AdminHealthView onGoToPayments={() => setTab('payments')} />}
          {tab === 'acquisition' && <AdminAcquisitionView />}
          {tab === 'live-map' && <AdminLiveMapView />}
          {tab === 'coverage' && <AdminCoverageAreasView />}
          {tab === 'team' && <AdminTeamView />}
          {tab === 'customers' && <AdminCustomersView />}
          {tab === 'services' && <AdminServicesView />}
          {tab === 'products' && <AdminProductsView />}
          {tab === 'settings-ai' && <AdminSettingsView key="ai" initialTab="ai" />}
          {tab === 'settings-analytics' && <AdminSettingsView key="analytics" initialTab="analytics" />}

          {tab === 'education' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                <h2 className="text-base font-bold text-[#081C15]">انتشار مقاله آموزشی جدید (باغبانی اقلیم دزفول)</h2>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <input
                    type="text"
                    value={newArticleTitle}
                    onChange={(e) => setNewArticleTitle(e.target.value)}
                    placeholder="عنوان مقاله..."
                    className="rounded-lg border border-[#E8E0D5] px-3 py-2 sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={newArticleCategory}
                    onChange={(e) => setNewArticleCategory(e.target.value)}
                    placeholder="دسته‌بندی (مثلاً آبیاری)"
                    className="rounded-lg border border-[#E8E0D5] px-3 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newArticleExcerpt}
                  onChange={(e) => setNewArticleExcerpt(e.target.value)}
                  placeholder="خلاصه کاربردی مقاله..."
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newArticleTitle.trim()) return;
                    createArticle({
                      titleFa: newArticleTitle.trim(),
                      categoryFa: newArticleCategory.trim() || 'نگهداری باغ',
                      readingTimeMin: 4,
                      publishedAtFa: 'دی ۱۴۰۵',
                      imageUrl: ASSETS.blogPruning,
                      excerptFa: newArticleExcerpt.trim() || 'راهنمای تخصصی مراقبت از باغ‌ویلاهای دزفول.',
                      contentFa: [newArticleExcerpt.trim() || 'محتوای تخصصی نگهداری باغ در اقلیم گرم خوزستان.'],
                    });
                    setNewArticleTitle('');
                    setNewArticleExcerpt('');
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  انتشار مقاله
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {state.articles.map((art) => (
                  <div key={art.id} className="rounded-2xl border border-[#E8E0D5] bg-white p-5 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="inline-block rounded bg-[#E8F3ED] px-2 py-0.5 text-[11px] font-bold text-[#1B4332]">
                        {art.categoryFa}
                      </span>
                      <h3 className="text-sm font-bold text-[#081C15]">{art.titleFa}</h3>
                      <p className="text-xs text-[#5F5B55] leading-relaxed">{art.excerptFa}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#F0EBE3] pt-3 text-xs text-[#8A847B]">
                      <span>{art.publishedAtFa}</span>
                      <button
                        type="button"
                        onClick={() => deleteArticle(art.id)}
                        className="inline-flex items-center gap-1 text-[#C1121F] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#081C15]">مدیریت کاربران ({formatNumberFa(filteredUsers.length)})</h2>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="جستجوی نام، موبایل یا نقش..."
                  className="rounded-lg border border-[#E8E0D5] bg-white px-4 py-2 text-sm outline-none focus:border-[#40916C]"
                />
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                      <th className="p-4">نام</th>
                      <th className="p-4">موبایل</th>
                      <th className="p-4">نقش</th>
                      <th className="p-4">منطقه / شهر</th>
                      <th className="p-4">وضعیت</th>
                      <th className="p-4 text-left">اقدام</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBE3]">
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="p-4 font-semibold text-[#081C15]">{u.fullName}</td>
                        <td className="p-4 tabular-nums text-[#5F5B55]">{toPersianDigits(u.mobile)}</td>
                        <td className="p-4 text-[#5F5B55]">
                          {u.role === 'customer'
                            ? 'مشتری'
                            : u.role === 'gardener'
                              ? 'باغبان'
                              : u.role === 'supervisor'
                                ? 'سرپرست'
                                : 'سوپر ادمین'}
                        </td>
                        <td className="p-4 text-xs text-[#5F5B55]">{u.region || u.city}</td>
                        <td className="p-4">
                          {u.status === 'active'
                            ? 'فعال'
                            : u.status === 'suspended'
                              ? 'تعلیق‌شده'
                              : 'در انتظار تأیید'}
                        </td>
                        <td className="p-4 text-left">
                          {u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')
                              }
                              className="rounded-lg border border-[#E8E0D5] px-3 py-1.5 text-xs font-medium hover:bg-[#FAF6F0]"
                            >
                              {u.status === 'active' ? 'تعلیق' : 'فعال‌سازی'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'approvals' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#081C15]">درخواست‌های همکاری باغبانان بازنشسته</h2>
                {pendingGardeners.length === 0 ? (
                  <div className="rounded-2xl border border-[#E8E0D5] bg-white p-8 text-center text-sm text-[#5F5B55]">
                    درخواست جدیدی در انتظار بررسی نیست.
                  </div>
                ) : (
                  pendingGardeners.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-2xl border border-[#E8E0D5] bg-white p-6 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="text-base font-bold text-[#081C15]">{g.fullName}</h3>
                        <p className="mt-1 text-xs text-[#5F5B55]">
                          منطقه {g.region} · {formatNumberFa(g.experienceYears || 0)} سال سابقه ·{' '}
                          {g.skills?.join('، ')}
                        </p>
                        <p className="mt-2 text-sm text-[#4A4640]">{g.bio}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => approveGardener(g.id, true)}
                          className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                        >
                          تأیید و فعال‌سازی
                        </button>
                        <button
                          type="button"
                          onClick={() => approveGardener(g.id, false)}
                          className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-[#C1121F]"
                        >
                          رد درخواست
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CalendarOff className="h-5 w-5 text-[#8C5E14]" />
                  <h2 className="text-lg font-bold text-[#081C15]">اعلام‌های عدم حضور و مرخصی تیم</h2>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
                  <table className="w-full min-w-[680px] text-sm">
                    <thead>
                      <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                        <th className="p-4">همکار</th>
                        <th className="p-4">تاریخ غیبت</th>
                        <th className="p-4">علت و توضیح</th>
                        <th className="p-4">وضعیت</th>
                        <th className="p-4 text-left">اقدام</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE3]">
                      {state.absences.map((ab) => {
                        const staff = state.users.find((u) => u.id === ab.userId);
                        const st = formatAbsenceStatusFa(ab.status);
                        return (
                          <tr key={ab.id}>
                            <td className="p-4 font-semibold text-[#081C15]">
                              {staff?.fullName || 'باغبان'} ({ab.userRole === 'supervisor' ? 'سرپرست' : 'باغبان'})
                            </td>
                            <td className="p-4 tabular-nums">{formatPersianDate(ab.date)}</td>
                            <td className="p-4 text-xs text-[#4A4640]">
                              <span className="font-bold">{ab.reason}</span>
                              {ab.note && ` — ${ab.note}`}
                            </td>
                            <td className={`p-4 text-xs font-bold ${st.colorClass}`}>{st.label}</td>
                            <td className="p-4 text-left">
                              {ab.status === 'reported' && (
                                <div className="inline-flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => reviewAbsence(ab.id, 'approved')}
                                    className="rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white"
                                  >
                                    تأیید
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => reviewAbsence(ab.id, 'rejected')}
                                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-[#C1121F]"
                                  >
                                    رد
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'contracts' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                    <th className="p-4">شماره</th>
                    <th className="p-4">باغ</th>
                    <th className="p-4">مبلغ ماهانه</th>
                    <th className="p-4">وضعیت</th>
                    <th className="p-4 text-left">مدیریت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE3]">
                  {state.contracts.map((c) => {
                    const garden = state.gardens.find((g) => g.id === c.gardenId);
                    return (
                      <tr key={c.id}>
                        <td className="p-4 font-semibold tabular-nums">{toPersianDigits(c.contractNumber)}</td>
                        <td className="p-4">{garden?.name}</td>
                        <td className="p-4 tabular-nums font-bold text-[#1B4332]">
                          {formatToman(rialToToman(c.monthlyPriceRial))}
                        </td>
                        <td className="p-4">
                          {c.status === 'active'
                            ? 'فعال'
                            : c.status === 'paused'
                              ? 'متوقف'
                              : c.status === 'past_due'
                                ? 'معوق'
                                : 'پیش‌نویس'}
                        </td>
                        <td className="p-4 text-left">
                          <button
                            type="button"
                            onClick={() =>
                              toggleContractStatus(c.id, c.status === 'active' ? 'paused' : 'active')
                            }
                            className="rounded-lg border border-[#E8E0D5] px-3 py-1.5 text-xs font-medium hover:bg-[#FAF6F0]"
                          >
                            {c.status === 'active' ? 'توقف موقت' : 'فعال‌سازی'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'orders' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                    <th className="p-4">شماره سفارش</th>
                    <th className="p-4">تاریخ</th>
                    <th className="p-4">مبلغ</th>
                    <th className="p-4">وضعیت</th>
                    <th className="p-4 text-left">عملیات مالی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE3]">
                  {state.orders.map((o) => {
                    const st = formatOrderStatusFa(o.status);
                    return (
                      <tr key={o.id}>
                        <td className="p-4 font-semibold tabular-nums">{toPersianDigits(o.orderNumber)}</td>
                        <td className="p-4 text-[#5F5B55]">{formatPersianDate(o.createdAt)}</td>
                        <td className="p-4 font-bold text-[#1B4332] tabular-nums">
                          {formatToman(rialToToman(o.totalAmountRial))}
                        </td>
                        <td className={`p-4 font-semibold ${st.colorClass}`}>{st.label}</td>
                        <td className="p-4 text-left">
                          {o.status === 'paid' && (
                            <button
                              type="button"
                              onClick={() => refundOrder(o.id, 'بازپرداخت با تأیید مدیریت')}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-[#C1121F] hover:bg-red-50"
                            >
                              بازپرداخت
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#081C15]">تراکنش‌ها و تطبیق خودکار زرین‌پال</h2>
                <button
                  type="button"
                  disabled={reconciling}
                  onClick={handleReconcile}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${reconciling ? 'animate-spin' : ''}`} />
                  اجرای تطبیق تراکنش‌های معلق
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E8E0D5] bg-white">
                <table className="w-full min-w-[680px] text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
                      <th className="p-4">Authority</th>
                      <th className="p-4">مبلغ</th>
                      <th className="p-4">شماره پیگیری</th>
                      <th className="p-4">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBE3]">
                    {state.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="p-4 text-xs tabular-nums text-[#5F5B55]" dir="ltr">
                          {p.authority || '—'}
                        </td>
                        <td className="p-4 font-bold text-[#1B4332] tabular-nums">
                          {formatToman(rialToToman(p.amountRial))}
                        </td>
                        <td className="p-4 tabular-nums">{p.refId ? toPersianDigits(p.refId) : '—'}</td>
                        <td className="p-4 font-semibold">
                          {p.status === 'verified'
                            ? 'تأیید شده'
                            : p.status === 'pending'
                              ? 'معلق (در صف تطبیق)'
                              : p.status === 'refunded'
                                ? 'مرجوع شده'
                                : 'ناموفق'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                <h3 className="text-sm font-bold text-[#081C15]">تاریخچه رویدادهای پرداخت</h3>
                <div className="mt-3 divide-y divide-[#F0EBE3] text-xs">
                  {state.paymentEvents.slice(0, 8).map((ev) => (
                    <div key={ev.id} className="py-2.5 flex justify-between gap-4">
                      <span className="text-[#2E2C29]">{ev.messageFa}</span>
                      <span className="shrink-0 text-[#5F5B55]">{formatPersianDate(ev.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'pricing' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#081C15]">ویرایش تعرفه بسته‌های اشتراک (تومان)</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {state.packages.map((pkg) => (
                    <div key={pkg.id} className="rounded-xl border border-[#E8E0D5] p-4 space-y-3">
                      <h3 className="font-bold text-[#081C15]">{pkg.nameFa}</h3>
                      <div>
                        <label className="block text-xs text-[#5F5B55]">با مواد (تومان)</label>
                        <input
                          type="number"
                          defaultValue={pkg.priceWithMaterialsToman}
                          id={`pkg-w-${pkg.id}`}
                          className="mt-1 w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5F5B55]">بدون مواد (تومان)</label>
                        <input
                          type="number"
                          defaultValue={pkg.priceWithoutMaterialsToman}
                          id={`pkg-wo-${pkg.id}`}
                          className="mt-1 w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const wEl = document.getElementById(`pkg-w-${pkg.id}`) as HTMLInputElement;
                          const woEl = document.getElementById(`pkg-wo-${pkg.id}`) as HTMLInputElement;
                          updatePackagePrice(pkg.id, Number(wEl.value), Number(woEl.value));
                        }}
                        className="w-full rounded-lg bg-[#1B4332] py-2 text-xs font-semibold text-white"
                      >
                        ذخیره تعرفه
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#081C15]">ویرایش قیمت محصولات فروشگاه</h2>
                <div className="divide-y divide-[#F0EBE3]">
                  {state.products.map((prd) => (
                    <div key={prd.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-[#081C15]">{prd.nameFa}</p>
                        <p className="text-xs text-[#5F5B55] tabular-nums">{prd.sku}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          defaultValue={prd.priceToman}
                          id={`prd-p-${prd.id}`}
                          className="w-32 rounded-lg border border-[#E8E0D5] px-3 py-1.5 text-xs tabular-nums"
                        />
                        <input
                          type="number"
                          defaultValue={prd.stock}
                          id={`prd-s-${prd.id}`}
                          className="w-20 rounded-lg border border-[#E8E0D5] px-3 py-1.5 text-xs tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const pEl = document.getElementById(`prd-p-${prd.id}`) as HTMLInputElement;
                            const sEl = document.getElementById(`prd-s-${prd.id}`) as HTMLInputElement;
                            updateProductPrice(prd.id, Number(pEl.value), Number(sEl.value));
                          }}
                          className="rounded-lg bg-[#1B4332] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          ذخیره
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'disputes' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#081C15]">اختلافات و پیگیری کیفیت بازدیدها</h2>
              {state.disputes.map((d) => (
                <div key={d.id} className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#081C15]">{d.gardenName}</h3>
                    <span className={`text-xs font-semibold ${d.status === 'open' ? 'text-[#C1121F]' : 'text-[#2D6A4F]'}`}>
                      {d.status === 'open' ? 'باز (نیازمند پیگیری)' : 'حل‌شده'}
                    </span>
                  </div>
                  <p className="text-sm text-[#1A1A1A]">{d.summaryFa}</p>
                  <p className="text-xs text-[#5F5B55]">{d.evidenceNoteFa}</p>
                  {d.status === 'open' ? (
                    <button
                      type="button"
                      onClick={() => resolveDispute(d.id, 'بازدید اصلاحی بدون هزینه اضافه در برنامه هفته بعد ثبت شد.')}
                      className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                    >
                      ثبت بازدید اصلاحی و بستن اختلاف
                    </button>
                  ) : (
                    <p className="text-xs font-medium text-[#2D6A4F]">نتیجه: {d.resolutionFa}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
