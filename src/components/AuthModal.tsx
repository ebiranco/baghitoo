import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useBaghito } from '../lib/store';
import { Logo } from './Logo';
import { toPersianDigits } from '../lib/format';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authMode, closeAuth, loginAsRole, loginWithMobile } = useBaghito();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>(authMode);

  if (!authModalOpen) return null;

  const normalizeMobile = (val: string) =>
    val.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/\s+/g, '');

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeMobile(mobile);
    if (!/^09\d{9}$/.test(clean)) {
      setError('شماره موبایل را صحیح وارد کنید (مثال: ۰۹۱۶۱۲۳۴۵۶۷).');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = normalizeMobile(otp);
    if (cleanOtp.length < 4) {
      setError('کد تأیید ۴ رقمی را وارد کنید (در حالت آزمایشی مثلاً ۱۲۳۴).');
      return;
    }
    loginWithMobile(normalizeMobile(mobile), fullName, referralCode);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/60 p-4 backdrop-blur-sm"
      onClick={closeAuth}
    >
      <div
        className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <button
            type="button"
            onClick={closeAuth}
            className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
            aria-label="بستن"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex items-center gap-1 rounded-lg bg-[#FAF6F0] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setStep('phone');
              setError('');
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'login' ? 'bg-white text-[#1B4332] shadow-sm' : 'text-[#5F5B55]'
            }`}
          >
            ورود
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setStep('phone');
              setError('');
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'register' ? 'bg-white text-[#1B4332] shadow-sm' : 'text-[#5F5B55]'
            }`}
          >
            ثبت‌نام مالک باغ
          </button>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                  نام و نام خانوادگی
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: مهدی رضایی"
                  className="w-full rounded-lg border border-[#E8E0D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#40916C] focus:ring-2 focus:ring-[#40916C]/20"
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                شماره موبایل
              </label>
              <input
                type="tel"
                dir="ltr"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="09161234567"
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-4 py-3 text-left text-sm tabular-nums outline-none focus:border-[#40916C] focus:ring-2 focus:ring-[#40916C]/20"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                  کد معرف (اختیاری — ۱۰٪ تخفیف)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="BAGHITO-MR456"
                  className="w-full rounded-lg border border-[#E8E0D5] bg-white px-4 py-2.5 text-left text-sm uppercase outline-none focus:border-[#40916C]"
                />
              </div>
            )}

            {error && <p className="text-xs font-medium text-[#C1121F]">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F] transition-colors"
            >
              دریافت کد تأیید پیامکی
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <p className="text-sm text-[#5F5B55]">
              کد تأیید برای شماره <span className="font-semibold text-[#1A1A1A] tabular-nums">{toPersianDigits(mobile)}</span> ارسال شد. (در پیش‌نمایش هر کد ۴ رقمی معتبر است)
            </p>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">کد تأیید</label>
              <input
                type="text"
                dir="ltr"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1234"
                className="w-full rounded-lg border border-[#E8E0D5] bg-white px-4 py-3 text-center text-lg tracking-widest tabular-nums outline-none focus:border-[#40916C] focus:ring-2 focus:ring-[#40916C]/20"
              />
            </div>
            {error && <p className="text-xs font-medium text-[#C1121F]">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-lg bg-[#1B4332] py-3 text-sm font-semibold text-white hover:bg-[#2D6A4F] transition-colors"
            >
              تأیید و ورود
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full py-1.5 text-xs text-[#5F5B55] hover:text-[#1B4332]"
            >
              ویرایش شماره موبایل
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#E8E0D5] pt-5">
          <p className="mb-3 text-xs font-medium text-[#5F5B55]">ورود سریع به پنل‌های آزمایشی بر اساس نقش:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => loginAsRole('customer')}
              className="rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] px-3 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4] transition-colors"
            >
              پنل مشتری (آقای رضایی)
            </button>
            <button
              type="button"
              onClick={() => loginAsRole('gardener')}
              className="rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] px-3 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4] transition-colors"
            >
              پنل باغبان (حاج‌محمد)
            </button>
            <button
              type="button"
              onClick={() => loginAsRole('supervisor')}
              className="rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] px-3 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4] transition-colors"
            >
              پنل سرپرست (حاج‌آقا کریمی)
            </button>
            <button
              type="button"
              onClick={() => loginAsRole('admin')}
              className="rounded-lg border border-[#E8E0D5] bg-[#FAF6F0] px-3 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F0F7F4] transition-colors"
            >
              پنل سوپر ادمین
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
