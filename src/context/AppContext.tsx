import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { apiFetch, setInMemoryToken } from '../lib/api';
import type { UserProfile } from '../shared/types';

export type AppView = 'home' | 'auth' | 'dashboard' | 'admin';
export type DashboardTab =
  | 'overview'
  | 'explore'
  | 'my-skills'
  | 'teach'
  | 'exchange'
  | 'partners'
  | 'community'
  | 'projects'
  | 'profile'
  | 'settings';

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

interface AppContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  view: AppView;
  dashboardTab: DashboardTab;
  authMode: 'login' | 'register';
  theme: 'light' | 'dark';
  navigate: (view: AppView, tab?: DashboardTab, mode?: 'login' | 'register') => void;
  setDashboardTab: (tab: DashboardTab) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  toggleTheme: () => void;
  setAuthenticatedUser: (user: UserProfile | null, token?: string | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  demoLogin: () => Promise<void>;
  notify: (type: ToastMessage['type'], text: string) => void;
  confirmDialog: (opts: ConfirmOptions) => void;
  unreadNotifications: number;
  refreshUnreadCount: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState<AppView>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('skillshare_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('skillshare_theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const data = await apiFetch<{ unreadCount: number }>('/api/notifications');
      setUnreadNotifications(data.unreadCount);
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile | null }>('/api/auth/me');
      setUser(data.user);
      if (data.user) {
        void refreshUnreadCount();
      } else {
        setUnreadNotifications(0);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setAuthenticatedUser = useCallback(
    (nextUser: UserProfile | null, token?: string | null) => {
      if (token !== undefined) {
        setInMemoryToken(token);
      }
      setUser(nextUser);
      if (nextUser) {
        void refreshUnreadCount();
      } else {
        setUnreadNotifications(0);
      }
    },
    [refreshUnreadCount]
  );

  const navigate = useCallback(
    (nextView: AppView, tab?: DashboardTab, mode?: 'login' | 'register') => {
      setView(nextView);
      if (tab) setDashboardTab(tab);
      if (mode) setAuthMode(mode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // still clear client state
    }
    setInMemoryToken(null);
    setUser(null);
    setUnreadNotifications(0);
    setView('home');
    notify('info', 'You have been signed out.');
  }, [notify]);

  const demoLogin = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile; token: string }>('/api/auth/demo-student', {
        method: 'POST',
      });
      setAuthenticatedUser(data.user, data.token);
      setView('dashboard');
      setDashboardTab('overview');
      notify('success', `Signed in as ${data.user.fullName} (Demo Student).`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to start demo session.');
    }
  }, [notify, setAuthenticatedUser]);

  const confirmDialog = useCallback((opts: ConfirmOptions) => {
    setConfirmState(opts);
  }, []);

  const handleConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        view,
        dashboardTab,
        authMode,
        theme,
        navigate,
        setDashboardTab,
        setAuthMode,
        toggleTheme,
        setAuthenticatedUser,
        refreshUser,
        logout,
        demoLogin,
        notify,
        confirmDialog,
        unreadNotifications,
        refreshUnreadCount,
      }}
    >
      {children}

      {/* Accessible Animated Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
                t.type === 'success'
                  ? 'bg-white dark:bg-[#11192E] border-[#2563EB]/45 text-[#0F172A] dark:text-[#F8FAFC]'
                  : t.type === 'error'
                    ? 'bg-white dark:bg-[#11192E] border-red-300 dark:border-red-800 text-red-700 dark:text-red-300'
                    : 'bg-white dark:bg-[#11192E] border-[#DCE3F4] dark:border-[#26355C] text-[#0F172A] dark:text-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span>{t.text}</span>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  className="text-xs opacity-60 hover:opacity-100 px-1 cursor-pointer shrink-0"
                  aria-label="Dismiss notification"
                >
                  Close
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Global Confirmation Dialog */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#090E1C]/65 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 shadow-xl"
            >
              <h3 id="confirm-dialog-title" className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {confirmState.title}
              </h3>
              <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {confirmState.message}
              </p>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={() => setConfirmState(null)}
                  className="px-4 py-2 text-sm font-medium rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#EDF1FC] dark:hover:bg-[#182342] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={() => void handleConfirm()}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl text-white transition-colors cursor-pointer ${
                    confirmState.destructive
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9]'
                  } disabled:opacity-60`}
                >
                  {confirmBusy ? 'Processing...' : confirmState.confirmLabel || 'Confirm'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
