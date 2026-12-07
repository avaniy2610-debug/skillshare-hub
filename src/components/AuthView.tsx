import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Plus } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useApp } from '../context/AppContext';
import { ONBOARDING_SKILLS } from '../shared/constants';
import type { UserProfile } from '../shared/types';
import { AuthNetworkGraphic } from './ui/AnimatedVisuals';
import { BrandLogo } from './ui/BrandLogo';

export function AuthView() {
  const { authMode, setAuthMode, navigate, setAuthenticatedUser, notify, demoLogin } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [semester, setSemester] = useState('');
  const [bio, setBio] = useState('');
  const [teachSkills, setTeachSkills] = useState<string[]>([]);
  const [learnSkills, setLearnSkills] = useState<string[]>([]);
  const [customTeach, setCustomTeach] = useState('');
  const [customLearn, setCustomLearn] = useState('');

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++;
    if (!password) return { label: '', color: 'bg-[#DCE3F4]', width: 'w-0' };
    if (score <= 1) return { label: 'Weak — add 8+ chars with letters & numbers', color: 'bg-red-500', width: 'w-1/3' };
    if (score === 2) return { label: 'Good', color: 'bg-[#F97316]', width: 'w-2/3' };
    return { label: 'Strong', color: 'bg-[#059669]', width: 'w-full' };
  }, [password]);

  const toggleSkill = (list: string[], setList: (next: string[]) => void, skill: string) => {
    if (list.includes(skill)) {
      setList(list.filter((s) => s !== skill));
    } else {
      setList([...list, skill]);
    }
  };

  const addCustomSkill = (
    input: string,
    setInput: (v: string) => void,
    list: string[],
    setList: (next: string[]) => void
  ) => {
    const clean = input.trim();
    if (!clean) return;
    if (!list.includes(clean)) {
      setList([...list, clean]);
    }
    setInput('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const data = await apiFetch<{ user: UserProfile; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setAuthenticatedUser(data.user, data.token);
      notify('success', `Welcome back, ${data.user.fullName}!`);
      navigate(data.user.role === 'admin' ? 'admin' : 'dashboard', 'overview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!college.trim() || !course.trim() || !semester.trim()) {
      setError('Please fill in your College, Course/Department, and Current Semester/Year.');
      return;
    }

    setBusy(true);
    try {
      const data = await apiFetch<{ user: UserProfile; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          college,
          course,
          semester,
          avatarUrl: '',
          bio,
          teachSkills,
          learnSkills,
        }),
      });
      setAuthenticatedUser(data.user, data.token);
      notify('success', 'Registration successful! Welcome to SkillShare Hub.');
      navigate('dashboard', 'overview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] py-6 sm:py-8 px-4 sm:px-6 lg:px-8 atelier-grid-bg">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2 min-h-[40px] text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <BrandLogo size="sm" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xl shadow-[#2563EB]/10 grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Sapphire-Violet Gradient Column */}
          <div className="lg:col-span-4 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0C4A6E] text-white p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.15, 1], opacity: [0.28, 0.45, 0.28] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-20 -right-20 w-60 h-60 rounded-full bg-[#2563EB]/40 blur-3xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.35, 0.2] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#F97316]/30 blur-3xl"
            />
            <div className="space-y-6 relative z-10">
              <BrandLogo size="md" inverted />
              <div>
                <p className="text-xs font-bold text-sky-300">Student Learning Network</p>
                <h1 className="mt-2 text-2xl font-extrabold leading-snug">
                  {authMode === 'login'
                    ? 'Welcome back to your campus skill workspace.'
                    : 'Create your student profile and start swapping skills.'}
                </h1>
                <p className="mt-3 text-sm text-sky-100/85 leading-relaxed">
                  Teach what you already practice, discover new creative or technical skills, and join student project
                  teams.
                </p>
              </div>

              <AuthNetworkGraphic />
            </div>

            <div className="mt-8 pt-5 border-t border-white/15 space-y-3 relative z-10">
              <p className="text-xs text-sky-100/80">Want to explore the seeded campus immediately?</p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => void demoLogin()}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white text-[#0F172A] text-sm font-bold hover:bg-sky-50 transition-colors cursor-pointer shadow-md"
              >
                Explore as Demo Student
              </motion.button>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-8 p-6 sm:p-8">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EDF1FC] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] w-fit mb-6">
              {(['login', 'register'] as const).map((mode) => {
                const active = authMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setError('');
                    }}
                    className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
                      />
                    )}
                    <span className="relative z-10">{mode === 'login' ? 'Sign In' : 'Create Student Account'}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="mb-5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {authMode === 'login' ? (
                <motion.form
                  key="auth-login"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={(e) => void handleLogin(e)}
                  className="space-y-4 max-w-md"
                >
                  <div>
                    <label className="block text-sm font-medium mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd((v) => !v)}
                        aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
                      >
                        {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
                  >
                    {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                    {busy ? 'Signing In...' : 'Sign In'}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="auth-register"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={(e) => void handleRegister(e)}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Priya Sharma"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="priya@college.edu"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Password *</label>
                      <div className="relative">
                        <input
                          type={showPwd ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 8 chars, letters + numbers"
                          className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((v) => !v)}
                          aria-label={showPwd ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] cursor-pointer"
                        >
                          {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {password && (
                        <div className="mt-1.5">
                          <div className="h-1.5 w-full rounded-full bg-[#EDF1FC] dark:bg-[#26355C] overflow-hidden">
                            <div className={`h-full transition-all ${passwordStrength.color} ${passwordStrength.width}`} />
                          </div>
                          <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">{passwordStrength.label}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Confirm Password *</label>
                      <div className="relative">
                        <input
                          type={showConfirmPwd ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPwd((v) => !v)}
                          aria-label={showConfirmPwd ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] cursor-pointer"
                        >
                          {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">College / Institution *</label>
                      <input
                        type="text"
                        required
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="Northbridge Institute"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Course / Department *</label>
                      <input
                        type="text"
                        required
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        placeholder="B.Tech Computer Science"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Semester / Year *</label>
                      <input
                        type="text"
                        required
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        placeholder="Semester 4 / Year 2"
                        className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Short Bio (optional)</label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your learning goals and interests..."
                      className="w-full rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                    />
                  </div>

                  <div className="pt-2 border-t border-[#DCE3F4] dark:border-[#26355C]">
                    <label className="block text-sm font-semibold mb-2">
                      Skills I Can Teach (select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ONBOARDING_SKILLS.map((skill) => {
                        const active = teachSkills.includes(skill);
                        return (
                          <button
                            key={`teach-${skill}`}
                            type="button"
                            onClick={() => toggleSkill(teachSkills, setTeachSkills, skill)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] border-[#2563EB] text-white shadow-xs'
                                : 'bg-[#EDF1FC] dark:bg-[#090E1C] border-[#DCE3F4] dark:border-[#26355C] text-[#0F172A] dark:text-[#94A3B8] hover:border-[#2563EB]/50'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex items-center gap-2 max-w-sm">
                      <input
                        type="text"
                        value={customTeach}
                        onChange={(e) => setCustomTeach(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomSkill(customTeach, setCustomTeach, teachSkills, setTeachSkills);
                          }
                        }}
                        placeholder="Add other skill you teach..."
                        className="flex-1 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => addCustomSkill(customTeach, setCustomTeach, teachSkills, setTeachSkills)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#2563EB] dark:text-[#93C5FD] text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#DCE3F4] dark:border-[#26355C]">
                    <label className="block text-sm font-semibold mb-2">
                      Skills I Want to Learn (select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ONBOARDING_SKILLS.map((skill) => {
                        const active = learnSkills.includes(skill);
                        return (
                          <button
                            key={`learn-${skill}`}
                            type="button"
                            onClick={() => toggleSkill(learnSkills, setLearnSkills, skill)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-[#F97316] to-[#E11D48] border-[#F97316] text-white shadow-xs'
                                : 'bg-[#FFF7ED] dark:bg-[#090E1C] border-[#FED7AA] dark:border-[#26355C] text-[#0F172A] dark:text-[#94A3B8] hover:border-[#F97316]/50'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex items-center gap-2 max-w-sm">
                      <input
                        type="text"
                        value={customLearn}
                        onChange={(e) => setCustomLearn(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomSkill(customLearn, setCustomLearn, learnSkills, setLearnSkills);
                          }
                        }}
                        placeholder="Add other skill you want to learn..."
                        className="flex-1 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => addCustomSkill(customLearn, setCustomLearn, learnSkills, setLearnSkills)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFF7ED] dark:bg-[#431407] text-[#EA580C] dark:text-[#FDBA74] text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
                  >
                    {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                    {busy ? 'Creating Account...' : 'Create Student Account'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
