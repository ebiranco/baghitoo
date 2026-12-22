import React, { useState } from 'react';
import { CheckCircle2, Clock, CreditCard, ShieldCheck, X, XCircle } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { formatNumberFa, formatToman, rialToToman, toPersianDigits } from '../lib/format';
import type { Payment, PaymentEvent } from '../types/baghito';

export const CheckoutModal: React.FC = () => {
  const { checkoutReq, closeCheckout, currentUser, recordPaymentOutcome, pushToast } = useBaghito();
  const [step, setStep] = useState<'review' | 'gateway' | 'result'>('review');
  const [gateway, setGateway] = useState<'zarinpal' | 'nextpay'>('zarinpal');
  const [loading, setLoading] = useState(false);
  const [authority, setAuthority] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [idemKey, setIdemKey] = useState('');
  const [resultStatus, setResultStatus] = useState<'verified' | 'failed' | 'pending' | null>(null);
  const [refId, setRefId] = useState<number | undefined>();
  const [error, setError] = useState('');

  if (!checkoutReq) return null;

  const amountToman = rialToToman(checkoutReq.amountRial);

  const resetAndClose = () => {
    setStep('review');
    setError('');
    setResultStatus(null);
    setAuthority('');
    setRefId(undefined);
    closeCheckout();
  };

  const handleRequestPayment = async () => {
    setLoading(true);
    setError('');
    const key = `idem_${checkoutReq.orderId}_${Date.now()}`;
    setIdemKey(key);
    try {
      const res = await fetch('/api/payments/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
        },
        body: JSON.stringify({
          orderId: checkoutReq.orderId,
          orderNumber: checkoutReq.orderNumber,
          amountRial: checkoutReq.amountRial,
          mobile: currentUser?.mobile || '09161234567',
          description: checkoutReq.titleFa,
          gateway,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        redirectUrl?: string;
        sandboxMode?: boolean;
        payment?: { paymentId: string; authority: string };
      };
      if (!res.ok || !data.payment) {
        setError(data.error || 'خطا در اتصال به درگاه پرداخت.');
        setLoading(false);
        return;
      }
      setPaymentId(data.payment.paymentId);
      setAuthority(data.payment.authority);
      if (data.redirectUrl && !data.sandboxMode) {
        pushToast('در حال انتقال به درگاه زرین‌پال...', 'info');
      }
      setStep('gateway');
    } catch {
      setError('ارتباط با سرور پرداخت برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  const handleCallback = async (status: 'OK' | 'NOK' | 'TIMEOUT') => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payments/zarinpal/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authority, status }),
      });
      const data = (await res.json()) as {
        error?: string;
        pendingReconciliation?: boolean;
        payment?: {
          paymentId: string;
          status: 'pending' | 'verified' | 'failed';
          refId?: number;
          cardPan?: string;
          gatewayCode?: number;
          verifiedAt?: string;
          failedAt?: string;
        };
      };
      if (!res.ok || !data.payment) {
        setError(data.error || 'خطا در تأیید تراکنش.');
        setLoading(false);
        return;
      }

      const outcome: 'verified' | 'failed' | 'pending' = data.pendingReconciliation
        ? 'pending'
        : data.payment.status === 'verified'
        ? 'verified'
        : 'failed';

      const paymentRecord: Payment = {
        id: data.payment.paymentId || paymentId,
        orderId: checkoutReq.orderId,
        userId: currentUser?.id || 'u_cust_1',
        gateway,
        amountRial: checkoutReq.amountRial,
        status: outcome,
        authority,
        refId: data.payment.refId,
        cardPan: data.payment.cardPan,
        gatewayCode: data.payment.gatewayCode,
        idempotencyKey: idemKey,
        createdAt: new Date().toISOString(),
        verifiedAt: data.payment.verifiedAt,
        failedAt: data.payment.failedAt,
      };

      const eventRecord: PaymentEvent = {
        id: `pev_${Date.now()}`,
        paymentId: paymentRecord.id,
        eventType: outcome === 'verified' ? 'verified' : outcome === 'pending' ? 'verify_error' : 'failed',
        messageFa:
          outcome === 'verified'
            ? `پرداخت سفارش ${checkoutReq.orderNumber} تأیید و سفارش با موفقیت فعال شد.`
            : outcome === 'pending'
            ? 'تراکنش در صف تطبیق خودکار قرار گرفت.'
            : 'پرداخت ناموفق یا توسط کاربر لغو شد.',
        rawPayload: { authority, status, ref_id: data.payment.refId },
        createdAt: new Date().toISOString(),
      };

      recordPaymentOutcome(checkoutReq.orderId, paymentRecord, outcome, eventRecord);
      setRefId(data.payment.refId);
      setResultStatus(outcome);
      setStep('result');
    } catch {
      setError('خطا در ارتباط با سرور تأیید پرداخت.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/60 p-4 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        className="animate-scale-in w-full max-w-lg rounded-2xl bg-white p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-4">
          <div className="flex items-center gap-2 text-[#1B4332]">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-lg font-bold">پرداخت آنلاین زرین‌پال</h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 'review' && (
          <div className="mt-5 space-y-5">
            <div className="rounded-xl bg-[#FAF6F0] p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#5F5B55]">شماره سفارش</span>
                <span className="font-semibold tabular-nums">{toPersianDigits(checkoutReq.orderNumber)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5F5B55]">شرح پرداخت</span>
                <span className="font-medium text-left">{checkoutReq.titleFa}</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#E8E0D5] pt-2.5 text-base font-bold text-[#1B4332]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">{formatToman(amountToman)}</span>
              </div>
              <p className="text-xs text-[#5F5B55] tabular-nums">
                معادل ثبت‌شده بانکی: {formatNumberFa(checkoutReq.amountRial)} ریال
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-[#1A1A1A]">انتخاب درگاه پرداخت</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGateway('zarinpal')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                    gateway === 'zarinpal'
                      ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                      : 'border-[#E8E0D5] text-[#5F5B55] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  زرین‌پال (اصلی)
                </button>
                <button
                  type="button"
                  onClick={() => setGateway('nextpay')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                    gateway === 'nextpay'
                      ? 'border-[#1B4332] bg-[#F0F7F4] text-[#1B4332]'
                      : 'border-[#E8E0D5] text-[#5F5B55] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  نکست‌پی (پشتیبان)
                </button>
              </div>
            </div>

            <p className="text-xs leading-6 text-[#5F5B55]">
              پرداخت به‌صورت مستقیم و امن از طریق درگاه زرین‌پال انجام می‌شود. کیفیت تمام بازدیدها تحت ضمانت بازبینی سرپرست است.
            </p>

            {error && <p className="text-xs font-medium text-[#C1121F]">{error}</p>}

            <button
              type="button"
              disabled={loading}
              onClick={handleRequestPayment}
              className="w-full rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-60 transition-colors"
            >
              {loading ? 'در حال ایجاد شناسه پرداخت...' : 'اتصال به درگاه پرداخت'}
            </button>
          </div>
        )}

        {step === 'gateway' && (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#E8E0D5] bg-[#FAF6F0] p-4 space-y-2 text-sm">
              <p className="font-semibold text-[#081C15]">
                محیط آزمایشی درگاه {gateway === 'zarinpal' ? 'زرین‌پال' : 'نکست‌پی'}
              </p>
              <p className="text-xs text-[#5F5B55] tabular-nums break-all">
                شناسه مرجع (Authority): {authority}
              </p>
              <p className="text-xs text-[#5F5B55] tabular-nums">
                مبلغ: {formatToman(amountToman)}
              </p>
            </div>
            <p className="text-sm text-[#4A4640]">
              برای آزمایش سناریوهای مختلف تایید سرور به سرور و تطبیق خودکار، یکی از حالت‌های زیر را انتخاب کنید:
            </p>
            {error && <p className="text-xs font-medium text-[#C1121F]">{error}</p>}
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleCallback('OK')}
                className="rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F] disabled:opacity-60"
              >
                تأیید پرداخت موفق (کد ۱۰۰)
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleCallback('TIMEOUT')}
                className="rounded-lg border border-[#D4A574] bg-[#F6EDE3] py-3 text-sm font-semibold text-[#6F4E1E] hover:bg-[#EFE2D3] disabled:opacity-60"
              >
                شبیه‌سازی تأخیر بانک (صف تطبیق ۳۰ دقیقه‌ای)
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleCallback('NOK')}
                className="rounded-lg border border-[#E8E0D5] py-3 text-sm font-medium text-[#C1121F] hover:bg-red-50 disabled:opacity-60"
              >
                انصراف از پرداخت
              </button>
            </div>
          </div>
        )}

        {step === 'result' && (
          <div className="mt-6 space-y-4 text-center">
            {resultStatus === 'verified' && (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#2D6A4F]" />
                <h4 className="text-xl font-bold text-[#081C15]">پرداخت با موفقیت تأیید شد</h4>
                <p className="text-sm text-[#5F5B55] tabular-nums">
                  شماره پیگیری بانکی: {refId ? toPersianDigits(refId) : '—'}
                </p>
                <p className="text-xs text-[#5F5B55]">
                  پرداخت با موفقیت ثبت شد و برنامه بازدید یا ارسال سفارش شما هم‌اکنون فعال گردید.
                </p>
              </>
            )}
            {resultStatus === 'pending' && (
              <>
                <Clock className="mx-auto h-12 w-12 text-[#B7791F]" />
                <h4 className="text-xl font-bold text-[#081C15]">تراکنش در حال بررسی بانکی است</h4>
                <p className="text-sm text-[#5F5B55]">
                  پاسخ بانک با تأخیر همراه بود. این پرداخت در صف تطبیق خودکار ثبت شد و سوپر ادمین نیز می‌تواند آن را بررسی کند.
                </p>
              </>
            )}
            {resultStatus === 'failed' && (
              <>
                <XCircle className="mx-auto h-12 w-12 text-[#C1121F]" />
                <h4 className="text-xl font-bold text-[#081C15]">پرداخت ناموفق بود</h4>
                <p className="text-sm text-[#5F5B55]">
                  هیچ مبلغی کسر نشده است. می‌توانید دوباره از بخش سفارش‌ها پرداخت را انجام دهید.
                </p>
              </>
            )}
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 w-full rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F]"
            >
              بازگشت به پنل
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
