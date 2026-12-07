import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlusCircle,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { DashboardTab, useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { ProjectItem, SkillListing, UserProfile } from '../shared/types';
import { BrandLogo } from './ui/BrandLogo';
import { Avatar } from './ui/Common';
import { OverviewTab } from './dashboard/OverviewTab';
import { ExploreSkillsTab } from './dashboard/ExploreSkillsTab';
import { MySkillsTab, TeachSkillTab } from './dashboard/MySkillsAndTeachTab';
import { SkillExchangeTab } from './dashboard/SkillExchangeTab';
import { PartnersTab } from './dashboard/PartnersTab';
import { CommunityTab } from './dashboard/CommunityTab';
import { ProjectsTab } from './dashboard/ProjectsTab';
import { ProfileTab, SettingsTab } from './dashboard/ProfileAndSettingsTab';

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore Skills', icon: Compass },
  { id: 'my-skills', label: 'My Skills', icon: BookOpen },
  { id: 'teach', label: 'Teach a Skill', icon: PlusCircle },
  { id: 'exchange', label: 'Skill Exchange', icon: ArrowLeftRight },
  { id: 'partners', label: 'Learning Partners', icon: Users },
  { id: 'community', label: 'Community', icon: MessageSquare },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout({ initialExploreCategory }: { initialExploreCategory?: string }) {
  const {
    user,
    dashboardTab,
    setDashboardTab,
    navigate,
    logout,
    theme,
    toggleTheme,
    unreadNotifications,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillListing | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    skills: SkillListing[];
    students: UserProfile[];
    projects: ProjectItem[];
  } | null>(null);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiFetch<{
          skills: SkillListing[];
          students: UserProfile[];
          projects: ProjectItem[];
        }>(`/api/search?q=${encodeURIComponent(q)}`);
        setSearchResults(res);
      } catch {
        setSearchResults(null);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  if (!user) return null;

  const handleNavClick = (id: DashboardTab) => {
    if (id !== 'teach') {
      setEditingSkill(null);
    }
    setDashboardTab(id);
    setMobileOpen(false);
  };

  const renderTab = () => {
    switch (dashboardTab) {
      case 'overview':
        return <OverviewTab />;
      case 'explore':
        return <ExploreSkillsTab initialCategory={initialExploreCategory} />;
      case 'my-skills':
        return (
          <MySkillsTab
            onEditSkill={(skill) => {
              setEditingSkill(skill);
              setDashboardTab('teach');
            }}
          />
        );
      case 'teach':
        return (
          <TeachSkillTab
            editingSkill={editingSkill}
            onDoneEditing={() => setEditingSkill(null)}
          />
        );
      case 'exchange':
        return <SkillExchangeTab />;
      case 'partners':
        return <PartnersTab />;
      case 'community':
        return <CommunityTab />;
      case 'projects':
        return <ProjectsTab />;
      case 'profile':
        return <ProfileTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  const SidebarBody = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#DCE3F4] dark:border-[#26355C] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-left cursor-pointer"
        >
          <BrandLogo size="sm" subtitle="Student Studio" />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-[#EDF1FC] dark:hover:bg-[#182342] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = dashboardTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'text-white'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EDF1FC] dark:hover:bg-[#182342] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="dashboard-sidebar-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] shadow-md shadow-[#2563EB]/20"
                />
              )}
              <Icon className="w-4 h-4 relative z-10 shrink-0" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('admin');
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#EA580C] dark:text-[#FB923C] hover:bg-[#FFF7ED] dark:hover:bg-[#431407]/50 transition-colors cursor-pointer mt-2"
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Admin Console</span>
          </button>
        )}
      </nav>

      <div className="p-4 border-t border-[#DCE3F4] dark:border-[#26355C] space-y-3">
        <button
          type="button"
          onClick={() => handleNavClick('profile')}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#EDF1FC]/80 dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-left hover:border-[#2563EB]/60 transition-colors cursor-pointer"
        >
          <Avatar name={user.fullName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">{user.fullName}</p>
            <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">{user.college}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-900 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] flex atelier-grid-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white/95 dark:bg-[#11192E]/95 backdrop-blur-md border-r border-[#DCE3F4] dark:border-[#26355C] sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              className="fixed inset-0 bg-[#090E1C]/65 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#11192E] border-r border-[#DCE3F4] dark:border-[#26355C] h-full shadow-2xl"
            >
              <SidebarBody />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-[#F5F7FF]/90 dark:bg-[#090E1C]/90 backdrop-blur-md border-b border-[#DCE3F4] dark:border-[#26355C]">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Global Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search skills, peers, or projects..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB] dark:focus:border-[#60A5FA]"
                />

                {searchResults && (
                  <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] shadow-2xl p-3 z-40 max-h-80 overflow-y-auto space-y-3">
                    {searchResults.skills.length === 0 &&
                    searchResults.students.length === 0 &&
                    searchResults.projects.length === 0 ? (
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] py-2 text-center">
                        No matches found for &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      <>
                        {searchResults.skills.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-[#2563EB] dark:text-[#60A5FA] px-2 mb-1">
                              Skills
                            </p>
                            {searchResults.skills.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setSearchResults(null);
                                  setDashboardTab('explore');
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#EDF1FC] dark:hover:bg-[#182342] text-xs cursor-pointer"
                              >
                                <span className="font-semibold block truncate">{s.title}</span>
                                <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  {s.category} · {s.level}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                        {searchResults.students.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-[#EA580C] dark:text-[#FB923C] px-2 mb-1">
                              Students
                            </p>
                            {searchResults.students.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setSearchResults(null);
                                  setDashboardTab('partners');
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#EDF1FC] dark:hover:bg-[#182342] text-xs cursor-pointer"
                              >
                                <span className="font-semibold block truncate">{st.fullName}</span>
                                <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  {st.course} · {st.college}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                        {searchResults.projects.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-[#059669] dark:text-[#34D399] px-2 mb-1">
                              Projects
                            </p>
                            {searchResults.projects.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setSearchResults(null);
                                  setDashboardTab('projects');
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#EDF1FC] dark:hover:bg-[#182342] text-xs cursor-pointer"
                              >
                                <span className="font-semibold block truncate">{p.title}</span>
                                <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  {p.category} · {p.status}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setDashboardTab('overview')}
                aria-label="Notifications"
                className="relative min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-white dark:bg-[#11192E] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EC4899] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums shadow-xs">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('teach')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Offer Skill
              </button>
            </div>
          </div>
        </header>

        {/* Active Tab Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={dashboardTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
