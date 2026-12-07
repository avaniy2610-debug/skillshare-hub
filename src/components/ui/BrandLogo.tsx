import React from 'react';
import { motion } from 'motion/react';

export function BrandLogo({
  size = 'md',
  showText = true,
  inverted = false,
  subtitle,
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  inverted?: boolean;
  subtitle?: string;
  className?: string;
}) {
  const iconDims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <motion.span
        whileHover={{ rotate: 8, scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        className={`${iconDims} relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#F97316] p-[2px] shadow-md shadow-[#2563EB]/20 shrink-0`}
      >
        <span className="w-full h-full rounded-[10px] bg-[#0B1020] flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-[72%] h-[72%]" aria-hidden="true">
            <defs>
              <linearGradient id="shLogoGradA" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
              <linearGradient id="shLogoGradB" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>
            {/* Interlocking reciprocal exchange arcs */}
            <path
              d="M7 14C7 9.5 11.2 6 16.5 6C20.2 6 23.4 7.8 25 10.6"
              fill="none"
              stroke="url(#shLogoGradA)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M25 18C25 22.5 20.8 26 15.5 26C11.8 26 8.6 24.2 7 21.4"
              fill="none"
              stroke="url(#shLogoGradB)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Dual peer nodes */}
            <circle cx="9.5" cy="14.5" r="2.8" fill="#60A5FA" />
            <circle cx="22.5" cy="17.5" r="2.8" fill="#FB923C" />
            <circle cx="16" cy="16" r="2.1" fill="#34D399" />
          </svg>
        </span>
      </motion.span>

      {showText && (
        <span className="inline-flex flex-col leading-none">
          <span
            className={`${textSize} font-extrabold tracking-tight font-[var(--font-display)] ${
              inverted ? 'text-white' : 'text-[#0F172A] dark:text-[#F8FAFC]'
            }`}
          >
            SkillShare{' '}
            <span className="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316] dark:from-[#60A5FA] dark:via-[#A78BFA] dark:to-[#FB923C] bg-clip-text text-transparent">
              Hub
            </span>
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 text-[11px] font-medium ${
                inverted ? 'text-white/75' : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
