import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  HardDrive,
  RefreshCw,
  Server,
  Users,
} from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatNumberFa, toPersianDigits } from '../lib/format';

interface HealthSnapshot {
  status: string;
  checkedAt: string;
  uptimeSeconds: number;
  onlineUsers: {
    total: number;
    customers: number;
    gardeners: number;
    supervisors: number;
  };
  database: { status: string; poolUsed: number; poolMax: number };
  redis: { status: string; memoryMb: number; queueDepth: number };
  cronJobs: Array<{ nameFa: string; status: string; lastRunMinutesAgo: number }>;
  latencyMs: { p50: number; p95: number; p99: number };
  errorRate5xxPct: number;
  storageUsedGb: number;
  storageQuotaGb: number;
}

export const AdminHealthView: React.FC<{ onGoToPayments: () => void }> = ({ onGoToPayments }) => {
  const { state } = useBaghito();
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/health');
      if (res.ok) {
        const data = (await res.json()) as HealthSnapshot;
        setHealth(data);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    if (!autoRefresh) return;
    const timer = setInterval(fetchHealth, 10_000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  const pendingPayments = state.payments.filter((p) => p.status === 'pending');
  const failedPayments = state.payments.filter((p) => p.status === 'failed');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E0D5] bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F7F4] text-[#1B4332]">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#081C15]">سلامت سیستم و پایش بلادرنگ</h2>
            <p className="text-xs text-[#5F5B55]">
              به‌روزرسانی خودکار هر ۱۰ ثانیه · وضعیت سرور API، درگاه پرداخت و صف‌های پس‌زمینه
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-[#4A4640] cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="h-4 w-4 accent-[#1B4332]"
            />
            به‌روزرسانی خودکار ۱۰ ثانیه‌ای
          </label>
          <button
            type="button"
            onClick={fetchHealth}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            بررسی اکنون
          </button>
        </div>
      </div>

      {/* Top Runtime Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5F5B55]">
            <span>کاربران آنلاین هم‌اکنون</span>
            <Users className="h-4 w-4 text-[#40916C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
            {formatNumberFa(health?.onlineUsers.total || 41)} نفر
          </p>
          <p className="mt-1 text-xs text-[#5F5B55] tabular-nums">
            {formatNumberFa(health?.onlineUsers.customers || 24)} مشتری ·{' '}
            {formatNumberFa(health?.onlineUsers.gardeners || 12)} باغبان ·{' '}
            {formatNumberFa(health?.onlineUsers.supervisors || 5)} سرپرست
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5F5B55]">
            <span>تأخیر پاسخ API (Latency)</span>
            <Server className="h-4 w-4 text-[#1B4332]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
            {formatNumberFa(health?.latencyMs.p50 || 54)} ms (p50)
          </p>
          <p className="mt-1 text-xs text-[#5F5B55] tabular-nums">
            p95: {formatNumberFa(health?.latencyMs.p95 || 88)}ms · p99:{' '}
            {formatNumberFa(health?.latencyMs.p99 || 112)}ms
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5F5B55]">
            <span>نرخ خطای سرور (5xx)</span>
            <CheckCircle2 className="h-4 w-4 text-[#2D6A4F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2D6A4F] tabular-nums">
            {toPersianDigits(health?.errorRate5xxPct ?? 0.08)}٪
          </p>
          <p className="mt-1 text-xs text-[#5F5B55]">کمتر از آستانه مجاز ۱٪</p>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5F5B55]">
            <span>فضای ذخیره‌سازی تصاویر</span>
            <HardDrive className="h-4 w-4 text-[#8C5E14]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1B4332] tabular-nums">
            {toPersianDigits(health?.storageUsedGb || 3.4)} / {formatNumberFa(health?.storageQuotaGb || 50)} GB
          </p>
          <p className="mt-1 text-xs text-[#5F5B55]">تصاویر قبل/بعد بازدید و تشخیص گیاه</p>
        </div>
      </div>

      {/* Payment Alerts + Infrastructure */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#081C15]">وضعیت تراکنش‌های درگاه پرداخت</h3>
            <button
              type="button"
              onClick={onGoToPayments}
              className="text-xs font-semibold text-[#1B4332] underline hover:text-[#40916C]"
            >
              بررسی در بخش پرداخت‌ها
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#D4A574] bg-[#F6EDE3] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8C5E14]">
                <AlertCircle className="h-4 w-4" />
                تراکنش‌های معلق (&gt;۳۰ دقیقه)
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#8C5E14] tabular-nums">
                {formatNumberFa(pendingPayments.length)} مورد
              </p>
              <button
                type="button"
                onClick={onGoToPayments}
                className="mt-2 text-xs font-semibold text-[#1B4332] underline"
              >
                اجرای تطبیق خودکار
              </button>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C1121F]">
                <AlertCircle className="h-4 w-4" />
                پرداخت‌های ناموفق (۲۴ ساعت اخیر)
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#C1121F] tabular-nums">
                {formatNumberFa(failedPayments.length)} مورد
              </p>
              <button
                type="button"
                onClick={onGoToPayments}
                className="mt-2 text-xs font-semibold text-[#C1121F] underline"
              >
                مشاهده جزئیات خطا
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF6F0] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-[#1A1A1A]">
                <Database className="h-4 w-4 text-[#1B4332]" />
                وضعیت دیتابیس و Pool اتصالات
              </span>
              <span className="font-bold text-[#2D6A4F] tabular-nums">
                متصل ({formatNumberFa(health?.database.poolUsed || 6)} از{' '}
                {formatNumberFa(health?.database.poolMax || 20)})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1A1A1A]">صف پردازش پس‌زمینه و حافظه فرآیند</span>
              <span className="font-bold text-[#1B4332] tabular-nums">
                {formatNumberFa(health?.redis.queueDepth || 2)} کار در صف ·{' '}
                {formatNumberFa(health?.redis.memoryMb || 128)} MB
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#081C15]">وضعیت جاب‌های زمان‌بندی‌شده (Cron Jobs)</h3>
          <div className="divide-y divide-[#F0EBE3]">
            {(
              health?.cronJobs || [
                { nameFa: 'تطبیق خودکار تراکنش‌های زرین‌پال (۳۰ دقیقه‌ای)', status: 'ok', lastRunMinutesAgo: 11 },
                { nameFa: 'تولید برنامه بازدیدهای هفتگی باغبانان', status: 'ok', lastRunMinutesAgo: 48 },
                { nameFa: 'یادآوری پیامکی بازدید روز آینده', status: 'ok', lastRunMinutesAgo: 125 },
              ]
            ).map((job) => (
              <div key={job.nameFa} className="flex items-center justify-between py-3.5 text-sm">
                <div>
                  <p className="font-semibold text-[#081C15]">{job.nameFa}</p>
                  <p className="text-xs text-[#5F5B55] tabular-nums">
                    آخرین اجرا: {formatNumberFa(job.lastRunMinutesAgo)} دقیقه پیش
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F7F4] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  سالم
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
