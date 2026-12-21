import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CreditCard,
  FileText,
  LogOut,
  MapPin,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PACKAGE_MIX_DATA, REVENUE_CHART_DATA } from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  formatNumberFa,
  formatOrderStatusFa,
  formatPersianDate,
  formatToman,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import { Logo } from './Logo';
import { DezfulMap } from './DezfulMap';
import type { Payment, PaymentEvent } from '../types/baghito';

type AdminTab =
  | 'dashboard'
  | 'users'
  | 'approvals'
  | 'contracts'
  | 'orders'
  | 'payments'
  | 'pricing'
  | 'gardens'
  | 'disputes';

export const AdminPanel: React.FC = () => {
  const {
    state,
    setActiveView,
    logout,
    updateUserStatus,
    approveGardener,
    toggleContractStatus,
    updatePackagePrice,
    updateProductPrice,
    resolveDispute,
    refundOrder,
    applyReconciledPayments,
    pushToast,
    resetDemoData,
  } = useBaghito();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [userSearch, setUserSearch] = useState('');
  const [reconciling, setReconciling] = useState(false);

  const mrrToman = useMemo(
    () =>
      state.contracts
        .filter((c) => c.status === 'active')
        .reduce((sum, c) => sum + rialToToman(c.monthlyPriceRial), 0),
    [state.contracts],
  );

  const pendingGardeners = state.users.filter((u) => u.status === 'pending_approval');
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

      // Also resolve local pending seed payments if any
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

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'داشبورد و گزارش‌ها', icon: BarChart3 },
    { id: 'users', label: 'کاربران', icon: Users },
    { id: 'approvals', label: `تأیید باغبان (${formatNumberFa(pendingGardeners.length)})`, icon: UserCheck },
    { id: 'contracts', label: 'قراردادها', icon: FileText },
    { id: 'orders', label: 'سفارش‌ها و بازپرداخت', icon: CreditCard },
    { id: 'payments', label: 'پرداخت و تطبیق', icon: ShieldCheck },
    { id: 'pricing', label: 'مدیریت قیمت‌ها', icon: Settings },
    { id: 'gardens', label: 'نقشه باغ‌ها', icon: MapPin },
    { id: 'disputes', label: 'اختلافات', icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] lg:flex">
      <aside className="flex flex-col border-b border-[#E8E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-l">
        <div className="flex h-16 items-center justify-between border-b border-[#E8E0D5] px-5">
          <button type="button" onClick={() => setActiveView('landing')}>
            <Logo size="sm" />
          </button>
          <span className="text-xs font-medium text-[#5F5B55]">سوپر ادمین</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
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

        <div className="hidden border-t border-[#E8E0D5] p-4 space-y-2 lg:block">
          <button
            type="button"
            onClick={resetDemoData}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            بازنشانی داده‌های نمونه
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#C1121F] hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            خروج
          </button>
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="border-b border-[#E8E0D5] pb-4">
            <h1 className="text-xl font-bold text-[#081C15]">مدیریت یکپارچه پلتفرم باقیتو</h1>
            <p className="mt-1 text-xs text-[#5F5B55]">پایش درآمد اشتراکی، تیم باغبانان، پرداخت‌های زرین‌پال و تعرفه‌ها</p>
          </div>

          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">درآمد تکرارشونده ماهانه (MRR)</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
                    {formatToman(mrrToman)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">قراردادهای فعال</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
                    {formatNumberFa(state.contracts.filter((c) => c.status === 'active').length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">بازدیدهای تأییدشده</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
                    {formatNumberFa(state.visits.filter((v) => v.status === 'customer_approved').length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
                  <p className="text-xs text-[#5F5B55]">نرخ ریزش ماهانه (Churn)</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#40916C] tabular-nums">۲.۱٪</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-8">
                  <h2 className="text-base font-bold text-[#081C15]">روند درآمد ۶ ماه اخیر (میلیون تومان)</h2>
                  <div className="mt-4 h-[280px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={REVENUE_CHART_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                        <XAxis dataKey="month" tick={{ fill: '#5F5B55', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#5F5B55', fontSize: 12 }} />
                        <Tooltip
                          formatter={(val) => [`${val} میلیون تومان`, 'درآمد']}
                          contentStyle={{ borderRadius: 12, borderColor: '#E8E0D5' }}
                        />
                        <Bar dataKey="revenueMillion" fill="#1B4332" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
                  <h2 className="text-base font-bold text-[#081C15]">سهم بسته‌های اشتراک</h2>
                  <div className="mt-4 h-[220px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={PACKAGE_MIX_DATA}
                          dataKey="count"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {PACKAGE_MIX_DATA.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => [`${val} اشتراک`, 'تعداد']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {PACKAGE_MIX_DATA.map((item) => (
                      <div key={item.name} className="flex justify-between">
                        <span className="text-[#4A4640]">{item.name}</span>
                        <span className="font-bold tabular-nums">{formatNumberFa(item.count)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#081C15]">مدیریت کاربران</h2>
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
                          {c.status === 'active' ? 'فعال' : c.status === 'paused' ? 'متوقف' : 'پیش‌نویس'}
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

          {tab === 'gardens' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#081C15]">نقشه پراکندگی باغ‌های ثبت‌شده در دزفول</h2>
              <DezfulMap
                heightClass="h-[460px]"
                zoom={12}
                pins={state.gardens.map((g) => ({
                  id: g.id,
                  lat: g.location.lat,
                  lng: g.location.lng,
                  titleFa: g.name,
                  subtitleFa: `${g.region} · ${formatNumberFa(g.areaM2)} متر مربع`,
                  color: '#1B4332',
                }))}
              />
            </div>
          )}

          {tab === 'disputes' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#081C15]">اختلافات و پیگیری کیفیت</h2>
              {state.disputes.map((d) => (
                <div key={d.id} className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#081C15]">{d.gardenName}</h3>
                    <span className="text-xs font-semibold text-[#8C5E14]">
                      {d.status === 'open' ? 'باز' : 'حل‌شده'}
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
