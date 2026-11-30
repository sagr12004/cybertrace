import React from 'react';
import {
  Bell,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Shield,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { CitizenNotification, CitizenUser } from '../types/citizen';
import { CitizenTab } from './CitizenSidebar';

interface CitizenHeaderProps {
  currentTab: CitizenTab;
  currentUser: CitizenUser;
  notifications: CitizenNotification[];
  onSelectTab: (tab: CitizenTab) => void;
  onLogout: () => void;
}

export const CitizenHeader: React.FC<CitizenHeaderProps> = ({
  currentTab,
  currentUser,
  notifications,
  onSelectTab,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const tabTitles: Record<CitizenTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Citizen Dashboard',
      subtitle: 'Overview of your cybercrime incident reports, status, and alerts',
    },
    report: {
      title: 'Report Cybercrime Incident',
      subtitle: 'Submit a new cyber fraud complaint to cybercrime police authorities',
    },
    complaints: {
      title: 'My Submitted Complaints',
      subtitle: 'Track live progress, investigation updates, and verification status',
    },
    complaint_details: {
      title: 'Complaint Investigation Timeline',
      subtitle: 'Citizen-safe stage progress and official status updates',
    },
    notifications: {
      title: 'Notifications & Official Updates',
      subtitle: 'Real-time status changes and instructions from investigating officers',
    },
    profile: {
      title: 'Citizen Account & Profile',
      subtitle: 'Manage your contact details, security credentials, and identity',
    },
  };

  const currentInfo = tabTitles[currentTab] || tabTitles.dashboard;

  return (
    <header className="h-16 bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800/80 px-6 flex items-center justify-between flex-shrink-0 z-10 transition-colors duration-300">
      {/* Left: Tab Title & Breadcrumb */}
      <div>
        <h1 className="text-sm font-heading font-bold text-slate-900 dark:text-white leading-none">
          {currentInfo.title}
        </h1>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
          {currentInfo.subtitle}
        </p>
      </div>

      {/* Right: Actions, Theme, Notifications & User Profile */}
      <div className="flex items-center gap-3">
        {/* Safety Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium">
          <Shield className="w-3 h-3" />
          <span>Encrypted Citizen Session</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Notifications Button */}
        <button
          onClick={() => onSelectTab('notifications')}
          className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          title="View Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center font-mono animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* Citizen Profile Pill */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onSelectTab('profile')}
            className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'C'}
            </div>
            <div className="hidden md:block">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {currentUser.phone || currentUser.email}
              </div>
            </div>
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            title="Log out of Citizen Portal"
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
