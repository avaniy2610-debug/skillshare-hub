import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Flag,
  FolderKanban,
  Moon,
  Save,
  Shield,
  Sun,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { EditablePlatformStats, ProjectItem, SkillListing, UserProfile } from '../shared/types';
import { BrandLogo } from './ui/BrandLogo';
import { Avatar } from './ui/Common';
import { SpotlightCard } from './ui/MotionPrimitives';

interface ReportItem {
  id: number;
  reporterName: string;
  targetType: string;
  targetId: number;
  reason: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export function AdminDashboard() {
  const { user, navigate, theme, toggleTheme, notify, confirmDialog } = useApp();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [skills, setSkills] = useState<SkillListing[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [statsForm, setStatsForm] = useState<EditablePlatformStats>({
    stat1Label: 'Skills Shared',
    stat1Value: '12+',
    stat2Label: 'Skill Categories',
    stat2Value: '15+',
    stat3Label: 'Active Projects',
    stat3Value: '5+',
    stat4Label: 'Peer Exchanges',
    stat4Value: '100%',
    supportEmail: 'hello@skillsharehub.edu',
    socialHandle: '@skillsharehub',
  });
  const [savingStats, setSavingStats] = useState(false);

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, statsRes] = await Promise.all([
        apiFetch<{
          users: UserProfile[];
          skills: SkillListing[];
          projects: ProjectItem[];
          reports: ReportItem[];
        }>('/api/admin/overview'),
        apiFetch<{ editableStats: EditablePlatformStats }>('/api/platform/overview'),
      ]);
      setUsers(overviewRes.users);
      setSkills(overviewRes.skills);
      setProjects(overviewRes.projects);
      setReports(overviewRes.reports);
      setStatsForm(statsRes.editableStats);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Admin authorization required.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadAdmin();
    } else {
      setLoading(false);
    }
  }, [loadAdmin, user?.role]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center p-6 atelier-grid-bg">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] dark:bg-[#431407] text-[#EA580C] dark:text-[#FB923C] flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-display font-bold">Administrator Access Required</h1>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Sign in with an administrator account to access platform moderation and editable statistics.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold hover:bg-[#EDF1FC] dark:hover:bg-[#182342] cursor-pointer"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => navigate('auth', undefined, 'login')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
              >
                Admin Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const saveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStats(true);
    try {
      await apiFetch('/api/admin/stats', {
        method: 'PUT',
        body: JSON.stringify(statsForm),
      });
      notify('success', 'Homepage platform statistics updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save statistics.');
    } finally {
      setSavingStats(false);
    }
  };

  const resolveReport = async (reportId: number, status: 'Resolved' | 'Dismissed') => {
    try {
      await apiFetch(`/api/admin/reports/${reportId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      notify('success', `Report marked ${status}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update report.');
    }
  };

  const deleteSkill = (sk: SkillListing) => {
    confirmDialog({
      title: 'Remove Skill Listing',
      message: `Remove "${sk.title}" as an administrator?`,
      confirmLabel: 'Remove',
      destructive: true,
      onConfirm: async () => {
        await apiFetch(`/api/skills/${sk.id}`, { method: 'DELETE' });
        setSkills((prev) => prev.filter((s) => s.id !== sk.id));
        notify('success', 'Skill listing removed.');
      },
    });
  };

  const adminKpis = [
    {
      label: 'Registered Users',
      value: users.length,
      icon: Users,
      stripe: 'from-[#2563EB] to-[#7C3AED]',
      iconBox: 'bg-[#EFF6FF] dark:bg-[#172554] text-[#2563EB] dark:text-[#60A5FA]',
    },
    {
      label: 'Skill Listings',
      value: skills.length,
      icon: BookOpen,
      stripe: 'from-[#7C3AED] to-[#EC4899]',
      iconBox: 'bg-[#F5F3FF] dark:bg-[#2E1065] text-[#7C3AED] dark:text-[#C084FC]',
    },
    {
      label: 'Projects',
      value: projects.length,
      icon: FolderKanban,
      stripe: 'from-[#059669] to-[#14B8A6]',
      iconBox: 'bg-[#ECFDF5] dark:bg-[#064E3B] text-[#059669] dark:text-[#34D399]',
    },
    {
      label: 'Open Reports',
      value: reports.filter((r) => r.status === 'Open').length,
      icon: Flag,
      stripe: 'from-[#F97316] to-[#EC4899]',
      iconBox: 'bg-[#FFF7ED] dark:bg-[#431407] text-[#EA580C] dark:text-[#FB923C]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] atelier-grid-bg">
      <header className="sticky top-0 z-30 bg-[#F5F7FF]/90 dark:bg-[#090E1C]/90 backdrop-blur-md border-b border-[#DCE3F4] dark:border-[#26355C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="cursor-pointer"
            >
              <BrandLogo size="sm" subtitle="Admin Console" />
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard', 'overview')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold hover:border-[#2563EB] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Student Dashboard
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB] cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {adminKpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <SpotlightCard
                key={kpi.label}
                delay={idx * 0.04}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${kpi.stripe}`} />
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
                    <span className="font-medium">{kpi.label}</span>
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.iconBox}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="mt-2 text-2xl sm:text-3xl font-mono font-bold tabular-nums">{kpi.value}</p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Editable Homepage Stats */}
        <form
          onSubmit={saveStats}
          className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-display font-bold">Editable Homepage Platform Statistics</h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Configure the public metrics and contact footer displayed on the landing page.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingStats}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {savingStats ? 'Saving...' : 'Save Metrics'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {(
              [
                ['stat1Label', 'stat1Value'],
                ['stat2Label', 'stat2Value'],
                ['stat3Label', 'stat3Value'],
                ['stat4Label', 'stat4Value'],
              ] as Array<[keyof EditablePlatformStats, keyof EditablePlatformStats]>
            ).map(([lblKey, valKey], idx) => (
              <div
                key={lblKey}
                className="p-3 rounded-xl bg-[#EDF1FC]/60 dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] space-y-2"
              >
                <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">Metric #{idx + 1}</span>
                <input
                  type="text"
                  value={statsForm[valKey]}
                  onChange={(e) => setStatsForm((prev) => ({ ...prev, [valKey]: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] font-bold"
                />
                <input
                  type="text"
                  value={statsForm[lblKey]}
                  onChange={(e) => setStatsForm((prev) => ({ ...prev, [lblKey]: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C]"
                />
              </div>
            ))}
          </div>
        </form>

        {/* Moderation Reports + Listings */}
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
            <h2 className="text-base font-display font-bold">Moderation Queue</h2>
            {loading ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Loading reports...</p>
            ) : reports.length === 0 ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No community reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#EDF1FC]/50 dark:bg-[#090E1C] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {rep.targetType} #{rep.targetId}
                      </span>
                      <span className="font-mono font-semibold text-[#EA580C] dark:text-[#FB923C]">{rep.status}</span>
                    </div>
                    <p className="text-[#475569] dark:text-[#94A3B8]">Reported by {rep.reporterName}</p>
                    <p>{rep.reason}</p>
                    {rep.status === 'Open' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void resolveReport(rep.id, 'Resolved')}
                          className="px-3 py-1 rounded-lg bg-[#059669] text-white font-semibold cursor-pointer"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => void resolveReport(rep.id, 'Dismissed')}
                          className="px-3 py-1 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] font-semibold cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
            <h2 className="text-base font-display font-bold">Recent Skill Listings</h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {skills.map((sk) => (
                <div
                  key={sk.id}
                  className="p-3 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#EDF1FC]/50 dark:bg-[#090E1C] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate">{sk.title}</p>
                    <p className="text-[#475569] dark:text-[#94A3B8] truncate">
                      {sk.teacher?.fullName} · {sk.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSkill(sk)}
                    aria-label={`Remove ${sk.title}`}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Registered Users Table */}
        <section className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-display font-bold">Student & Mentor Directory</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8]">
                  <th className="py-2.5 pr-4">Student</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">College</th>
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5">Teaches</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-b-0 border-[#DCE3F4]/60 dark:border-[#26355C]/60">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.fullName} size="sm" />
                        <div>
                          <p className="font-bold">{u.fullName}</p>
                          <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono">{u.role}</td>
                    <td className="py-3 pr-4">{u.college}</td>
                    <td className="py-3 pr-4">{u.course}</td>
                    <td className="py-3 text-[#475569] dark:text-[#94A3B8]">{u.teachSkills.slice(0, 3).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
