import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useBaghito } from '../lib/store';

interface LogoutConfirmButtonProps {
  compact?: boolean;
  className?: string;
}

export const LogoutConfirmButton: React.FC<LogoutConfirmButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { logout } = useBaghito();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className={
          className ||
          (compact
            ? 'inline-flex items-center gap-1.5 rounded-lg p-2 text-xs font-medium text-[#C1121F] hover:bg-red-50'
            : 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#C1121F] hover:bg-red-50')
        }
        aria-label="خروج از حساب کاربری"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        {!compact && <span>خروج از حساب</span>}
      </button>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081C15]/55 p-4 backdrop-blur-sm"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-[#C1121F]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <LogOut className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#081C15]">خروج از حساب کاربری</h3>
            </div>
            <p className="text-sm leading-7 text-[#4A4640]">
              آیا مطمئن هستید که می‌خواهید خارج شوید؟
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-[#E8E0D5] px-4 py-2 text-xs font-semibold text-[#5F5B55] hover:bg-[#FAF6F0]"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  logout();
                }}
                className="rounded-lg bg-[#C1121F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A00E19]"
              >
                بله، خروج
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
