import React, { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Cpu,
  Globe,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AI_USAGE_30D_DATA } from '../data/seed';
import { useBaghito } from '../lib/store';
import { formatNumberFa, formatPersianDate, formatToman, toPersianDigits } from '../lib/format';
import type { AIProviderSetting, AnalyticsIntegrationSetting } from '../types/baghito';

export const AdminSettingsView: React.FC<{ initialTab?: 'ai' | 'analytics' }> = ({
  initialTab = 'ai',
}) => {
  const { state, updateSystemSettings, pushToast } = useBaghito();
  const [subTab, setSubTab] = useState<'ai' | 'analytics'>(initialTab);
  const [testingId, setTestingId] = useState<string | null>(null);

  const settings = state.systemSettings;
  const sortedProviders = [...settings.aiProviders].sort((a, b) => a.priority - b.priority);

  const updateProvider = (id: AIProviderSetting['id'], patch: Partial<AIProviderSetting>) => {
    updateSystemSettings({
      aiProviders: settings.aiProviders.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const moveProviderPriority = (id: AIProviderSetting['id'], direction: 'up' | 'down') => {
    const ordered = [...sortedProviders];
    const idx = ordered.findIndex((p) => p.id === id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
    const temp = ordered[idx];
    ordered[idx] = ordered[swapIdx];
    ordered[swapIdx] = temp;
    const reassigned = ordered.map((item, i) => ({ ...item, priority: i + 1 }));
    updateSystemSettings({ aiProviders: reassigned });
  };

  const handleTestAI = async (provider: AIProviderSetting) => {
    setTestingId(provider.id);
    try {
      const res = await fetch('/api/admin/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: provider.id,
          model: provider.model,
          endpointUrl: provider.endpointUrl,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        latencyMs?: number;
        messageFa?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        updateProvider(provider.id, {
          status: 'connected',
          lastTestedAt: new Date().toISOString(),
          lastLatencyMs: data.latencyMs,
          lastErrorFa: undefined,
        });
        pushToast(data.messageFa || 'اتصال برقرار شد.');
      } else {
        updateProvider(provider.id, {
          status: 'error',
          lastTestedAt: new Date().toISOString(),
          lastLatencyMs: data.latencyMs,
          lastErrorFa: data.error || 'خطا در اتصال به سرویس هوش مصنوعی',
        });
        pushToast(data.error || 'خطا در تست اتصال', 'error');
      }
    } catch {
      updateProvider(provider.id, {
        status: 'error',
        lastErrorFa: 'ارتباط با سرور باقیتو برقرار نشد.',
      });
      pushToast('خطا در برقراری ارتباط با سرور.', 'error');
    } finally {
      setTestingId(null);
    }
  };

  const updateIntegration = (
    id: AnalyticsIntegrationSetting['id'],
    patch: Partial<AnalyticsIntegrationSetting>,
  ) => {
    updateSystemSettings({
      analyticsIntegrations: settings.analyticsIntegrations.map((it) =>
        it.id === id ? { ...it, ...patch } : it,
      ),
    });
  };

  const handleTestAnalytics = async (tool: AnalyticsIntegrationSetting) => {
    setTestingId(tool.id);
    try {
      const res = await fetch('/api/admin/analytics/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: tool.id,
          primaryValue: tool.primaryValue,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; messageFa?: string; testedAt?: string };
      if (res.ok && data.ok) {
        updateIntegration(tool.id, {
          connected: true,
          status: 'connected',
          lastTestedAt: data.testedAt || new Date().toISOString(),
          lastTestMessageFa: data.messageFa,
          successRate24h: 99.5,
        });
        pushToast(`${tool.nameFa}: ${data.messageFa}`);
      } else {
        updateIntegration(tool.id, {
          status: 'error',
          lastTestMessageFa: data.messageFa || 'تنظیمات معتبر نیست.',
        });
        pushToast(data.messageFa || 'تنظیمات سرویس معتبر نیست.', 'error');
      }
    } catch {
      pushToast('خطا در تست سرویس تحلیلی.', 'error');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-4">
        <div className="inline-flex rounded-xl bg-[#FAF6F0] p-1">
          <button
            type="button"
            onClick={() => setSubTab('ai')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'ai' ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
            }`}
          >
            <Cpu className="h-4 w-4" />
            تنظیمات موتورهای هوش مصنوعی (AI API)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('analytics')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'analytics' ? 'bg-[#1B4332] text-white' : 'text-[#5F5B55]'
            }`}
          >
            <Globe className="h-4 w-4" />
            تحلیل‌گرهای شخص ثالث (Analytics)
          </button>
        </div>
        <span className="text-xs text-[#5F5B55]">تمامی تغییرات در لحظه ذخیره می‌شوند</span>
      </div>

      {/* AI SETTINGS TAB */}
      {subTab === 'ai' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            {sortedProviders.map((prov, idx) => (
              <div
                key={prov.id}
                className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FAF6F0] text-xs font-bold text-[#1B4332] tabular-nums">
                        {formatNumberFa(prov.priority)}
                      </span>
                      <h3 className="text-base font-bold text-[#081C15]">{prov.nameFa}</h3>
                    </div>
                    <p className="mt-1 text-xs text-[#5F5B55]">
                      وضعیت:{' '}
                      <strong
                        className={
                          prov.status === 'connected'
                            ? 'text-[#2D6A4F]'
                            : prov.status === 'error'
                              ? 'text-[#C1121F]'
                              : 'text-[#8C5E14]'
                        }
                      >
                        {prov.status === 'connected'
                          ? 'متصل و آماده'
                          : prov.status === 'error'
                            ? 'خطای اتصال'
                            : 'غیرفعال'}
                      </strong>
                      {prov.lastLatencyMs && ` · تأخیر ${formatNumberFa(prov.lastLatencyMs)} ms`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveProviderPriority(prov.id, 'up')}
                      className="rounded border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] disabled:opacity-30"
                      title="اولویت بالاتر در زنجیره جایگزین"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedProviders.length - 1}
                      onClick={() => moveProviderPriority(prov.id, 'down')}
                      className="rounded border border-[#E8E0D5] p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0] disabled:opacity-30"
                      title="اولویت پایین‌تر در زنجیره جایگزین"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <label className="mr-2 flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prov.enabled}
                        onChange={(e) => updateProvider(prov.id, { enabled: e.target.checked })}
                        className="h-4 w-4 accent-[#1B4332]"
                      />
                      فعال
                    </label>
                  </div>
                </div>

                {prov.managedByServerEnv ? (
                  <div className="rounded-xl border border-[#D8F3DC] bg-[#F0F7F4] p-3 text-xs text-[#1B4332] flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>کلید امنیتی جمینای به‌صورت خودکار توسط محیط امن سرور مدیریت می‌شود.</span>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs text-[#5F5B55]">نشانی Endpoint سرویس</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={prov.endpointUrl}
                      onChange={(e) => updateProvider(prov.id, { endpointUrl: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-xs"
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div>
                    <label className="mb-1 block text-[#5F5B55]">مدل فعال</label>
                    <select
                      value={prov.model}
                      onChange={(e) => updateProvider(prov.id, { model: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D5] bg-white px-2.5 py-2 text-xs"
                      dir="ltr"
                    >
                      {prov.availableModels.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[#5F5B55]">حداکثر توکن</label>
                    <input
                      type="number"
                      value={prov.maxTokens}
                      onChange={(e) => updateProvider(prov.id, { maxTokens: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[#5F5B55]">دمای پاسخ (Temperature)</label>
                    <input
                      type="number"
                      step={0.05}
                      min={0}
                      max={1}
                      value={prov.temperature}
                      onChange={(e) => updateProvider(prov.id, { temperature: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>

                {prov.lastErrorFa && (
                  <p className="rounded-lg bg-red-50 p-2.5 text-xs text-[#C1121F]">{prov.lastErrorFa}</p>
                )}

                <div className="flex items-center justify-between border-t border-[#F0EBE3] pt-3 text-xs">
                  <span className="text-[#5F5B55] tabular-nums">
                    برآورد هزینه هر ۱,۰۰۰ درخواست: {formatToman(prov.costPer1kCallsToman)}
                  </span>
                  <button
                    type="button"
                    disabled={testingId === prov.id}
                    onClick={() => handleTestAI(prov)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {testingId === prov.id ? 'در حال تست...' : 'تست اتصال'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* AI Limits & 30-day Usage Analytics */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4 lg:col-span-4">
              <h3 className="text-base font-bold text-[#081C15]">سقف مصرف و هشدار هزینه AI</h3>
              <div>
                <label className="mb-1 block text-xs text-[#5F5B55]">
                  حداکثر تشخیص روزانه برای هر مشتری
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={settings.aiDailyCustomerLimit}
                  onChange={(e) =>
                    updateSystemSettings({ aiDailyCustomerLimit: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5F5B55]">
                  آستانه هشدار هزینه ماهانه (تومان)
                </label>
                <input
                  type="number"
                  step={500_000}
                  value={settings.aiMonthlyCostAlertToman}
                  onChange={(e) =>
                    updateSystemSettings({
                      aiMonthlyCostAlertToman: Math.max(500_000, Number(e.target.value)),
                    })
                  }
                  className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div className="rounded-xl bg-[#FAF6F0] p-4 space-y-1.5 text-xs">
                <p className="font-bold text-[#1B4332]">ترتیب زنجیره جایگزین خودکار (Fallback):</p>
                <p className="text-[#4A4640]">
                  {sortedProviders
                    .filter((p) => p.enabled)
                    .map((p) => p.nameFa)
                    .join(' ← ') || 'فقط جمینای فعال است'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
              <h3 className="text-base font-bold text-[#081C15]">تعداد درخواست‌های تشخیص گیاه (۳۰ روز)</h3>
              <div className="mt-4 h-[220px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={AI_USAGE_30D_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="calls" fill="#1B4332" radius={[6, 6, 0, 0]} name="درخواست موفق" />
                    <Bar dataKey="errors" fill="#C1121F" radius={[6, 6, 0, 0]} name="خطا" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 lg:col-span-4">
              <h3 className="text-base font-bold text-[#081C15]">هزینه تجمعی AI (تومان)</h3>
              <div className="mt-4 h-[220px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={AI_USAGE_30D_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D5" />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="costToman" stroke="#D4A574" strokeWidth={2.5} name="هزینه" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* THIRD-PARTY ANALYTICS TAB */}
      {subTab === 'analytics' && (
        <div className="space-y-6">
          {/* Global Tracking Toggles */}
          <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-[#081C15]">تنظیمات عمومی رهگیری و حریم خصوصی</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              {[
                { key: 'utmEnabled' as const, label: 'ثبت خودکار پارامترهای UTM و کوکی معرف' },
                { key: 'privacyModeStripPii' as const, label: 'حذف داده‌های شخصی (PII) پیش از ارسال به ابزارها' },
                { key: 'cookieConsentBanner' as const, label: 'نمایش بنر رضایت کوکی برای کاربران' },
                { key: 'serverSideForwarding' as const, label: 'ارسال رویدادهای پرداخت از سرور (CAPI)' },
              ].map((t) => (
                <label
                  key={t.key}
                  className="flex items-center justify-between rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/60 px-4 py-3 cursor-pointer"
                >
                  <span className="text-xs font-medium text-[#1A1A1A]">{t.label}</span>
                  <input
                    type="checkbox"
                    checked={settings.globalTracking[t.key]}
                    onChange={(e) =>
                      updateSystemSettings({
                        globalTracking: { ...settings.globalTracking, [t.key]: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#1B4332]"
                  />
                </label>
              ))}
              <div className="flex items-center justify-between rounded-xl border border-[#E8E0D5] bg-[#FAF6F0]/60 px-4 py-2.5">
                <span className="text-xs font-medium text-[#1A1A1A]">مدت اعتبار کوکی انتساب (روز)</span>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={settings.globalTracking.cookieDays}
                  onChange={(e) =>
                    updateSystemSettings({
                      globalTracking: {
                        ...settings.globalTracking,
                        cookieDays: Number(e.target.value) || 90,
                      },
                    })
                  }
                  className="w-20 rounded-lg border border-[#E8E0D5] bg-white px-2.5 py-1 text-center text-xs tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* 8 Integration Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            {settings.analyticsIntegrations.map((tool) => (
              <div
                key={tool.id}
                className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#081C15]">{tool.nameFa}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#5F5B55]">{tool.descriptionFa}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                      tool.status === 'connected'
                        ? 'bg-[#F0F7F4] text-[#1B4332]'
                        : tool.status === 'error'
                          ? 'bg-red-50 text-[#C1121F]'
                          : 'bg-[#FAF6F0] text-[#5F5B55]'
                    }`}
                  >
                    {tool.status === 'connected' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : tool.status === 'error' ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Activity className="h-3.5 w-3.5" />
                    )}
                    {tool.status === 'connected'
                      ? 'متصل'
                      : tool.status === 'error'
                        ? 'خطا'
                        : 'قطع'}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block text-[#5F5B55]">{tool.primaryLabelFa}</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={tool.primaryValue}
                      onChange={(e) => updateIntegration(tool.id, { primaryValue: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-xs"
                    />
                  </div>
                  {tool.secondaryLabelFa && (
                    <div>
                      <label className="mb-1 block text-[#5F5B55]">{tool.secondaryLabelFa}</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={tool.secondaryValue || ''}
                        onChange={(e) => updateIntegration(tool.id, { secondaryValue: e.target.value })}
                        className="w-full rounded-lg border border-[#E8E0D5] px-3 py-2 text-left text-xs"
                      />
                    </div>
                  )}
                </div>

                {tool.lastTestMessageFa && (
                  <p className="text-xs text-[#5F5B55]">
                    {tool.lastTestMessageFa}
                    {tool.lastTestedAt && ` (${formatPersianDate(tool.lastTestedAt)})`}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EBE3] pt-3 text-xs">
                  <span className="tabular-nums text-[#5F5B55]">
                    نرخ موفقیت ۲۴ ساعت گذشته: {toPersianDigits(tool.successRate24h)}٪
                  </span>
                  <div className="flex items-center gap-2">
                    {tool.connected && (
                      <button
                        type="button"
                        onClick={() =>
                          updateIntegration(tool.id, {
                            connected: false,
                            status: 'disconnected',
                            successRate24h: 0,
                          })
                        }
                        className="rounded-lg border border-[#E8E0D5] px-3 py-1.5 font-semibold text-[#5F5B55] hover:bg-[#FAF6F0]"
                      >
                        قطع اتصال
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={testingId === tool.id}
                      onClick={() => handleTestAnalytics(tool)}
                      className="rounded-lg bg-[#1B4332] px-4 py-1.5 font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-60"
                    >
                      {testingId === tool.id ? 'در حال بررسی...' : 'تست اتصال و ذخیره'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
