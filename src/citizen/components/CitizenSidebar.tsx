import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  FileText,
  Bell,
  User,
  PhoneCall,
  ExternalLink,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { CitizenNotification } from '../types/citizen';

export type CitizenTab =
  | 'dashboard'
  | 'report'
  | 'complaints'
  | 'complaint_details'
  | 'notifications'
  | 'profile';

interface CitizenSidebarProps {
  currentTab: CitizenTab;
  onSelectTab: (tab: CitizenTab) => void;
  notifications: CitizenNotification[];
}

export const CitizenSidebar: React.FC<CitizenSidebarProps> = ({
  currentTab,
  onSelectTab,
  notifications,
}) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems = [
    {
      id: 'dashboard' as CitizenTab,
      label: 'Citizen Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
      description: 'Status & recent actions',
    },
    {
      id: 'report' as CitizenTab,
      label: 'Report Cybercrime',
      icon: <ShieldAlert className="w-4 h-4 text-amber-500" />,
      description: 'Lodge incident report',
      highlight: true,
    },
    {
      id: 'complaints' as CitizenTab,
      label: 'My Complaints',
      icon: <FileText className="w-4 h-4" />,
      description: 'Track submissions & history',
    },
    {
      id: 'notifications' as CitizenTab,
      label: 'Updates & Alerts',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadCount,
      description: 'Real-time case progress',
    },
    {
      id: 'profile' as CitizenTab,
      label: 'Citizen Profile',
      icon: <User className="w-4 h-4" />,
      description: 'Personal details & settings',
    },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-[#080d1a] border-r border-slate-200 dark:border-slate-800/80 flex flex-col flex-shrink-0 select-none transition-colors duration-300">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-black text-sm tracking-tight text-slate-900 dark:text-white">
                CyberTrace
              </span>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-400/30">
                CITIZEN
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              Public Incident Portal
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        <div className="px-2 pt-2 pb-1">
          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
            Services &amp; Tracking
          </span>
        </div>

        {navItems.map((item) => {
          const isActive =
            currentTab === item.id ||
            (item.id === 'complaints' && currentTab === 'complaint_details');

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center justify-between group ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/20'
                  : item.highlight
                  ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={
                    isActive
                      ? 'text-white'
                      : item.highlight
                      ? 'text-amber-500'
                      : 'text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white'
                  }
                >
                  {item.icon}
                </span>
                <div>
                  <div className="text-xs font-medium leading-none">{item.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.description}
                  </div>
                </div>
              </div>

              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-rose-500 text-white shadow-xs">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Emergency Assistance Card */}
        <div className="pt-6 px-1">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-500/10 to-amber-500/10 border border-rose-500/20 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 mb-1.5">
              <PhoneCall className="w-4 h-4 animate-pulse" />
              <span className="text-[11px] font-bold tracking-tight uppercase font-mono">
                Urgent Assistance
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-2.5">
              If financial fraud occurred within the last 2 hours, call national helpline immediately:
            </p>
            <a
              href="tel:1930"
              className="w-full py-1.5 px-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold font-mono text-center flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Dial 1930 (Toll Free)</span>
            </a>
          </div>
        </div>
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80">
        <div className="text-[10px] text-slate-400 dark:text-slate-500 space-y-1">
          <div className="flex items-center justify-between">
            <span>Official Portal</span>
            <span className="font-mono text-emerald-500 font-semibold">Protected</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3 text-slate-400" />
            <span>Encrypted Citizen Submission</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
