import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  Code2,
  Compass,
  Cpu,
  FolderKanban,
  Mic,
  Palette,
  Pause,
  Play,
} from 'lucide-react';

const HERO_TRACKS = [
  {
    id: 'code-design',
    label: 'Web Dev ↔ Design',
    leftName: 'Aarav Mehta',
    leftInitials: 'AM',
    leftRole: 'B.Tech CS · Sem 5',
    leftSkill: 'React & TypeScript',
    leftLevel: 'Advanced',
    rightName: 'Maya Lin',
    rightInitials: 'ML',
    rightRole: 'B.Des Visual · Sem 6',
    rightSkill: 'Figma Brand Systems',
    rightLevel: 'Intermediate',
    matchScore: 95,
    outcome: 'Swapping 2 hrs/week · Portfolio & Grid Systems',
  },
  {
    id: 'data-speaking',
    label: 'Data Science ↔ Pitching',
    leftName: 'Arjun Patel',
    leftInitials: 'AP',
    leftRole: 'M.S. Data Science',
    leftSkill: 'Python & ML Modeling',
    leftLevel: 'Advanced',
    rightName: 'Liam O’Connor',
    rightInitials: 'LO',
    rightRole: 'B.B.A. Entrepreneurship',
    rightSkill: 'Demo Pitch & Debate',
    rightLevel: 'Advanced',
    matchScore: 92,
    outcome: 'Thesis presentation & hackathon demo prep',
  },
  {
    id: 'video-app',
    label: 'Film Editing ↔ Mobile',
    leftName: 'Sofia Alvarez',
    leftInitials: 'SA',
    leftRole: 'B.A. Film Studies',
    leftSkill: 'Story Color Grading',
    leftLevel: 'Intermediate',
    rightName: 'Zara Khan',
    rightInitials: 'ZK',
    rightRole: 'B.S. Software Eng.',
    rightSkill: 'React Native Apps',
    rightLevel: 'Intermediate',
    matchScore: 88,
    outcome: 'Cross-campus app demo reel & UI flow',
  },
];

export function HeroExchangeCanvas() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [swapPulse, setSwapPulse] = useState(0);
  const track = HERO_TRACKS[activeIdx];

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_TRACKS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const circumference = 2 * Math.PI * 18;
  const dashOffset = circumference * (1 - track.matchScore / 100);

  return (
    <div className="relative rounded-3xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E] shadow-xl shadow-[#2563EB]/10 overflow-hidden h-full flex flex-col justify-between min-h-[430px]">
      {/* Vivid Chromatic Top Accent Strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] via-[#F97316] to-[#10B981]" />

      <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between relative">
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-[#2563EB]/20 to-[#7C3AED]/20 dark:from-[#3B82F6]/25 dark:to-[#8B5CF6]/20 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1.06, 1, 1.06], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-tr from-[#F97316]/20 to-[#10B981]/15 dark:from-[#FB923C]/18 dark:to-[#34D399]/15 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(37, 99, 235, 0.16) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Interactive Track Selector */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCE3F4] dark:border-[#26355C]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
              Live Skill Exchange Simulation
            </span>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause simulation cycle' : 'Play simulation cycle'}
              className="sm:hidden p-1.5 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] cursor-pointer"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EDF1FC] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C]">
              {HERO_TRACKS.map((item, idx) => {
                const active = activeIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setAutoPlay(false);
                    }}
                    className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-track-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause auto-cycle' : 'Resume auto-cycle'}
              className="hidden sm:inline-flex p-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors cursor-pointer shrink-0"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Animated Bidirectional Exchange Stage */}
        <div className="relative z-10 my-5 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 sm:gap-4 items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`left-${track.id}-${swapPulse}`}
                initial={{ opacity: 0, x: -16, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.98 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="sm:col-span-5 rounded-2xl border border-[#BFDBFE] dark:border-[#2563EB]/40 bg-gradient-to-br from-[#EFF6FF] via-white to-[#F5F3FF] dark:from-[#172554]/55 dark:via-[#11192E] dark:to-[#1E1B4B]/45 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white text-[11px] font-bold flex items-center justify-center">
                    {track.leftInitials}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {track.leftLevel}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">{track.leftName}</p>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">{track.leftRole}</p>
                <div className="mt-3 pt-3 border-t border-[#DBEAFE] dark:border-[#26355C]">
                  <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">Teaches Peer</p>
                  <p className="text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] truncate">{track.leftSkill}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="sm:col-span-1 flex sm:flex-col items-center justify-center gap-2 py-1">
              <motion.button
                type="button"
                onClick={() => {
                  setSwapPulse((n) => n + 1);
                  setActiveIdx((prev) => (prev + 1) % HERO_TRACKS.length);
                }}
                whileHover={{ scale: 1.12, rotate: 180 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                aria-label="Cycle skill swap match"
                className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#F97316] flex items-center justify-center text-white shadow-md shadow-[#7C3AED]/25 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.48], opacity: [0.45, 0] }}
                  transition={{ duration: 2.3, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-[#7C3AED] dark:border-[#A78BFA]"
                />
              </motion.button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`right-${track.id}-${swapPulse}`}
                initial={{ opacity: 0, x: 16, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -10, scale: 0.98 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="sm:col-span-5 rounded-2xl border border-[#FED7AA] dark:border-[#F97316]/40 bg-gradient-to-br from-[#FFF7ED] via-white to-[#ECFDF5] dark:from-[#431407]/45 dark:via-[#11192E] dark:to-[#064E3B]/30 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F97316] to-[#E11D48] text-white text-[11px] font-bold flex items-center justify-center">
                    {track.rightInitials}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-[#EA580C] dark:text-[#FB923C]">
                    {track.rightLevel}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">{track.rightName}</p>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">{track.rightRole}</p>
                <div className="mt-3 pt-3 border-t border-[#FFEDD5] dark:border-[#26355C]">
                  <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">Teaches Back</p>
                  <p className="text-sm font-bold text-[#EA580C] dark:text-[#FB923C] truncate">{track.rightSkill}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dual-Spline Animated Signal Exchange Paths */}
          <div className="mt-5 px-1">
            <svg viewBox="0 0 420 52" className="w-full h-12 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="cobaltFlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.3" />
                </linearGradient>
                <linearGradient id="coralFlow" x1="100%" y1="0%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#EC4899" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              <path
                d="M 18 26 Q 210 2 402 26"
                fill="none"
                stroke="url(#cobaltFlow)"
                strokeWidth="2.4"
                strokeDasharray="5 5"
              />
              <path
                d="M 402 26 Q 210 50 18 26"
                fill="none"
                stroke="url(#coralFlow)"
                strokeWidth="2.4"
                strokeDasharray="5 5"
              />

              <circle cx="18" cy="26" r="4.5" fill="#2563EB" />
              <circle cx="402" cy="26" r="4.5" fill="#F97316" />

              <motion.circle
                r="5.5"
                fill="#2563EB"
                animate={{
                  cx: [18, 114, 210, 306, 402],
                  cy: [26, 15, 13, 15, 26],
                }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.circle
                r="5.5"
                fill="#F97316"
                animate={{
                  cx: [402, 306, 210, 114, 18],
                  cy: [26, 37, 39, 37, 26],
                }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </svg>
          </div>
        </div>

        {/* Bottom Outcome Strip with Synergy Gauge Ring */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`footer-${track.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 rounded-2xl bg-gradient-to-r from-[#EFF6FF] via-[#F5F3FF] to-[#FFF7ED] dark:from-[#172554]/60 dark:via-[#1E1B4B]/60 dark:to-[#431407]/40 border border-[#BFDBFE] dark:border-[#26355C] px-4 py-3 flex items-center justify-between gap-3 text-xs"
          >
            <span className="font-semibold text-[#1E3A8A] dark:text-[#DBEAFE] leading-snug">{track.outcome}</span>
            <div className="flex items-center gap-2 shrink-0">
              <svg viewBox="0 0 44 44" className="w-9 h-9 -rotate-90" aria-hidden="true">
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="currentColor"
                  className="text-[#2563EB]/20 dark:text-[#60A5FA]/20"
                  strokeWidth="3.5"
                />
                <motion.circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#059669"
                  className="dark:stroke-[#34D399]"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="font-mono font-extrabold text-[#059669] dark:text-[#34D399] tabular-nums">
                {track.matchScore}%
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AboutLearningCycle() {
  const [step, setStep] = useState(0);
  const stages = [
    {
      num: '01',
      title: 'Offer What You Practice',
      desc: 'List your strongest technical, creative, or communication skill so classmates can discover your workshops.',
      accent: 'text-[#2563EB] dark:text-[#60A5FA]',
      border: 'border-[#2563EB] bg-gradient-to-r from-[#EFF6FF] to-[#F5F3FF] dark:from-[#172554]/50 dark:to-[#11192E]',
    },
    {
      num: '02',
      title: 'Match With Mutual Learners',
      desc: 'Our skill matcher pairs you with peers who want your expertise and teach the exact skills on your wishlist.',
      accent: 'text-[#EA580C] dark:text-[#FB923C]',
      border: 'border-[#F97316] bg-gradient-to-r from-[#FFF7ED] to-[#FDF2F8] dark:from-[#431407]/45 dark:to-[#11192E]',
    },
    {
      num: '03',
      title: 'Ship Real Campus Projects',
      desc: 'Combine engineering, design, media, and business peers into project teams with shared milestones and badges.',
      accent: 'text-[#059669] dark:text-[#34D399]',
      border: 'border-[#059669] bg-gradient-to-r from-[#ECFDF5] to-[#EFF6FF] dark:from-[#064E3B]/45 dark:to-[#11192E]',
    },
  ];

  return (
    <div className="rounded-3xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E] shadow-lg shadow-[#2563EB]/5 overflow-hidden flex flex-col justify-between h-full">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#F97316] to-[#059669]" />
      <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">Peer Learning Loop</span>
          <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8]">Interactive Cycle</span>
        </div>

        <div className="relative flex items-center justify-center my-2 py-3">
          <svg viewBox="0 0 240 240" className="w-52 h-52" aria-hidden="true">
            <circle
              cx="120"
              cy="120"
              r="96"
              fill="none"
              stroke="currentColor"
              className="text-[#DCE3F4] dark:text-[#26355C]"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '120px 120px' }}
            >
              <circle
                cx="120"
                cy="120"
                r="96"
                fill="none"
                stroke="#2563EB"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="135 500"
              />
              <circle cx="120" cy="24" r="6" fill="#2563EB" />
            </motion.g>

            <motion.g
              animate={{ rotate: -360 }}
              transition={{ duration: 19, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '120px 120px' }}
            >
              <circle
                cx="120"
                cy="120"
                r="70"
                fill="none"
                stroke="#F97316"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="110 360"
              />
              <circle cx="190" cy="120" r="5" fill="#F97316" />
            </motion.g>

            <motion.circle
              cx="120"
              cy="120"
              r="46"
              fill="none"
              stroke="#059669"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="5 5"
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '120px 120px' }}
            />
          </svg>

          <AnimatePresence mode="wait">
            <motion.div
              key={stages[step].num}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none"
            >
              <span className={`font-mono text-xs font-bold ${stages[step].accent}`}>Stage {stages[step].num}</span>
              <span className="mt-1 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] max-w-[130px] leading-tight">
                {stages[step].title}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-2.5 mt-4">
          {stages.map((s, idx) => {
            const active = step === idx;
            return (
              <motion.button
                key={s.num}
                type="button"
                onClick={() => setStep(idx)}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.16 }}
                className={`relative w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? s.border
                    : 'border-[#DCE3F4] dark:border-[#26355C] hover:border-[#2563EB]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${s.accent}`}>
                    {s.num}. {s.title}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="about-stage-dot"
                      className={`text-[11px] font-mono font-bold ${s.accent}`}
                    >
                      Active
                    </motion.span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">{s.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AuthNetworkGraphic() {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xs p-5 space-y-4">
      <div className="flex items-center justify-between text-xs text-sky-100">
        <span className="font-semibold">Campus Skill Network</span>
        <span className="font-mono">Peer Mesh</span>
      </div>
      <div className="relative h-32 flex items-center justify-between px-2">
        <svg viewBox="0 0 260 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <path
            d="M 32 50 Q 130 6 228 50"
            fill="none"
            stroke="rgba(96,165,250,0.45)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M 32 50 Q 130 94 228 50"
            fill="none"
            stroke="rgba(251,146,60,0.65)"
            strokeWidth="2"
          />
          <motion.circle
            r="4.5"
            fill="#60A5FA"
            animate={{ cx: [32, 130, 228, 130, 32], cy: [50, 28, 50, 72, 50] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            r="4"
            fill="#FB923C"
            animate={{ cx: [228, 130, 32, 130, 228], cy: [50, 72, 50, 28, 50] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 px-3 py-2 rounded-xl bg-gradient-to-r from-[#2563EB]/80 to-[#7C3AED]/80 text-xs font-semibold border border-white/25 text-white"
        >
          Your Skills
        </motion.div>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 w-8 h-8 rounded-full bg-white/20 border border-white/40 flex items-center justify-center"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-white" />
        </motion.div>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="relative z-10 px-3 py-2 rounded-xl bg-gradient-to-r from-[#F97316]/85 to-[#E11D48]/85 border border-white/25 text-xs font-semibold text-white"
        >
          Peer Mentors
        </motion.div>
      </div>
    </div>
  );
}

export type VisualMotif = 'auto' | 'code' | 'design' | 'data' | 'media' | 'project';

export function resolveMotif(category: string, imageUrl?: string): Exclude<VisualMotif, 'auto'> {
  if (imageUrl && imageUrl.startsWith('motif:')) {
    const m = imageUrl.slice(6);
    if (m === 'code' || m === 'design' || m === 'data' || m === 'media' || m === 'project') return m;
  }
  const c = (category || '').toLowerCase();
  if (c.includes('web') || c.includes('program') || c.includes('app')) return 'code';
  if (c.includes('design') || c.includes('photo') || c.includes('creative')) return 'design';
  if (c.includes('data') || c.includes('ai') || c.includes('research') || c.includes('business')) return 'data';
  if (c.includes('video') || c.includes('speak') || c.includes('communicat') || c.includes('language')) return 'media';
  return 'project';
}

export function AnimatedCardVisual({
  category,
  title,
  motifHint,
  className = 'h-40',
}: {
  category: string;
  title: string;
  motifHint?: string;
  className?: string;
}) {
  const motif = resolveMotif(category, motifHint);

  const palette =
    motif === 'code'
      ? 'from-[#DBEAFE] via-[#EDE9FE] to-[#E0F2FE] dark:from-[#1E3A8A]/70 dark:via-[#1E1B4B]/75 dark:to-[#0C4A6E]/70'
      : motif === 'design'
        ? 'from-[#FCE7F3] via-[#FFEDD5] to-[#EDE9FE] dark:from-[#831843]/55 dark:via-[#7C2D12]/55 dark:to-[#3B0764]/60'
        : motif === 'data'
          ? 'from-[#D1FAE5] via-[#E0F2FE] to-[#DBEAFE] dark:from-[#065F46]/65 dark:via-[#0F172A]/80 dark:to-[#1E3A8A]/65'
          : motif === 'media'
            ? 'from-[#FFEDD5] via-[#FEF3C7] to-[#FCE7F3] dark:from-[#7C2D12]/65 dark:via-[#78350F]/55 dark:to-[#831843]/55'
            : 'from-[#E0E7FF] via-[#D1FAE5] to-[#FFEDD5] dark:from-[#312E81]/65 dark:via-[#064E3B]/55 dark:to-[#7C2D12]/50';

  const emblemBg =
    motif === 'code'
      ? 'from-[#2563EB] to-[#7C3AED]'
      : motif === 'design'
        ? 'from-[#EC4899] to-[#F97316]'
        : motif === 'data'
          ? 'from-[#059669] to-[#0284C7]'
          : motif === 'media'
            ? 'from-[#F97316] to-[#D97706]'
            : 'from-[#7C3AED] to-[#2563EB]';

  const Icon =
    motif === 'code'
      ? Code2
      : motif === 'design'
        ? Palette
        : motif === 'data'
          ? Cpu
          : motif === 'media'
            ? Mic
            : FolderKanban;

  return (
    <div
      className={`group relative overflow-hidden bg-gradient-to-br ${palette} flex items-center justify-between p-5 ${className}`}
    >
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(37, 99, 235, 0.16) 1px, transparent 0)',
          backgroundSize: '16px 16px',
        }}
      />

      {motif === 'code' && (
        <div className="relative z-10 w-full space-y-2 max-w-[205px]" aria-hidden="true">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
          </div>
          <motion.div
            animate={{ scaleX: [0.82, 1, 0.82] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'left' }}
            className="h-2 w-28 rounded-full bg-[#2563EB]/60 dark:bg-[#60A5FA]/70"
          />
          <motion.div
            animate={{ scaleX: [1, 0.7, 1] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'left' }}
            className="h-2 w-40 rounded-full bg-[#7C3AED]/55 dark:bg-[#A78BFA]/65 ml-4"
          />
          <motion.div
            animate={{ scaleX: [0.75, 1, 0.75] }}
            transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'left' }}
            className="h-2 w-32 rounded-full bg-[#0284C7]/50 dark:bg-[#38BDF8]/60 ml-4"
          />
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-20 rounded-full bg-[#0F172A]/25 dark:bg-white/30" />
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="w-1.5 h-3.5 rounded-xs bg-[#2563EB] dark:bg-[#60A5FA]"
            />
          </div>
        </div>
      )}

      {motif === 'design' && (
        <svg viewBox="0 0 185 96" className="relative z-10 w-44 h-24" aria-hidden="true">
          <motion.circle
            cx="52"
            cy="48"
            r="27"
            fill="#EC4899"
            fillOpacity="0.14"
            stroke="#DB2777"
            strokeOpacity="0.85"
            strokeWidth="2.2"
            animate={{ scale: [1, 1.09, 1], rotate: [0, 90, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '52px 48px' }}
          />
          <motion.rect
            x="74"
            y="22"
            width="52"
            height="52"
            rx="12"
            fill="#F97316"
            fillOpacity="0.14"
            stroke="#EA580C"
            strokeOpacity="0.85"
            strokeWidth="2.2"
            animate={{ rotate: [0, 12, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 48px' }}
          />
          <motion.path
            d="M 20 74 Q 88 12 162 56"
            fill="none"
            stroke="#7C3AED"
            strokeOpacity="0.85"
            strokeWidth="2.2"
            strokeDasharray="4 4"
            animate={{ pathLength: [0.3, 1, 0.3] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      )}

      {motif === 'data' && (
        <svg viewBox="0 0 185 96" className="relative z-10 w-44 h-24" aria-hidden="true">
          <motion.polyline
            points="12,74 48,50 86,58 124,26 168,18"
            fill="none"
            stroke="#059669"
            strokeOpacity="0.9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.4 }}
            animate={{ pathLength: [0.4, 1, 0.4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {[
            [12, 74],
            [48, 50],
            [86, 58],
            [124, 26],
            [168, 18],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="4.5"
              fill={idx % 2 === 0 ? '#2563EB' : '#F97316'}
              animate={{ scale: [1, 1.4, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: idx * 0.22 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          ))}
        </svg>
      )}

      {motif === 'media' && (
        <div className="relative z-10 flex items-center gap-4" aria-hidden="true">
          <div className="flex items-end gap-1.5 h-14">
            {[24, 46, 32, 54, 38, 28, 48, 30].map((h, idx) => (
              <motion.div
                key={idx}
                style={{ height: `${h}px`, transformOrigin: 'bottom' }}
                animate={{ scaleY: [0.45, 1, 0.45] }}
                transition={{ duration: 1.5 + idx * 0.14, repeat: Infinity, ease: 'easeInOut' }}
                className={`w-1.5 rounded-full ${idx % 2 === 0 ? 'bg-[#F97316]' : 'bg-[#EC4899]'}`}
              />
            ))}
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 rounded-full border-2 border-dashed border-[#D97706] flex items-center justify-center"
          >
            <div className="w-3 h-3 rounded-full bg-[#F97316]" />
          </motion.div>
        </div>
      )}

      {motif === 'project' && (
        <div className="relative z-10 grid grid-cols-2 gap-2 w-36" aria-hidden="true">
          {[0, 1, 2, 3].map((n) => (
            <motion.div
              key={n}
              animate={{ y: [0, n % 2 === 0 ? -4 : 4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: n * 0.22 }}
              className="h-9 rounded-lg border border-[#2563EB]/30 bg-white/90 dark:bg-[#11192E]/90 flex items-center px-2 gap-1.5 shadow-xs"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  n === 0 ? 'bg-[#2563EB]' : n === 1 ? 'bg-[#F97316]' : n === 2 ? 'bg-[#059669]' : 'bg-[#7C3AED]'
                }`}
              />
              <span className="h-1.5 flex-1 rounded-full bg-[#DCE3F4] dark:bg-[#26355C]" />
            </motion.div>
          ))}
        </div>
      )}

      {/* Right Corner Gradient Emblem */}
      <div className="relative z-10 flex flex-col items-end justify-between h-full shrink-0 pl-3">
        <motion.div
          whileHover={{ rotate: 8, scale: 1.08 }}
          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${emblemBg} flex items-center justify-center text-white shadow-md`}
        >
          <Icon className="w-5 h-5" />
        </motion.div>
        <span className="text-[11px] font-mono font-bold text-[#0F172A]/80 dark:text-[#F8FAFC]/85 max-w-[125px] truncate">
          {title}
        </span>
      </div>
    </div>
  );
}
