import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'inline' | 'banner' }> = ({
  variant = 'inline',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'banner'
            ? 'inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2D6A4F] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 rounded-lg border border-[#1B4332] bg-white px-4 py-2 text-sm font-medium text-[#1B4332] hover:bg-[#F0F7F4] transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="h-4 w-4" />
        نصب باقیتو روی صفحه اصلی
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#081C15]">نصب نسخه وب‌اپلیکیشن باقیتو</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1.5 text-[#5F5B55] hover:bg-[#FAF6F0]"
                aria-label="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[#4A4640]">
              {isIOS ? (
                <>
                  <p className="flex items-center gap-2">
                    <Share className="h-4 w-4 shrink-0 text-[#1B4332]" />
                    ۱. در مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید.
                  </p>
                  <p>۲. گزینه «افزودن به صفحه اصلی» (Add to Home Screen) را انتخاب کنید.</p>
                </>
              ) : (
                <>
                  <p>۱. در منوی مرورگر موبایل یا دسکتاپ گزینه Install App یا Add to Home Screen را انتخاب کنید.</p>
                  <p>۲. پس از نصب، باقیتو به‌صورت تمام‌صفحه و با پشتیبانی آفلاین برای خط زمانی باغ اجرا می‌شود.</p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full rounded-lg bg-[#1B4332] py-2.5 text-sm font-medium text-white hover:bg-[#2D6A4F]"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#8C5E14] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>اتصال اینترنت قطع است — در حال نمایش داده‌های ذخیره‌شده.</span>
    </div>
  );
};
