import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Copy, Download, Link2, Plus, RefreshCw, Share2, Users } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHANNEL_ANALYTICS_SEED } from '../data/seed';
import { useBaghito } from '../lib/store';
import {
  downloadCsv,
  formatAcquisitionSourceFa,
  formatNumberFa,
  formatToman,
  toPersianDigits,
} from '../lib/format';
import type { AcquisitionSource } from '../types/baghito';

const COLORS = ['#1B4332', '#40916C', '#D4A574', '#8C5E14', '#52796F', '#2F3E46', '#74C69D'];

export const AdminAcquisitionView: React.FC = () => {
  const { state, recordManualAttribution, pushToast } = useBaghito();

  // UTM Builder state
  const [utmSource, setUtmSource] = useState('instagram');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('dezful_winter_1405');
  const [utmContent, setUtmContent] = useState('story_video_1');

  // Manual attribution entry
  const [manualSource, setManualSource] = useState<AcquisitionSource>('offline_event');
  const [manualCampaign, setManualCampaign] = useState('معرفی تلفنی یا حضوری دفتر دزفول');
  const [apiLoading, setApiLoading] = useState(false);
  const [liveTrackedCount, setLiveTrackedCount] = useState<number | null>(null);

  const loadAcquisitionFromApi = useCallback(async () => {
    setApiLoading(true);
    try {
      const res = await fetch('/api/admin/analytics/acquisition');
      if (res.ok) {
        const data = (await res.json()) as { trackedLiveEvents?: number };
        if (typeof data.trackedLiveEvents === 'number') {
          setLiveTrackedCount(data.trackedLiveEvents);
        }
      }
    } catch {
      // keep local fallback
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcquisitionFromApi();
  }, [loadAcquisitionFromApi]);

  const liveChannelStats = useMemo(() => {
    const liveCounts = new Map<string, number>();
    for (const ev of state.acquisitionEvents) {
      liveCounts.set(ev.source, (liveCounts.get(ev.source) || 0) + 1);
    }

    return CHANNEL_ANALYTICS_SEED.map((row) => {
      const extra = liveCounts.get(row.source) || 0;
      const visitors = row.visitors + extra;
      const customers = row.customers + (extra > 1 ? 1 : 0);
      const convRate = Number(((customers / Math.max(1, visitors)) * 100).toFixed(1));
      const cac = row.spendToman > 0 ? Math.round(row.spendToman / Math.max(1, customers)) : 0;
      const ltvCac = cac > 0 ? Number((row.ltvToman / cac).toFixed(1)) : 99;
      return {
        ...row,
        labelFa: formatAcquisitionSourceFa(row.source),
        visitors,
        customers,
        convRate,
        cac,
        ltvCac,
        sparkData: row.trend.map((v, i) => ({ m: i + 1, v })),
      };
    });
  }, [state.acquisitionEvents]);

  const timeSeriesData = useMemo(
    () => [
      { month: 'تیر', instagram: 14, organic: 10, referral: 7, paid_google: 5, other: 4 },
      { month: 'مرداد', instagram: 16, organic: 11, referral: 9, paid_google: 6, other: 5 },
      { month: 'شهریور', instagram: 19, organic: 13, referral: 11, paid_google: 7, other: 6 },
      { month: 'مهر', instagram: 21, organic: 15, referral: 12, paid_google: 7, other: 6 },
      { month: 'آبان', instagram: 23, organic: 16, referral: 14, paid_google: 7, other: 7 },
      { month: 'آذر', instagram: 25, organic: 18, referral: 15, paid_google: 8, other: 8 },
    ],
    [],
  );

  const topCampaigns = useMemo(() => {
    const campaignMap = new Map<string, { source: AcquisitionSource; signups: number; customers: number }>();
    for (const ev of state.acquisitionEvents) {
      const key = ev.campaign || 'بدون نام کمپین';
      const cur = campaignMap.get(key) || { source: ev.source, signups: 0, customers: 0 };
      cur.signups += 1;
      if (ev.userId) cur.customers += 1;
      campaignMap.set(key, cur);
    }
    const seeded = [
      { name: 'summer_dezful_2026', source: 'instagram' as const, signups: 148, customers: 46 },
      { name: 'villa_care_ahvaz', source: 'paid_google' as const, signups: 94, customers: 29 },
      { name: 'dezful_entrance_billboard', source: 'billboard_qr' as const, signups: 56, customers: 18 },
      { name: 'ahvaz_owners_group', source: 'whatsapp' as const, signups: 44, customers: 15 },
      { name: 'BAGHITO-MR456', source: 'referral' as const, signups: 24, customers: 12 },
    ];
    for (const s of seeded) {
      if (!campaignMap.has(s.name)) {
        campaignMap.set(s.name, { source: s.source, signups: s.signups, customers: s.customers });
      }
    }
    return Array.from(campaignMap.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.customers - a.customers)
      .slice(0, 10);
  }, [state.acquisitionEvents]);

  const topReferrers = useMemo(() => {
    const customers = state.users.filter((u) => u.role === 'customer');
    return customers.slice(0, 6).map((c, idx) => {
      const refCount = state.referrals.filter((r) => r.referrerId === c.id).length;
      return {
        id: c.id,
        fullName: c.fullName,
        code: c.referralCode || `BAGHITO-00${idx + 1}`,
        referrals: Math.max(refCount, idx === 0 ? 5 : idx === 1 ? 3 : 1),
        rewardToman: Math.max(refCount, idx === 0 ? 5 : 1) * 975_000,
      };
    });
  }, [state.users, state.referrals]);

  const generatedUtmUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://baghito.ir';
    const params = new URLSearchParams();
    if (utmSource.trim()) params.set('utm_source', utmSource.trim());
    if (utmMedium.trim()) params.set('utm_medium', utmMedium.trim());
    if (utmCampaign.trim()) params.set('utm_campaign', utmCampaign.trim());
    if (utmContent.trim()) params.set('utm_content', utmContent.trim());
    return `${base}/?${params.toString()}`;
  }, [utmSource, utmMedium, utmCampaign, utmContent]);

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(generatedUtmUrl);
    pushToast('لینک UTM در حافظه کپی شد.');
  };

  const handleExport = () => {
    downloadCsv(
      'baghito-acquisition-channels.csv',
      ['کانال', 'بازدیدکننده', 'ثبت‌نام', 'مشتری جدید', 'نرخ تبدیل %', 'CAC (تومان)', 'LTV (تومان)'],
      liveChannelStats.map((c) => [
        c.labelFa,
        c.visitors,
        c.signups,
        c.customers,
        c.convRate,
        c.cac,
        c.ltvToman,
      ]),
    );
    pushToast('گزارش کانال‌های جذب دانلود شد.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-[#081C15]">تحلیل کانال‌های جذب مشتری (Attribution & UTM)</h2>
          <p className="mt-1 text-xs text-[#5F5B55]">
            رهگیری منبع ورود کاربران (کوکی ۹۰ روزه _baghito_attrib)، هزینه جذب هر کانال و برنامه معرفی دوستان
          </p>
        </div>
        <div className="flex items-center gap-2">
          {liveTrackedCount !== null && (
            <span className="rounded-lg bg-[#F0F7F4] px-3 py-1.5 text-xs font-medium text-[#1B4332] tabular-nums">
              رویداد زنده سرور: {formatNumberFa(liveTrackedCount)}
            </span>
          )}
          <button
            type="button"
            onClick={loadAcquisitionFromApi}
            disabled={apiLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E0D5] px-3 py-2 text-xs font-medium text-[#5F5B55] hover:bg-[#FAF6F0] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${apiLoading ? 'animate-spin' : ''}`} />
            بروزرسانی
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1B4332] px-4 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
          >
            <Download className="h-4 w-4" />
            خروجی CSV
          </button>
        </div>
      </div>

      {/* Bar + Pie + Stacked Time-Series */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-[#081C15]">تعداد مشتریان جذب‌شده بر اساس کانال</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={liveChannelStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="labelFa" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="customers" fill="#1B4332" radius={[6, 6, 0, 0]} name="مشتری" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-3">
          <h3 className="text-base font-bold text-[#081C15]">سهم هر کانال</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={liveChannelStats} dataKey="customers" nameKey="labelFa" innerRadius={44} outerRadius={78}>
                  {liveChannelStats.map((c, idx) => (
                    <Cell key={c.source} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-[#081C15]">روند ماهانه کانال‌ها</h3>
          <div className="mt-4 h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="instagram" stackId="1" stroke="#1B4332" fill="#1B4332" name="اینستاگرام" />
                <Area type="monotone" dataKey="organic" stackId="1" stroke="#40916C" fill="#40916C" name="ارگانیک" />
                <Area type="monotone" dataKey="referral" stackId="1" stroke="#D4A574" fill="#D4A574" name="معرفی" />
                <Area type="monotone" dataKey="paid_google" stackId="1" stroke="#8C5E14" fill="#8C5E14" name="گوگل ادز" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Channel Performance Table */}
      <div className="rounded-2xl border border-[#E8E0D5] bg-white overflow-x-auto">
        <div className="border-b border-[#E8E0D5] p-5">
          <h3 className="text-base font-bold text-[#081C15]">جدول عملکرد اقتصادی کانال‌های جذب</h3>
        </div>
        <table className="w-full min-w-[780px] text-sm">
          <thead>
            <tr className="border-b border-[#E8E0D5] text-right text-xs text-[#5F5B55]">
              <th className="p-4">کانال جذب</th>
              <th className="p-4">مشتری جدید</th>
              <th className="p-4">نرخ تبدیل</th>
              <th className="p-4">CAC (هزینه جذب)</th>
              <th className="p-4">LTV میانگین</th>
              <th className="p-4">نسبت LTV:CAC</th>
              <th className="p-4">روند ۶ ماهه</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE3]">
            {liveChannelStats.map((row) => (
              <tr key={row.source} className="hover:bg-[#FAF6F0]/60">
                <td className="p-4 font-bold text-[#081C15]">{row.labelFa}</td>
                <td className="p-4 tabular-nums font-semibold text-[#1B4332]">{formatNumberFa(row.customers)}</td>
                <td className="p-4 tabular-nums">{toPersianDigits(row.convRate)}٪</td>
                <td className="p-4 tabular-nums">{row.cac > 0 ? formatToman(row.cac) : 'ارگانیک (۰)'}</td>
                <td className="p-4 tabular-nums font-medium">{formatToman(row.ltvToman)}</td>
                <td className="p-4 tabular-nums font-bold text-[#2D6A4F]">
                  {row.ltvCac >= 99 ? '∞' : `${toPersianDigits(row.ltvCac)}x`}
                </td>
                <td className="p-3 w-32">
                  <div className="h-8 w-24" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={row.sparkData}>
                        <Line type="monotone" dataKey="v" stroke="#40916C" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top Campaigns + Top Referrers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#081C15]">کمپین‌های برتر UTM</h3>
          <div className="divide-y divide-[#F0EBE3] text-sm">
            {topCampaigns.map((c) => (
              <div key={c.name} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-bold text-[#081C15]" dir="ltr">
                    {c.name}
                  </p>
                  <p className="text-xs text-[#5F5B55]">{formatAcquisitionSourceFa(c.source)}</p>
                </div>
                <div className="text-left text-xs tabular-nums">
                  <p className="font-bold text-[#1B4332]">{formatNumberFa(c.customers)} مشتری</p>
                  <p className="text-[#5F5B55]">{formatNumberFa(c.signups)} ثبت‌نام</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#081C15]">برترین معرف‌های مشتریان (Referral)</h3>
            <Share2 className="h-4 w-4 text-[#40916C]" />
          </div>
          <div className="divide-y divide-[#F0EBE3] text-sm">
            {topReferrers.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-bold text-[#081C15]">{r.fullName}</p>
                  <p className="text-xs text-[#5F5B55] tabular-nums" dir="ltr">
                    کد معرف: {r.code}
                  </p>
                </div>
                <div className="text-left text-xs tabular-nums">
                  <p className="font-bold text-[#1B4332]">{formatNumberFa(r.referrals)} معرفی موفق</p>
                  <p className="text-[#8C5E14]">پاداش: {formatToman(r.rewardToman)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* UTM Link Builder + Manual Offline Attribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#1B4332]">
            <Link2 className="h-5 w-5" />
            <h3 className="text-base font-bold">ساخت لینک کمپین تبلیغاتی (UTM Builder)</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">منبع (utm_source)</label>
              <input
                type="text"
                dir="ltr"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">رسانه (utm_medium)</label>
              <input
                type="text"
                dir="ltr"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">نام کمپین (utm_campaign)</label>
              <input
                type="text"
                dir="ltr"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">محتوا (utm_content)</label>
              <input
                type="text"
                dir="ltr"
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-sm"
              />
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF6F0] p-3 flex items-center justify-between gap-2">
            <code className="text-xs text-[#1B4332] break-all" dir="ltr">
              {generatedUtmUrl}
            </code>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Copy className="h-3.5 w-3.5" />
              کپی
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#1B4332]">
            <Users className="h-5 w-5" />
            <h3 className="text-base font-bold">ثبت دستی جذب آفلاین / حضوری</h3>
          </div>
          <p className="text-xs text-[#5F5B55]">
            برای مشتریانی که از طریق بیلبورد، تراکت دزفول یا تماس مستقیم تلفنی ثبت‌نام کرده‌اند
          </p>
          <div className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">کانال ورود</label>
              <select
                value={manualSource}
                onChange={(e) => setManualSource(e.target.value as AcquisitionSource)}
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-3 py-2.5 text-sm"
              >
                <option value="offline_event">معرفی حضوری / دفتر دزفول</option>
                <option value="billboard_qr">بیلبورد و تراکت دزفول</option>
                <option value="sms_campaign">کمپین پیامکی</option>
                <option value="whatsapp">تماس یا واتساپ مستقیم</option>
                <option value="referral">معرفی تلفنی مشتری قبلی</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#5F5B55]">عنوان کمپین یا توضیح</label>
              <input
                type="text"
                value={manualCampaign}
                onChange={(e) => setManualCampaign(e.target.value)}
                className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => recordManualAttribution({ source: manualSource, campaign: manualCampaign })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]"
            >
              <Plus className="h-4 w-4" />
              ثبت رویداد جذب
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
