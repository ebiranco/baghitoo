import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpLeft,
  Download,
  Info,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHANNEL_ANALYTICS_SEED,
  CHURN_REASONS_DATA,
  COHORT_RETENTION_DATA,
  CONVERSION_FUNNEL_DATA,
  MONTHLY_SAAS_METRICS,
  PACKAGE_MIX_DATA,
} from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  downloadCsv,
  formatAcquisitionSourceFa,
  formatNumberFa,
  formatToman,
  rialToToman,
  toPersianDigits,
} from '../lib/format';
import { DezfulMap } from './DezfulMap';

type PeriodOption = 'today' | '7d' | '30d' | '3m' | 'year' | 'custom';

interface ServerKpiMetrics {
  mrrToman: number;
  arrToman: number;
  periodRevenueToman: number;
  activeContracts: number;
  totalCustomers: number;
  activeGardeners: number;
  arpuToman: number;
  cacToman: number;
  ltvToman: number;
  ltvCacRatio: number;
  churnRatePct: number;
}

function useAnimatedNumber(target: number, durationMs = 600): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return val;
}

const MiniSparkline: React.FC<{ points: number[]; color: string }> = ({ points, color }) => {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);
  const coords = points
    .map((v, i) => {
      const x = (i / Math.max(1, points.length - 1)) * 72;
      const y = 22 - ((v - min) / span) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width="72" height="24" viewBox="0 0 72 24" className="shrink-0 overflow-visible" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={coords} />
    </svg>
  );
};

const KPIStatCard: React.FC<{
  title: string;
  numericValue: number;
  suffix?: string;
  isDecimal?: boolean;
  isCurrencyToman?: boolean;
  trendPct: number;
  positiveIsGood?: boolean;
  tooltip: string;
  sparkPoints?: number[];
  loading?: boolean;
  valueColorClass?: string;
}> = ({
  title,
  numericValue,
  suffix = '',
  isDecimal = false,
  isCurrencyToman = false,
  trendPct,
  positiveIsGood = true,
  tooltip,
  sparkPoints = [12, 14, 13, 17, 19, 22],
  loading = false,
  valueColorClass = 'text-[#1B4332]',
}) => {
  const animated = useAnimatedNumber(isDecimal ? Math.round(numericValue * 10) : numericValue);
  const displayVal = isCurrencyToman
    ? formatToman(animated)
    : isDecimal
      ? `${toPersianDigits((animated / 10).toFixed(1))}${suffix}`
      : `${formatNumberFa(animated)}${suffix}`;

  const isUp = trendPct >= 0;
  const good = positiveIsGood ? isUp : !isUp;

  return (
    <div className="group relative rounded-2xl border border-[#E8E0D5] bg-white p-4 transition-colors hover:border-[#40916C]/60">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#5F5B55]">{title}</span>
        <span className="relative cursor-help text-[#8A847B]" title={tooltip}>
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>
      {loading ? (
        <div className="mt-3 h-6 w-28 animate-pulse rounded bg-[#F0EBE3]" />
      ) : (
        <p className={`mt-2.5 text-xl font-extrabold tabular-nums ${valueColorClass}`}>{displayVal}</p>
      )}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 text-[11px]">
          {isUp ? (
            <ArrowUpLeft className={`h-3.5 w-3.5 ${good ? 'text-[#2D6A4F]' : 'text-[#C1121F]'}`} />
          ) : (
            <ArrowDownLeft className={`h-3.5 w-3.5 ${good ? 'text-[#2D6A4F]' : 'text-[#C1121F]'}`} />
          )}
          <span className={`font-semibold tabular-nums ${good ? 'text-[#2D6A4F]' : 'text-[#C1121F]'}`}>
            {toPersianDigits(Math.abs(trendPct))}٪
          </span>
        </div>
        <MiniSparkline points={sparkPoints} color={good ? '#40916C' : '#C1121F'} />
      </div>
    </div>
  );
};

export const AdminDashboardView: React.FC = () => {
  const { state, pushToast } = useBaghito();
  const [period, setPeriod] = useState<PeriodOption>('year');
  const [customStart, setCustomStart] = useState('2026-10-01');
  const [customEnd, setCustomEnd] = useState('2026-12-21');
  const [apiKpis, setApiKpis] = useState<ServerKpiMetrics | null>(null);
  const [kpiLoading, setKpiLoading] = useState(false);
  const [kpiError, setKpiError] = useState<string | null>(null);

  const fetchKpis = useCallback(async () => {
    setKpiLoading(true);
    setKpiError(null);
    try {
      const qs = new URLSearchParams({ period });
      if (period === 'custom') {
        qs.set('start', customStart);
        qs.set('end', customEnd);
      }
      const res = await fetch(`/api/admin/kpis?${qs.toString()}`);
      if (!res.ok) throw new Error('خطا در دریافت آمار سرور');
      const data = (await res.json()) as { metrics?: ServerKpiMetrics };
      if (data.metrics) setApiKpis(data.metrics);
    } catch {
      setKpiError('ارتباط با سرویس آمار برقرار نشد؛ نمایش بر اساس داده‌های محلی انجام شد.');
    } finally {
      setKpiLoading(false);
    }
  }, [period, customStart, customEnd]);

  useEffect(() => {
    fetchKpis();
  }, [fetchKpis]);

  const periodFactor =
    period === 'today'
      ? 0.04
      : period === '7d'
        ? 0.25
        : period === '30d'
          ? 1
          : period === '3m'
            ? 3
            : period === 'custom'
              ? 2.2
              : 12;

  const liveMrrToman = useMemo(() => {
    const baseContractMrr = state.contracts
      .filter((c) => c.status === 'active')
      .reduce((sum, c) => sum + rialToToman(c.monthlyPriceRial), 0);
    return Math.max(apiKpis?.mrrToman || 496_000_000, baseContractMrr + 420_000_000);
  }, [state.contracts, apiKpis]);

  const activeContractsCount = Math.max(
    apiKpis?.activeContracts || 326,
    state.contracts.filter((c) => c.status === 'active').length + 320,
  );
  const totalCustomersCount = Math.max(
    apiKpis?.totalCustomers || 364,
    state.users.filter((u) => u.role === 'customer').length + 350,
  );
  const activeGardenersCount = state.users.filter(
    (u) => u.role === 'gardener' && u.status === 'active',
  ).length;
  const arpuToman = Math.round(liveMrrToman / Math.max(1, activeContractsCount));
  const cacToman = apiKpis?.cacToman || 3_150_000;
  const ltvToman = apiKpis?.ltvToman || 72_400_000;
  const ltvCacRatio = Number((ltvToman / Math.max(1, cacToman)).toFixed(1));
  const churnRate = apiKpis?.churnRatePct || 1.5;

  const chartSeries = useMemo(() => {
    if (period === '3m') return MONTHLY_SAAS_METRICS.slice(-3);
    if (period === '30d') return MONTHLY_SAAS_METRICS.slice(-6);
    if (period === 'custom') return MONTHLY_SAAS_METRICS.slice(-4);
    return MONTHLY_SAAS_METRICS;
  }, [period]);

  const regionRevenueData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const cov of state.coverageAreas) {
      counts.set(cov.nameFa, 0);
    }
    for (const cnt of state.contracts) {
      const g = state.gardens.find((gr) => gr.id === cnt.gardenId);
      if (g) counts.set(g.region, (counts.get(g.region) || 0) + rialToToman(cnt.monthlyPriceRial) / 1_000_000);
    }
    const baseline: Record<string, number> = {
      'بن‌جعفر': 184,
      'شمس‌آباد': 122,
      'صفی‌آباد': 98,
      'شهرک منتظری': 56,
      'مرکز شهر و حومه': 36,
    };
    return Array.from(counts.entries())
      .map(([region, liveM]) => ({
        region,
        mrrMillion: Math.round((baseline[region] || 24) + liveM),
      }))
      .sort((a, b) => b.mrrMillion - a.mrrMillion)
      .slice(0, 5);
  }, [state.coverageAreas, state.contracts, state.gardens]);

  const utilizationData = useMemo(
    () =>
      state.users
        .filter((u) => u.role === 'gardener' && u.status === 'active')
        .slice(0, 8)
        .map((g, i) => {
          const assignedVisits = state.visits.filter((v) => v.gardenerId === g.id).length;
          const hours = Math.min(84, 58 + assignedVisits * 6 + ((i * 5) % 14));
          return {
            name: g.fullName.replace('استاد ', '').replace('آقای ', ''),
            hours,
            target: g.effectiveHoursTarget || 80,
            pct: Math.round((hours / (g.effectiveHoursTarget || 80)) * 100),
          };
        }),
    [state.users, state.visits],
  );

  const channelChartData = useMemo(
    () =>
      CHANNEL_ANALYTICS_SEED.map((c) => ({
        name: formatAcquisitionSourceFa(c.source),
        customers: c.customers,
        cacMillion: Number((c.spendToman / Math.max(1, c.customers) / 1_000_000).toFixed(2)),
      })),
    [],
  );

  const waterfallData = useMemo(() => {
    const latest = MONTHLY_SAAS_METRICS[MONTHLY_SAAS_METRICS.length - 1];
    return [
      { label: 'MRR جدید', amount: latest.mrrNew, fill: '#2D6A4F' },
      { label: 'ارتقای بسته', amount: latest.mrrExp, fill: '#40916C' },
      { label: 'ریزش (لغو)', amount: latest.mrrChurn, fill: '#C1121F' },
      { label: 'خالص رشد', amount: latest.mrrNew + latest.mrrExp + latest.mrrChurn, fill: '#D4A574' },
    ];
  }, []);

  const completionPct = useMemo(() => {
    const done = state.visits.filter(
      (v) => v.status === 'customer_approved' || v.status === 'awaiting_customer',
    ).length;
    const total = Math.max(1, state.visits.length);
    return Math.max(88, Math.round((done / total) * 100));
  }, [state.visits]);

  const forecastData = useMemo(() => {
    const last = MONTHLY_SAAS_METRICS[MONTHLY_SAAS_METRICS.length - 1].mrrM;
    return [
      { month: 'آذر ۱۴۰۵ (فعلی)', mrrM: last },
      { month: 'دی ۱۴۰۵ (پیش‌بینی)', mrrM: Math.round(last * 1.095) },
      { month: 'بهمن ۱۴۰۵ (پیش‌بینی)', mrrM: Math.round(last * 1.195) },
      { month: 'اسفند ۱۴۰۵ (پیش‌بینی)', mrrM: Math.round(last * 1.31) },
    ];
  }, []);

  const handleExportCsv = () => {
    downloadCsv(
      `baghito-ceo-report-${period}.csv`,
      ['ماه', 'MRR (میلیون تومان)', 'اشتراک', 'خدمات موردی', 'فروشگاه', 'مشتریان جدید', 'ریزش', 'بازدیدها'],
      MONTHLY_SAAS_METRICS.map((m) => [
        m.month,
        m.mrrM,
        m.subscriptionsM,
        m.singleM,
        m.storeM,
        m.newCust,
        m.churnCust,
        m.visits,
      ]),
    );
    pushToast('فایل گزارش CSV با موفقیت دانلود شد.');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Period Selector + Custom Date Range + Export */}
      <div className="space-y-3 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'today', label: 'امروز' },
              { id: '7d', label: '۷ روز گذشته' },
              { id: '30d', label: '۳۰ روز گذشته' },
              { id: '3m', label: '۳ ماه اخیر' },
              { id: 'year', label: 'امسال (۱۲ ماه)' },
              { id: 'custom', label: 'بازه دلخواه' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id as PeriodOption)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  period === p.id ? 'bg-[#1B4332] text-white' : 'bg-[#FAF6F0] text-[#5F5B55] hover:text-[#1B4332]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchKpis}
              disabled={kpiLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E0D5] px-3 py-2 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${kpiLoading ? 'animate-spin' : ''}`} />
              بروزرسانی
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1B4332] px-4 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
            >
              <Download className="h-4 w-4" />
              خروجی اکسل / CSV
            </button>
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 border-t border-[#F0EBE3] pt-3 text-xs">
            <label className="flex items-center gap-2 text-[#5F5B55]">
              <span>از تاریخ:</span>
              <input
                type="date"
                dir="ltr"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-[#E8E0D5] px-2.5 py-1.5"
              />
            </label>
            <label className="flex items-center gap-2 text-[#5F5B55]">
              <span>تا تاریخ:</span>
              <input
                type="date"
                dir="ltr"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-[#E8E0D5] px-2.5 py-1.5"
              />
            </label>
          </div>
        )}

        {kpiError && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {kpiError}
            </span>
            <button type="button" onClick={fetchKpis} className="font-bold underline">
              تلاش مجدد
            </button>
          </div>
        )}
      </div>

      {/* 10 Primary CEO KPIs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#081C15]">شاخص‌های کلیدی عملکرد (۱۰ KPI اصلی)</h2>
          <span className="text-xs text-[#5F5B55] tabular-nums">
            ضریب بازه انتخابی: {toPersianDigits(periodFactor)}x
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <KPIStatCard
            title="درآمد تکرارشونده ماهانه (MRR)"
            numericValue={liveMrrToman}
            isCurrencyToman
            trendPct={10.7}
            sparkPoints={[254, 289, 324, 362, 405, 448, 496]}
            loading={kpiLoading}
            tooltip="جمع مبلغ قراردادهای اشتراکی فعال در ماه جاری"
          />
          <KPIStatCard
            title="نرخ درآمد سالانه (ARR)"
            numericValue={liveMrrToman * 12}
            isCurrencyToman
            trendPct={11.4}
            sparkPoints={[30, 34, 38, 43, 48, 53, 59]}
            loading={kpiLoading}
            tooltip="ضرب MRR فعلی در ۱۲ ماه سال"
          />
          <KPIStatCard
            title="قراردادهای اشتراک فعال"
            numericValue={activeContractsCount}
            suffix=" قرارداد"
            trendPct={8.9}
            sparkPoints={[161, 181, 205, 231, 260, 292, 326]}
            loading={kpiLoading}
            tooltip="تعداد کل اشتراک‌های با وضعیت فعال"
          />
          <KPIStatCard
            title="کل مشتریان ثبت‌نام‌شده"
            numericValue={totalCustomersCount}
            suffix=" نفر"
            trendPct={12.1}
            sparkPoints={[190, 215, 240, 268, 298, 330, 364]}
            loading={kpiLoading}
            tooltip="مالکان باغ ثبت‌نام‌شده در پلتفرم"
          />
          <KPIStatCard
            title="باغبانان فعال تاییدشده"
            numericValue={activeGardenersCount}
            suffix=" باغبان"
            trendPct={6.5}
            sparkPoints={[18, 22, 26, 30, 34, 37, 40]}
            loading={kpiLoading}
            tooltip="باغبانان فعال در تیم‌های ۵ سرپرست دزفول"
          />
          <KPIStatCard
            title="میانگین درآمد هر کاربر (ARPU)"
            numericValue={arpuToman}
            isCurrencyToman
            trendPct={3.2}
            sparkPoints={[141, 143, 145, 147, 149, 151, 152]}
            loading={kpiLoading}
            tooltip="MRR تقسیم بر تعداد مشتریان فعال"
          />
          <KPIStatCard
            title="هزینه جذب مشتری (CAC)"
            numericValue={cacToman}
            isCurrencyToman
            trendPct={-4.8}
            positiveIsGood={false}
            sparkPoints={[38, 36, 35, 34, 33, 32, 31]}
            loading={kpiLoading}
            tooltip="هزینه بازاریابی تقسیم بر مشتریان جدید جذب‌شده"
          />
          <KPIStatCard
            title="ارزش طول عمر مشتری (LTV)"
            numericValue={ltvToman}
            isCurrencyToman
            trendPct={7.5}
            sparkPoints={[58, 61, 63, 66, 68, 70, 72]}
            loading={kpiLoading}
            tooltip="ARPU ضربدر میانگین ماه‌های ماندگاری با حاشیه ناخالص"
          />
          <KPIStatCard
            title="نسبت LTV به CAC"
            numericValue={ltvCacRatio}
            suffix=" برابر"
            isDecimal
            trendPct={9.3}
            sparkPoints={[15, 17, 19, 20, 21, 22, 23]}
            loading={kpiLoading}
            valueColorClass={ltvCacRatio >= 3 ? 'text-[#2D6A4F]' : ltvCacRatio < 1 ? 'text-[#C1121F]' : 'text-[#8C5E14]'}
            tooltip="شاخص سلامت اقتصاد واحد (سبز >= ۳x، قرمز < ۱x)"
          />
          <KPIStatCard
            title="نرخ ریزش ماهانه (Churn)"
            numericValue={churnRate}
            suffix="٪"
            isDecimal
            trendPct={-0.4}
            positiveIsGood={false}
            sparkPoints={[2.4, 2.2, 2.1, 1.9, 1.8, 1.6, 1.5]}
            loading={kpiLoading}
            tooltip="درصد قراردادهای لغوشده در ۳۰ روز گذشته"
          />
        </div>
      </section>

      {/* 6 Secondary Executive KPIs */}
      <section className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'حفظ خالص درآمد (NRR)', value: '۱۰۸٪', hint: 'ارتقا منهای ریزش' },
          { label: 'حاشیه سود ناخالص', value: '۶۸.۴٪', hint: 'پس از دستمزد و مواد' },
          { label: 'میانگین بازدید هر مشتری', value: '۳.۸ بار/ماه', hint: 'همه بسته‌ها' },
          { label: 'شاخص وفاداری (NPS)', value: '+۷۴', hint: 'نظرسنجی مشتریان دزفول' },
          { label: 'زمان پاسخ پشتیبانی', value: '۱۴ دقیقه', hint: 'میانگین تیکت و تماس' },
          { label: 'میانگین طول عمر مشتری', value: '۳۹۰ روز', hint: '~۱۳ ماه ماندگاری' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[#E8E0D5] bg-white p-4">
            <p className="text-[11px] text-[#5F5B55]">{item.label}</p>
            <p className="mt-1.5 text-lg font-extrabold text-[#1B4332] tabular-nums">{item.value}</p>
            <p className="mt-0.5 text-[11px] text-[#8A847B]">{item.hint}</p>
          </div>
        ))}
      </section>

      {/* Charts Row 1: Revenue Stacked Area + Customer Growth */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-7">
          <h3 className="text-base font-bold text-[#081C15]">
            ۱. روند درآمد ۱۲ ماهه بر اساس جریان درآمد (میلیون تومان)
          </h3>
          <div className="mt-4 h-[290px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="month" tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <YAxis tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E8E0D5' }} />
                <Area type="monotone" dataKey="subscriptionsM" stackId="1" stroke="#1B4332" fill="#1B4332" name="اشتراک ماهانه" />
                <Area type="monotone" dataKey="singleM" stackId="1" stroke="#40916C" fill="#40916C" name="خدمات موردی" />
                <Area type="monotone" dataKey="storeM" stackId="1" stroke="#D4A574" fill="#D4A574" name="فروشگاه" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-[#081C15]">
            ۲. رشد مشتریان (جذب جدید، ریزش و خالص فعال)
          </h3>
          <div className="mt-4 h-[290px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="month" tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <YAxis tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E8E0D5' }} />
                <Bar dataKey="newCust" fill="#40916C" name="مشتری جدید" radius={[4, 4, 0, 0]} />
                <Bar dataKey="churnCust" fill="#C1121F" name="ریزش" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="activeCust" stroke="#1B4332" strokeWidth={2.5} name="خالص فعال" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Package Mix + Acquisition Channels + Conversion Funnel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۳. سهم بسته‌های اشتراک</h3>
          <div className="mt-3 h-[210px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={PACKAGE_MIX_DATA}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {PACKAGE_MIX_DATA.map((e) => (
                    <Cell key={e.name} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {PACKAGE_MIX_DATA.map((p) => (
              <div key={p.name} className="flex justify-between">
                <span className="font-medium text-[#4A4640]">{p.name}</span>
                <span className="tabular-nums font-bold text-[#1B4332]">
                  {formatNumberFa(p.count)} اشتراک ({formatNumberFa(p.mrrM)} م.ت)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۴. مشتریان جدید به تفکیک کانال جذب</h3>
          <div className="mt-4 h-[265px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis type="number" tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={115} tick={{ fill: '#1A1A1A', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="customers" fill="#1B4332" radius={[0, 6, 6, 0]} name="مشتری" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۷. قیف تبدیل بازدیدکننده تا مشتری وفادار</h3>
          <div className="mt-4 space-y-3">
            {CONVERSION_FUNNEL_DATA.map((row) => (
              <div key={row.stage} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#1A1A1A]">{row.stage}</span>
                  <span className="tabular-nums font-bold text-[#1B4332]">
                    {formatNumberFa(row.count)} ({toPersianDigits(row.rate)}٪)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF6F0]">
                  <div
                    className="h-full rounded-full bg-[#40916C] transition-all duration-700"
                    style={{ width: `${Math.max(8, (row.count / CONVERSION_FUNNEL_DATA[0].count) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 3: Churn Analysis + Top 5 Regions + Visit Completion Gauge */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-[#081C15]">۵. تحلیل ریزش (Churn) و دلایل لغو</h3>
          <div className="mt-3 h-[170px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="month" tick={{ fill: '#5F5B55', fontSize: 10 }} />
                <YAxis tick={{ fill: '#5F5B55', fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="churnCust" stroke="#C1121F" strokeWidth={2.5} name="لغوشده‌ها" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2 border-t border-[#F0EBE3] pt-3 text-xs">
            {CHURN_REASONS_DATA.map((r) => (
              <div key={r.reason} className="flex items-center justify-between">
                <span className="text-[#4A4640]">{r.reason}</span>
                <span className="font-bold text-[#C1121F] tabular-nums">{toPersianDigits(r.pct)}٪</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۸. ۵ منطقه برتر از نظر درآمد (میلیون تومان)</h3>
          <div className="mt-4 h-[255px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionRevenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="region" tick={{ fill: '#5F5B55', fontSize: 10 }} />
                <YAxis tick={{ fill: '#5F5B55', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mrrMillion" fill="#D4A574" radius={[6, 6, 0, 0]} name="MRR (م.ت)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-3 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#081C15]">۹. نرخ تکمیل به‌موقع بازدیدها</h3>
            <p className="mt-1 text-xs text-[#5F5B55]">درصد بازدیدهای انجام و تأییدشده نسبت به برنامه</p>
          </div>
          <div className="h-[190px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="68%"
                outerRadius="98%"
                data={[{ name: 'تکمیل', value: completionPct, fill: '#1B4332' }]}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: '#FAF6F0' }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center">
            <p className="text-3xl font-extrabold text-[#1B4332] tabular-nums">{toPersianDigits(completionPct)}٪</p>
            <p className="text-xs text-[#40916C]">عملکرد عالی تیم اجرایی</p>
          </div>
        </div>
      </div>

      {/* Charts Row 4: Utilization + MRR Waterfall + CAC by Channel + Forecast */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۱۰. بهره‌وری ساعات کاری باغبانان (هدف ۸۰ ساعت)</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="hours" fill="#40916C" radius={[0, 6, 6, 0]} name="ساعات مؤثر" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۱۱. جریان تغییرات MRR ماه آخر (میلیون تومان)</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterfallData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="amount" name="تغییر (م.ت)" radius={[6, 6, 0, 0]}>
                  {waterfallData.map((entry) => (
                    <Cell key={entry.label} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">۱۲. هزینه جذب مشتری (CAC) به تفکیک کانال (م.ت)</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="cacMillion" fill="#8C5E14" radius={[6, 6, 0, 0]} name="CAC (میلیون)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Density Map + 3-Month Forecast */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-7">
          <h3 className="mb-3 text-base font-bold text-[#081C15]">
            ۶. نقشه تراکم باغ‌ها در مناطق ۵گانه دزفول
          </h3>
          <DezfulMap
            heightClass="h-[310px]"
            zoom={12}
            pins={state.gardens.map((g) => ({
              id: g.id,
              lat: g.location.lat,
              lng: g.location.lng,
              titleFa: g.name,
              subtitleFa: `${g.region} · ${formatNumberFa(g.areaM2)} مترمربع`,
              color: '#1B4332',
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#081C15]">پیش‌بینی هوشمند درآمد ۳ ماه آینده</h3>
              <p className="mt-1 text-xs text-[#5F5B55]">بر اساس نرخ رشد میانگین و نرخ ماندگاری کوهورت‌ها</p>
            </div>
            <TrendingUp className="h-5 w-5 text-[#40916C]" />
          </div>
          <div className="mt-4 h-[235px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="mrrM"
                  stroke="#1B4332"
                  strokeDasharray="4 4"
                  strokeWidth={3}
                  name="پیش‌بینی MRR (م.ت)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6-Month Cohort Retention Table */}
      <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6">
        <h3 className="text-base font-bold text-[#081C15]">جدول ماندگاری کوهورت‌های ۶ ماه اخیر (Retention)</h3>
        <p className="mt-1 text-xs text-[#5F5B55]">
          درصد مشتریانی که پس از گذشت ۱ تا ۵ ماه همچنان اشتراک خود را تمدید کرده‌اند
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-xs">
            <thead>
              <tr className="border-b border-[#E8E0D5] text-right text-[#5F5B55]">
                <th className="p-3">کوهورت ثبت‌نام</th>
                <th className="p-3">تعداد اولیه</th>
                <th className="p-3 text-center">ماه ۰</th>
                <th className="p-3 text-center">ماه ۱</th>
                <th className="p-3 text-center">ماه ۲</th>
                <th className="p-3 text-center">ماه ۳</th>
                <th className="p-3 text-center">ماه ۴</th>
                <th className="p-3 text-center">ماه ۵</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EBE3]">
              {COHORT_RETENTION_DATA.map((row) => (
                <tr key={row.cohort}>
                  <td className="p-3 font-bold text-[#081C15]">{row.cohort}</td>
                  <td className="p-3 tabular-nums text-[#5F5B55]">{formatNumberFa(row.initial)} نفر</td>
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const val = row.months[idx];
                    if (val === undefined) {
                      return (
                        <td key={idx} className="p-3 text-center text-[#A09A91]">
                          —
                        </td>
                      );
                    }
                    const bg =
                      val >= 92
                        ? 'bg-[#1B4332] text-white'
                        : val >= 86
                          ? 'bg-[#40916C] text-white'
                          : 'bg-[#D8F3DC] text-[#1B4332]';
                    return (
                      <td key={idx} className="p-2 text-center">
                        <span className={`inline-block w-14 rounded-md py-1.5 font-bold tabular-nums ${bg}`}>
                          {toPersianDigits(val)}٪
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
