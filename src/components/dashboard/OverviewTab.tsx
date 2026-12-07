import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Compass,
  FolderKanban,
  PlusCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { BADGE_CATALOG } from '../../shared/constants';
import type {
  AchievementItem,
  ConnectionItem,
  LearningRequestItem,
  NotificationItem,
  ProjectItem,
  SkillListing,
} from '../../shared/types';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function OverviewTab() {
  const { user, setDashboardTab, notify, refreshUnreadCount } = useApp();
  const [loading, setLoading] = useState(true);
  const [mySkills, setMySkills] = useState<SkillListing[]>([]);
  const [sentRequests, setSentRequests] = useState<LearningRequestItem[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<LearningRequestItem[]>([]);
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [recommended, setRecommended] = useState<SkillListing[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<AchievementItem[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [skillsRes, reqRes, connRes, projRes, notifRes, allSkillsRes, achRes] = await Promise.all([
        apiFetch<{ skills: SkillListing[] }>('/api/skills/mine'),
        apiFetch<{ sent: LearningRequestItem[]; received: LearningRequestItem[] }>('/api/learning-requests'),
        apiFetch<{ connections: ConnectionItem[] }>('/api/connections'),
        apiFetch<{ projects: ProjectItem[] }>('/api/projects'),
        apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications'),
        apiFetch<{ skills: SkillListing[] }>('/api/skills?limit=18'),
        apiFetch<{ earned: AchievementItem[] }>('/api/achievements'),
      ]);

      setMySkills(skillsRes.skills);
      setSentRequests(reqRes.sent);
      setReceivedRequests(reqRes.received);
      setConnections(connRes.connections);
      setProjects(projRes.projects);
      setNotifications(notifRes.notifications);
      setEarnedBadges(achRes.earned);

      const learnTerms = (user?.learnSkills || []).map((s) => s.toLowerCase());
      const filtered = allSkillsRes.skills.filter((s) => s.userId !== user?.id);
      const matched = filtered.filter((s) =>
        learnTerms.some((term) => s.title.toLowerCase().includes(term) || s.category.toLowerCase().includes(term))
      );
      setRecommended((matched.length > 0 ? matched : filtered).slice(0, 3));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, [notify, user?.id, user?.learnSkills]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const markAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'PATCH', body: JSON.stringify({}) });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      await refreshUnreadCount();
    } catch {
      // ignore
    }
  };

  const updateProgress = async (reqId: number, progressPercent: number) => {
    try {
      await apiFetch(`/api/learning-requests/${reqId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ progressPercent }),
      });
      setSentRequests((prev) =>
        prev.map((r) =>
          r.id === reqId ? { ...r, progressPercent, status: progressPercent >= 100 ? 'Completed' : r.status } : r
        )
      );
      notify('success', progressPercent >= 100 ? 'Learning goal marked completed.' : 'Progress updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update progress.');
    }
  };

  if (!user) return null;

  const activeConnectionsCount = connections.filter((c) => c.status === 'Accepted').length;
  const projectInvites = projects.filter((p) =>
    p.members.some((m) => m.userId === user.id && (m.status === 'Invited' || m.status === 'Pending'))
  );
  const earnedKeys = new Set(earnedBadges.map((b) => b.badgeKey));

  const averageLearningProgress =
    sentRequests.length === 0
      ? 0
      : Math.round(sentRequests.reduce((acc, item) => acc + item.progressPercent, 0) / sentRequests.length);

  const summaryKpis = [
    {
      label: 'Teaching Listings',
      value: mySkills.length,
      sub: `${receivedRequests.length} incoming requests`,
      icon: BookOpen,
      stripe: 'from-[#2563EB] to-[#7C3AED]',
      iconBox: 'bg-[#EFF6FF] dark:bg-[#172554] text-[#2563EB] dark:text-[#60A5FA]',
      delay: 0.04,
    },
    {
      label: 'Learning Progress',
      value: `${averageLearningProgress}%`,
      sub: `${sentRequests.length} active sessions`,
      icon: Sparkles,
      stripe: 'from-[#F97316] to-[#EC4899]',
      iconBox: 'bg-[#FFF7ED] dark:bg-[#431407] text-[#EA580C] dark:text-[#FB923C]',
      delay: 0.08,
    },
    {
      label: 'Active Partners',
      value: activeConnectionsCount,
      sub: 'Connected classmates',
      icon: Users,
      stripe: 'from-[#059669] to-[#14B8A6]',
      iconBox: 'bg-[#ECFDF5] dark:bg-[#064E3B] text-[#059669] dark:text-[#34D399]',
      delay: 0.12,
    },
    {
      label: 'Project Invites',
      value: projectInvites.length,
      sub: `${projects.length} campus projects`,
      icon: FolderKanban,
      stripe: 'from-[#7C3AED] to-[#EC4899]',
      iconBox: 'bg-[#F5F3FF] dark:bg-[#2E1065] text-[#7C3AED] dark:text-[#C084FC]',
      delay: 0.16,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Studio Welcome Banner */}
      <SpotlightCard className="rounded-3xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
        <div className="p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {user.college} · {user.course} ({user.semester})
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-display font-bold tracking-tight">
                Welcome back,{' '}
                <span className="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316] bg-clip-text text-transparent">
                  {user.fullName.split(' ')[0]}
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
                Review your active peer exchanges, learning milestones, and skills ready to share this week.
              </p>
            </div>

            {/* Profile Completion Ring */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#EDF1FC]/80 dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] shrink-0">
              <div className="min-w-[140px]">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Profile Completion</span>
                  <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                    {user.profileCompletion}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#DCE3F4] dark:bg-[#26355C] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${user.profileCompletion}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]"
                  />
                </div>
              </div>
              {user.profileCompletion < 100 && (
                <button
                  type="button"
                  onClick={() => setDashboardTab('profile')}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Complete
                </button>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 pt-5 border-t border-[#DCE3F4] dark:border-[#26355C] flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setDashboardTab('explore')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              Explore Skills
            </button>
            <button
              type="button"
              onClick={() => setDashboardTab('teach')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] hover:border-[#2563EB] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              Teach a Skill
            </button>
            <button
              type="button"
              onClick={() => setDashboardTab('exchange')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] hover:border-[#F97316] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
              Match Skill Exchange
            </button>
            <button
              type="button"
              onClick={() => setDashboardTab('projects')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] hover:border-[#059669] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FolderKanban className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
              Launch Project
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <SpotlightCard
              key={kpi.label}
              delay={kpi.delay}
              className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
            >
              <div className={`h-1 w-full bg-gradient-to-r ${kpi.stripe}`} />
              <div className="p-5">
                <div className="flex items-center justify-between text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                  <span>{kpi.label}</span>
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.iconBox}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-mono font-bold tabular-nums">{kpi.value}</p>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">{kpi.sub}</p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Skills Snapshot: Teach vs Learn */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-display font-bold">Skills I Can Teach</h2>
            <button
              type="button"
              onClick={() => setDashboardTab('profile')}
              className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.teachSkills.length === 0 ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No teaching topics listed yet.</p>
            ) : (
              user.teachSkills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#EFF6FF] to-[#F5F3FF] dark:from-[#172554] dark:to-[#2E1065]/70 border border-[#DBEAFE] dark:border-[#1E3A8A] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-semibold"
                >
                  {sk}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-display font-bold">Skills I Want to Learn</h2>
            <button
              type="button"
              onClick={() => setDashboardTab('profile')}
              className="text-xs font-semibold text-[#EA580C] dark:text-[#FB923C] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.learnSkills.length === 0 ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No learning goals added yet.</p>
            ) : (
              user.learnSkills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#FFF7ED] to-[#FDF2F8] dark:from-[#431407] dark:to-[#500724]/70 border border-[#FFEDD5] dark:border-[#7C2D12] text-[#C2410C] dark:text-[#FDBA74] text-xs font-semibold"
                >
                  {sk}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Learning Progress + Notifications */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-display font-bold">Learning Activities & Progress</h2>
            <button
              type="button"
              onClick={() => setDashboardTab('my-skills')}
              className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1].map((n) => (
                <div key={n} className="h-20 rounded-xl bg-[#EDF1FC] dark:bg-[#182342] animate-pulse" />
              ))}
            </div>
          ) : sentRequests.length === 0 ? (
            <div className="rounded-xl bg-[#EDF1FC]/70 dark:bg-[#090E1C] p-6 text-center">
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                You haven&apos;t requested a skill session yet.
              </p>
              <button
                type="button"
                onClick={() => setDashboardTab('explore')}
                className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
              >
                Browse Peer Workshops
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sentRequests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{req.skillTitle}</p>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                        Mentor: {req.teacherName || 'Peer Mentor'} · {req.status}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                      {req.progressPercent}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 rounded-full bg-[#DCE3F4] dark:bg-[#26355C] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] transition-all duration-300"
                      style={{ width: `${req.progressPercent}%` }}
                    />
                  </div>
                  {req.status === 'Accepted' && req.progressPercent < 100 && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void updateProgress(req.id, Math.min(100, req.progressPercent + 25))}
                        className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#93C5FD] text-[11px] font-semibold cursor-pointer"
                      >
                        +25% Milestone
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateProgress(req.id, 100)}
                        className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B] text-[#065F46] dark:text-[#6EE7B7] text-[11px] font-semibold cursor-pointer"
                      >
                        Mark Complete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
              <h2 className="text-base font-display font-bold">Notifications</h2>
            </div>
            {notifications.some((n) => !n.isRead) && (
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] py-4">
              No notifications yet. Activity from learning requests, swaps, and projects appears here.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {notifications.slice(0, 6).map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border text-xs ${
                    n.isRead
                      ? 'border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF]/60 dark:bg-[#090E1C]/60 text-[#475569] dark:text-[#94A3B8]'
                      : 'border-[#2563EB]/35 bg-[#EFF6FF]/75 dark:bg-[#172554]/70 text-[#0F172A] dark:text-[#F8FAFC]'
                  }`}
                >
                  <p className="font-bold">{n.title}</p>
                  <p className="mt-0.5 leading-relaxed">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Skills + Achievement Badges */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-display font-bold">Recommended Peer Workshops</h2>
            <button
              type="button"
              onClick={() => setDashboardTab('explore')}
              className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Explore all
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {recommended.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] p-4 flex flex-col justify-between hover:border-[#2563EB]/50 transition-colors"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">{skill.category}</p>
                  <h3 className="mt-1 text-sm font-bold leading-snug">{skill.title}</h3>
                  <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                    {skill.teacher?.fullName || 'Student Mentor'} · {skill.level}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDashboardTab('explore')}
                  className="mt-3 text-left text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline cursor-pointer"
                >
                  View details &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
            <h2 className="text-base font-display font-bold">Student Badges</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = earnedKeys.has(badge.key);
              return (
                <div
                  key={badge.key}
                  className={`p-3 rounded-xl border text-xs ${
                    unlocked
                      ? 'border-[#059669]/40 bg-[#ECFDF5]/80 dark:bg-[#064E3B]/70 text-[#0F172A] dark:text-[#F8FAFC]'
                      : 'border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] opacity-60'
                  }`}
                >
                  <p className="font-bold leading-tight">{badge.name}</p>
                  <p className="mt-1 text-[11px] text-[#475569] dark:text-[#94A3B8] leading-snug">
                    {unlocked ? 'Unlocked' : 'In progress'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
