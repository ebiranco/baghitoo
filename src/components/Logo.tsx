import React from 'react';

interface LogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}) => {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const leafFill = variant === 'light' ? '#FFFFFF' : '#1B4332';
  const accentFill = variant === 'light' ? '#D4A574' : '#40916C';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#081C15]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Geometric leaf shaped subtly like the Persian letter «ب» */}
        <path
          d="M8 15C8 24.5 14 29 22.5 29C29.5 29 33 25 33 17.5C33 11 28.5 7 22 7C16.5 7 13.5 10.5 14 14.5C14.5 18 17.5 19.5 21 19.5C24.5 19.5 26.8 17.5 26.8 15C26.8 13.4 25.5 12.2 23.8 12.2"
          stroke={leafFill}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 15C8 11.5 10.5 8.5 14 7.5"
          stroke={accentFill}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* The signature dot beneath «ب» */}
        <circle cx="20.5" cy="34.5" r="2.7" fill={accentFill} />
      </svg>
      {showWordmark && (
        <span
          className={`font-bold tracking-tight ${textColor} ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl'
          }`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          باقیتو
        </span>
      )}
    </span>
  );
};
