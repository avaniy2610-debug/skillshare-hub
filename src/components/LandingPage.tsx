import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  Globe,
  Mail,
  Megaphone,
  Menu,
  Mic,
  Moon,
  Music,
  Palette,
  PenTool,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sun,
  Users,
  Video,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../shared/constants';
import type { EditablePlatformStats, SkillListing } from '../shared/types';
import { Avatar } from './ui/Common';
import { BrandLogo } from './ui/BrandLogo';
import { AboutLearningCycle, AnimatedCardVisual, HeroExchangeCanvas } from './ui/AnimatedVisuals';
import { RevealBlock, ScrollProgressRibbon, SpotlightCard } from './ui/MotionPrimitives';

interface FeaturedTeacher {
  id: number;
  fullName: string;
  college: string;
  course: string;
  avatarUrl: string;
  bio: string;
  teachSkills: string[];
  learnSkills: string[];
  skillsCount: number;
}

interface OverviewResponse {
  editableStats: EditablePlatformStats;
  categories: Array<{ id: number; name: string; description: string }>;
  popularSkills: SkillListing[];
  featuredTeachers: FeaturedTeacher[];
  liveCounts: {
    students: number;
    skills: number;
    projects: number;
    exchanges: number;
  };
}

const TESTIMONIALS = [
  {
    name: 'Maya Lin',
    role: 'B.Des Visual Communication · Semester 6',
    outcome: 'Learned React fundamentals while mentoring 3 engineering peers in Figma grids.',
    accent: 'from-[#2563EB] to-[#7C3AED]',
    quote:
      'Before SkillShare Hub, I kept postponing my coding portfolio. Swapping two hours of typography feedback for React pair-programming got my site live in three weeks.',
  },
  {
    name: 'Arjun Patel',
    role: 'M.S. Data Science · Year 1',
    outcome: 'Hosted Python workshops and improved presentation delivery for thesis demos.',
    accent: 'from-[#F97316] to-[#E11D48]',
    quote:
      'Teaching beginner Python forced me to drop technical jargon, and partnering with Liam for pitch practice completely transformed my seminar delivery.',
  },
  {
    name: 'Sofia Alvarez',
    role: 'B.A. Media & Film Studies · Semester 4',
    outcome: 'Assembled a 5-student crew for a campus mini-documentary project.',
    accent: 'from-[#059669] to-[#0284C7]',
    quote:
      'Finding reliable editors, photographers, and storytellers across departments used to take months of flyers. Here we formed our team in one afternoon.',
  },
];

function getCategoryAccent(name: string, idx: number) {
  const n = name.toLowerCase();
  const Icon = n.includes('web') || n.includes('program')
    ? Code2
    : n.includes('design')
      ? Palette
      : n.includes('data') || n.includes('ai')
        ? Cpu
        : n.includes('photo')
          ? Camera
          : n.includes('video')
            ? Video
            : n.includes('speak')
              ? Mic
              : n.includes('market')
                ? Megaphone
                : n.includes('lang')
                  ? Globe
                  : n.includes('music')
                    ? Music
                    : n.includes('writ')
                      ? PenTool
                      : n.includes('mobile')
                        ? Smartphone
                        : n.includes('business')
                          ? Briefcase
                          : BookOpen;

  const palette = [
    'text-[#2563EB] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/60',
    'text-[#7C3AED] dark:text-[#A78BFA] bg-[#F5F3FF] dark:bg-[#2E1065]/60',
    'text-[#EA580C] dark:text-[#FB923C] bg-[#FFF7ED] dark:bg-[#431407]/60',
    'text-[#059669] dark:text-[#34D399] bg-[#ECFDF5] dark:bg-[#064E3B]/60',
    'text-[#DB2777] dark:text-[#F472B6] bg-[#FDF2F8] dark:bg-[#831843]/50',
  ][idx % 5];

  return { Icon, palette };
}

export function LandingPage({
  onSelectCategoryExplore,
}: {
  onSelectCategoryExplore: (category: string) => void;
}) {
  const { user, navigate, theme, toggleTheme, notify, demoLogin } = useApp();
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    apiFetch<OverviewResponse>('/api/platform/overview')
      .then(setOverview)
      .catch(() => {});
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactBusy(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          subject: contactSubject,
          message: contactMessage,
        }),
      });
      setContactSent(true);
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      notify('success', 'Message received. Thank you for reaching out to SkillShare Hub.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setContactBusy(false);
    }
  };

  const stats = overview?.editableStats || {
    stat1Label: 'Skill Categories',
    stat1Value: '15+',
    stat2Label: 'Exchange Format',
    stat2Value: '1-on-1 & Group',
    stat3Label: 'Campus Cost',
    stat3Value: '100% Free',
    stat4Label: 'Project Tracks',
    stat4Value: '7 Fields',
    supportEmail: 'hello@skillsharehub.edu',
    socialHandle: '@skillsharehub',
  };

  const handleExploreClick = (category = 'All') => {
    if (user) {
      onSelectCategoryExplore(category);
      navigate('dashboard', 'explore');
    } else {
      navigate('auth', undefined, 'register');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] overflow-x-clip">
      <ScrollProgressRibbon />

      {/* Strict 3-Zone Top Navigation Bar with Custom BrandLogo */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#090E1C]/88 backdrop-blur-md border-b border-[#DCE3F4] dark:border-[#26355C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrandLogo size="md" />
          </button>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#475569] dark:text-[#94A3B8]">
            {[
              { href: '#categories', label: 'Explore' },
              { href: '#how-it-works', label: 'How It Works' },
              { href: '#about', label: 'About' },
              { href: '#faq', label: 'FAQ' },
              { href: '#contact', label: 'Contact' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => (user ? navigate('dashboard', 'overview') : navigate('auth', undefined, 'register'))}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white text-sm font-semibold shadow-sm shadow-[#2563EB]/25 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? 'Open Dashboard' : 'Join Community'}
            </motion.button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden overflow-hidden border-t border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E]"
            >
              <div className="px-4 py-4 space-y-2">
                <div className="flex flex-col space-y-1 text-sm font-semibold">
                  {[
                    { href: '#categories', label: 'Explore' },
                    { href: '#how-it-works', label: 'How It Works' },
                    { href: '#about', label: 'About' },
                    { href: '#faq', label: 'FAQ' },
                    { href: '#contact', label: 'Contact' },
                  ].map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-2 rounded-lg hover:bg-[#EDF1FC] dark:hover:bg-[#182342]"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#DCE3F4] dark:border-[#26355C]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (user) {
                        navigate('dashboard', 'overview');
                      } else {
                        navigate('auth', undefined, 'register');
                      }
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-sm font-semibold"
                  >
                    {user ? 'Open Dashboard' : 'Join Community'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Vivid Multi-Chromatic Hero Section */}
      <section className="relative overflow-hidden atelier-grid-bg">
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 30, 0], y: [0, -16, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-[#2563EB]/20 via-[#7C3AED]/15 to-transparent blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -24, 0], y: [0, 20, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-28 -left-24 w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-[#F97316]/18 via-[#EC4899]/10 to-transparent blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -16, 0], y: [0, -16, 0] }}
          transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-10 right-10 w-[360px] h-[360px] rounded-full bg-[#10B981]/12 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm font-bold bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316] dark:from-[#60A5FA] dark:via-[#A78BFA] dark:to-[#FB923C] bg-clip-text text-transparent mb-4"
              >
                Share Your Skills. Discover New Ones. Grow Together.
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-[1.04]"
                style={{ fontSize: 'clamp(2.35rem, 4.3vw, 4.1rem)', textWrap: 'balance' }}
              >
                Your Skills Have the Power{' '}
                <span className="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316] dark:from-[#60A5FA] dark:via-[#A78BFA] dark:to-[#FB923C] bg-clip-text text-transparent">
                  to Inspire.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-xl"
              >
                Learn something new, share what you know, and connect with people who grow with you. Built for
                university students exchanging real expertise and launching collaborative projects.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleExploreClick('All')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-[#2563EB]/25"
                >
                  Explore Skills
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => (user ? navigate('dashboard', 'teach') : navigate('auth', undefined, 'register'))}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-[#0F172A] dark:text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  Start Teaching
                </motion.button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => void demoLogin()}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-3 rounded-xl bg-[#FFF7ED] dark:bg-[#431407]/50 text-[#EA580C] dark:text-[#FB923C] border border-[#FED7AA] dark:border-[#F97316]/40 hover:bg-[#FFEDD5] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try Demo Student
                  </button>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.22 }}
                className="mt-8 pt-6 border-t border-[#DCE3F4] dark:border-[#26355C] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]"
              >
                <span className="text-[#2563EB] dark:text-[#60A5FA]">Peer-to-peer skill swaps</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#7C3AED] dark:text-[#A78BFA]">Student-led workshops</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#059669] dark:text-[#34D399]">Collaborative project teams</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#2563EB] cursor-pointer"
                >
                  {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-[#7C3AED]" /> : <Sun className="w-3.5 h-3.5 text-[#FBBF24]" />}
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </button>
              </motion.div>
            </div>

            {/* Right Interactive Animated Exchange Stage */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroExchangeCanvas />
            </motion.div>
          </div>

          {/* Full-Width 4-Column Colorful Editable Platform Statistics Strip */}
          <RevealBlock delay={0.1} className="mt-10 sm:mt-12">
            <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-md shadow-[#2563EB]/5 overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] via-[#F97316] to-[#059669]" />
              <div className="p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#DCE3F4] dark:border-[#26355C]">
                  <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">
                    Platform Overview & Editable Campus Benchmarks
                  </p>
                  {overview?.liveCounts && (
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono tabular-nums">
                      Live Directory: {overview.liveCounts.students} Students · {overview.liveCounts.skills} Published
                      Skills · {overview.liveCounts.projects} Projects
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                  <div className="p-3.5 rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/40">
                    <p className="text-2xl font-extrabold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                      {stats.stat1Value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#1E3A8A] dark:text-[#DBEAFE]">{stats.stat1Label}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFF7ED] dark:bg-[#431407]/40">
                    <p className="text-2xl font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums">
                      {stats.stat2Value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#7C2D12] dark:text-[#FED7AA]">{stats.stat2Label}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F3FF] dark:bg-[#2E1065]/40">
                    <p className="text-2xl font-extrabold text-[#7C3AED] dark:text-[#A78BFA] tabular-nums">
                      {stats.stat3Value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#4C1D95] dark:text-[#DDD6FE]">{stats.stat3Label}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40">
                    <p className="text-2xl font-extrabold text-[#059669] dark:text-[#34D399] tabular-nums">
                      {stats.stat4Value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#064E3B] dark:text-[#A7F3D0]">{stats.stat4Label}</p>
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Featured Categories & Dynamic Popular Skills */}
      <section id="categories" className="py-14 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-sm font-bold text-[#7C3AED] dark:text-[#A78BFA]">Skill Marketplace</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                Discover Skills Taught by Fellow Students
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleExploreClick('All')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse all 15 categories
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </RevealBlock>

        {/* Colorful Interactive Category Filter Buttons with Icons */}
        <div className="flex flex-wrap gap-2.5 mb-8 sm:mb-10">
          {(overview?.categories || []).slice(0, 10).map((cat, idx) => {
            const { Icon, palette } = getCategoryAccent(cat.name, idx);
            return (
              <motion.button
                key={cat.id}
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                onClick={() => handleExploreClick(cat.name)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${palette}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                {cat.name}
              </motion.button>
            );
          })}
        </div>

        {/* Animated Spotlight Skill Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(overview?.popularSkills || []).map((skill, idx) => (
            <RevealBlock key={skill.id} delay={Math.min(idx * 0.06, 0.25)}>
              <SpotlightCard className="h-full rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] hover:border-[#2563EB]/60 dark:hover:border-[#60A5FA]/60 shadow-sm hover:shadow-lg hover:shadow-[#2563EB]/10 transition-all">
                <AnimatedCardVisual
                  category={skill.category}
                  title={skill.category}
                  motifHint={skill.imageUrl}
                  className="h-36 border-b border-[#DCE3F4] dark:border-[#26355C]"
                />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] flex items-center gap-2">
                    <span className="font-bold text-[#2563EB] dark:text-[#60A5FA]">{skill.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{skill.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{skill.deliveryMode}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {skill.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] line-clamp-2 flex-1">
                    {skill.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#DCE3F4] dark:border-[#26355C] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={skill.teacher?.fullName || 'Student'} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {skill.teacher?.fullName}
                        </p>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                          {skill.teacher?.college}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExploreClick(skill.category)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#EFF6FF] to-[#F5F3FF] dark:from-[#172554] dark:to-[#2E1065] text-[#2563EB] dark:text-[#93C5FD] text-xs font-bold hover:from-[#2563EB] hover:to-[#7C3AED] hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* How It Works with Chromatic Steps */}
      <section
        id="how-it-works"
        className="py-14 sm:py-16 lg:py-20 bg-white dark:bg-[#0D1428] border-y border-[#DCE3F4] dark:border-[#26355C]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[#EA580C] dark:text-[#FB923C]">How It Works</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                From Curious Beginner to Peer Mentor in Three Steps
              </h2>
            </div>
          </RevealBlock>

          {/* Animated SVG Progress Connector (Desktop) */}
          <div className="hidden md:block mt-8 mb-3 px-12" aria-hidden="true">
            <svg viewBox="0 0 900 24" className="w-full h-6 overflow-visible">
              <defs>
                <linearGradient id="stepLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="50%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <line
                x1="30"
                y1="12"
                x2="870"
                y2="12"
                stroke="currentColor"
                className="text-[#DCE3F4] dark:text-[#26355C]"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <motion.line
                x1="30"
                y1="12"
                x2="870"
                y2="12"
                stroke="url(#stepLineGrad)"
                strokeWidth="3"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              />
              <circle cx="30" cy="12" r="5.5" fill="#2563EB" />
              <circle cx="450" cy="12" r="5.5" fill="#F97316" />
              <circle cx="870" cy="12" r="5.5" fill="#059669" />
            </svg>
          </div>

          <div className="mt-8 md:mt-2 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <RevealBlock delay={0.05}>
              <SpotlightCard className="h-full rounded-2xl bg-[#EFF6FF]/65 dark:bg-[#11192E] border border-[#BFDBFE] dark:border-[#26355C] overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]" />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">
                      01. Build Your Profile
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center shadow-sm">
                      <BookOpen className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    List Skills You Teach & Want to Learn
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    Register with your college and department, select topics you feel confident teaching, and pick new
                    skills you want to explore this semester.
                  </p>
                </div>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={0.12}>
              <SpotlightCard
                spotlightColor="rgba(249, 115, 22, 0.14)"
                className="h-full rounded-2xl bg-[#FFF7ED]/70 dark:bg-[#11192E] border border-[#FED7AA] dark:border-[#26355C] overflow-hidden"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#F97316] to-[#EC4899]" />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#EA580C] dark:text-[#FB923C]">
                      02. Match & Swap
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F97316] to-[#E11D48] text-white flex items-center justify-center shadow-sm">
                      <Repeat className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Discover Real Skill Exchange Matches
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    Our exchange matcher scores mutual compatibility directly from your offered and wanted skills—send a
                    learning request or propose a two-way swap.
                  </p>
                </div>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={0.19}>
              <SpotlightCard
                spotlightColor="rgba(5, 150, 105, 0.14)"
                className="h-full rounded-2xl bg-[#ECFDF5]/70 dark:bg-[#11192E] border border-[#A7F3D0] dark:border-[#26355C] overflow-hidden"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#059669] to-[#0284C7]" />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#059669] dark:text-[#34D399]">
                      03. Build Together
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#059669] to-[#0284C7] text-white flex items-center justify-center shadow-sm">
                      <Users className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Collaborate on Real Student Projects
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    Turn new skills into portfolio-ready work by joining cross-department project teams, sharing tips in
                    the community feed, and earning verified badges.
                  </p>
                </div>
              </SpotlightCard>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* About SkillShare Hub + Animated Learning Cycle */}
      <section id="about" className="py-14 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <RevealBlock className="lg:col-span-5">
            <AboutLearningCycle />
          </RevealBlock>

          <RevealBlock delay={0.08} className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">About SkillShare Hub</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Learning Is Better When We Share.
            </h2>
            <p className="mt-4 text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              SkillShare Hub is a platform where everyone can be both a learner and a teacher. A student who knows
              graphic design can mentor a classmate in Figma, while learning programming or public speaking from
              someone else in return.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                className="p-4 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-xs"
              >
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white inline-flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Share Knowledge</h3>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                  Teach others what you know through structured peer sessions.
                </p>
              </motion.div>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                className="p-4 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-xs"
              >
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F97316] to-[#E11D48] text-white inline-flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Learn Together</h3>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                  Discover practical skills directly from fellow students.
                </p>
              </motion.div>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                className="p-4 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-xs"
              >
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#059669] to-[#0284C7] text-white inline-flex items-center justify-center">
                  <Repeat className="w-4 h-4" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Grow Together</h3>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                  Build lasting connections and real collaborative projects.
                </p>
              </motion.div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#EFF6FF] dark:bg-[#172554]/45 border border-[#BFDBFE] dark:border-[#26355C]">
                <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA]">Our Mission</p>
                <p className="mt-1 text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                  Make learning accessible by connecting students who want to share and develop skills.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFF7ED] dark:bg-[#431407]/45 border border-[#FED7AA] dark:border-[#26355C]">
                <p className="text-xs font-bold text-[#EA580C] dark:text-[#FB923C]">Our Vision</p>
                <p className="mt-1 text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                  Build a community where everyone has something to teach and something to learn.
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Featured Teachers & Student Stories */}
      <section className="py-14 sm:py-16 lg:py-20 bg-white dark:bg-[#0D1428] border-y border-[#DCE3F4] dark:border-[#26355C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-bold text-[#059669] dark:text-[#34D399]">Featured Student Mentors</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                  Peers Sharing Real Expertise Across Campuses
                </h2>
              </div>
              <button
                type="button"
                onClick={() => (user ? navigate('dashboard', 'exchange') : navigate('auth', undefined, 'register'))}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Find your skill exchange match
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </RevealBlock>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12 sm:mb-14">
            {(overview?.featuredTeachers || []).map((teacher, idx) => (
              <RevealBlock key={teacher.id} delay={Math.min(idx * 0.05, 0.2)}>
                <SpotlightCard className="h-full p-5 rounded-2xl bg-[#F5F7FF] dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C]">
                  <div className="flex items-center gap-3">
                    <Avatar name={teacher.fullName} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {teacher.fullName}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">{teacher.course}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-3 flex-1">{teacher.bio}</p>
                  <div className="mt-4 pt-3 border-t border-[#DCE3F4] dark:border-[#26355C] text-xs">
                    <p className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      Teaches: {teacher.teachSkills.slice(0, 2).join(', ') || 'Multiple skills'}
                    </p>
                    <p className="mt-0.5 text-[#EA580C] dark:text-[#FB923C]">
                      Wants to learn: {teacher.learnSkills.slice(0, 2).join(', ') || 'Open'}
                    </p>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>

          {/* Student Success Stories */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item, idx) => (
              <RevealBlock key={item.name} delay={idx * 0.06}>
                <blockquote className="h-full rounded-2xl bg-[#F5F7FF] dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden flex flex-col justify-between">
                  <div className={`h-1.5 w-full bg-gradient-to-r ${item.accent}`} />
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#EA580C] dark:text-[#FB923C]">{item.outcome}</p>
                      <p className="mt-3 text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">“{item.quote}”</p>
                    </div>
                    <footer className="mt-5 pt-4 border-t border-[#DCE3F4] dark:border-[#26355C]">
                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">{item.name}</p>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{item.role}</p>
                    </footer>
                  </div>
                </blockquote>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-14 sm:py-16 lg:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center mb-10">
          <p className="text-sm font-bold text-[#7C3AED] dark:text-[#A78BFA]">Frequently Asked Questions</p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Everything You Need to Get Started
          </h2>
        </RevealBlock>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.question}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#EDF1FC]/60 dark:hover:bg-[#182342]/60 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base">{item.question}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Support */}
      <section
        id="contact"
        className="py-14 sm:py-16 lg:py-20 bg-white dark:bg-[#0D1428] border-t border-[#DCE3F4] dark:border-[#26355C]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <RevealBlock className="lg:col-span-5">
              <p className="text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">Contact & Support</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                Questions or Campus Partnerships?
              </h2>
              <p className="mt-3 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Reach out to request a student club workshop, ask about onboarding your department, or share feedback on
                SkillShare Hub.
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="p-4 rounded-2xl bg-[#EFF6FF] dark:bg-[#11192E] border border-[#BFDBFE] dark:border-[#26355C]">
                  <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    Official Support Email (Editable Placeholder)
                  </p>
                  <p className="mt-1 font-medium text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 break-all">
                    <Mail className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                    {stats.supportEmail}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF7ED] dark:bg-[#11192E] border border-[#FED7AA] dark:border-[#26355C]">
                  <p className="text-xs font-semibold text-[#EA580C] dark:text-[#FB923C]">
                    Campus Community Handle (Editable Placeholder)
                  </p>
                  <p className="mt-1 font-medium text-[#0F172A] dark:text-[#F8FAFC]">{stats.socialHandle}</p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.08} className="lg:col-span-7">
              <form
                onSubmit={(e) => void handleContactSubmit(e)}
                className="p-6 sm:p-8 rounded-2xl bg-[#F5F7FF] dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="jordan@university.edu"
                      className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="Department workshop inquiry"
                    className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={contactBusy}
                    className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white text-sm font-semibold transition-all disabled:opacity-60 cursor-pointer shadow-sm"
                  >
                    {contactBusy ? 'Sending...' : 'Send Message'}
                  </motion.button>
                  {contactSent && (
                    <span className="text-xs font-bold text-[#059669] dark:text-[#34D399]">
                      Message saved. Thank you!
                    </span>
                  )}
                </div>
              </form>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Vibrant Sapphire-Violet-Coral Call-To-Action & Branded Footer */}
      <section className="py-16 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0C4A6E] text-white relative overflow-hidden">
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 30, 0], opacity: [0.25, 0.45, 0.25] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#2563EB]/40 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -24, 0], opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-[#F97316]/30 blur-3xl"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Teach One Skill and Learn Another?</h2>
            <p className="mt-2 text-sm text-sky-100/90 max-w-xl">
              Create your student profile in under two minutes, explore campus workshops, and meet project teammates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => (user ? navigate('dashboard', 'overview') : navigate('auth', undefined, 'register'))}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-white text-[#0F172A] font-bold text-sm hover:bg-sky-50 transition-colors cursor-pointer shadow-lg"
            >
              {user ? 'Go to Dashboard' : 'Join the Community'}
            </motion.button>
            {!user && (
              <button
                type="button"
                onClick={() => navigate('auth', undefined, 'login')}
                className="min-h-[44px] px-5 py-3 rounded-xl border border-white/35 text-white font-semibold text-sm hover:bg-white/10 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[#F5F7FF] dark:bg-[#090E1C] border-t border-[#DCE3F4] dark:border-[#26355C] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-[#475569] dark:text-[#94A3B8]">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-2 text-xs">Share Your Skills. Discover New Ones. Grow Together.</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold">
            <a href="#categories" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA]">
              Explore Skills
            </a>
            <a href="#about" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA]">
              About
            </a>
            <a href="#faq" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA]">
              FAQ
            </a>
            <a href="#contact" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA]">
              Contact
            </a>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Console
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-[#60A5FA] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
