import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { DashboardLayout } from './components/DashboardLayout';
import { AdminDashboard } from './components/AdminDashboard';

function RootRouter() {
  const { view, user, authLoading } = useApp();
  const [initialExploreCategory, setInitialExploreCategory] = useState('All');

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FF] dark:bg-[#090E1C] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">Loading SkillShare Hub...</p>
        </div>
      </div>
    );
  }

  if (view === 'admin') {
    return <AdminDashboard />;
  }

  if (view === 'dashboard') {
    if (!user) {
      return <AuthView />;
    }
    return <DashboardLayout initialExploreCategory={initialExploreCategory} />;
  }

  if (view === 'auth') {
    return <AuthView />;
  }

  return <LandingPage onSelectCategoryExplore={(cat) => setInitialExploreCategory(cat)} />;
}

export default function App() {
  return (
    <AppProvider>
      <RootRouter />
    </AppProvider>
  );
}
