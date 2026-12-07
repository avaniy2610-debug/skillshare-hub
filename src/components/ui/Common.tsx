import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { AnimatedCardVisual } from './AnimatedVisuals';

const AVATAR_TONES = [
  'bg-gradient-to-br from-[#2563EB] to-[#0284C7] text-white shadow-sm shadow-[#2563EB]/25',
  'bg-gradient-to-br from-[#7C3AED] to-[#DB2777] text-white shadow-sm shadow-[#7C3AED]/25',
  'bg-gradient-to-br from-[#F97316] to-[#E11D48] text-white shadow-sm shadow-[#F97316]/25',
  'bg-gradient-to-br from-[#059669] to-[#0D9488] text-white shadow-sm shadow-[#059669]/25',
];

export function Avatar({
  name,
  size = 'md',
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const initials = (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const toneIdx = (name || 'A').charCodeAt(0) % AVATAR_TONES.length;
  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-14 h-14 text-base'
        : size === 'xl'
          ? 'w-20 h-20 text-xl'
          : 'w-10 h-10 text-sm';

  return (
    <div
      aria-label={name}
      className={`${sizeClass} ${AVATAR_TONES[toneIdx]} rounded-full flex items-center justify-center font-bold shrink-0 select-none ring-2 ring-white dark:ring-[#11192E]`}
    >
      {initials || 'S'}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090E1C]/65 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full ${maxWidth} rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-2xl overflow-hidden my-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#DCE3F4] dark:border-[#26355C]">
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] pr-4">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-[#EDF1FC] dark:hover:bg-[#182342] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-6 max-h-[82vh] overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const MOTIF_OPTIONS = [
  { label: 'Auto by Category', value: '' },
  { label: 'Code Lines', value: 'motif:code' },
  { label: 'Design Geometry', value: 'motif:design' },
  { label: 'Data Spline', value: 'motif:data' },
  { label: 'Audio Waveforms', value: 'motif:media' },
  { label: 'Blueprint Grid', value: 'motif:project' },
];

export function MotifPickerField({
  label,
  value,
  category,
  title,
  onChange,
}: {
  label: string;
  value: string;
  category?: string;
  title?: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">{label}</label>
      <div className="flex flex-wrap gap-2">
        {MOTIF_OPTIONS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              value === opt.value
                ? 'border-[#2563EB] bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white shadow-xs'
                : 'border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB]/60'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl overflow-hidden border border-[#DCE3F4] dark:border-[#26355C] max-w-sm">
        <AnimatedCardVisual
          category={category || 'Web Development'}
          title={title || 'Card Artwork Preview'}
          motifHint={value}
          className="h-28"
        />
      </div>
    </div>
  );
}
