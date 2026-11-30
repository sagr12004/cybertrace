import React from 'react';
import {
  FileText,
  Clock,
  Search,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Bell,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  FileCheck,
  Info,
} from 'lucide-react';
import {
  CitizenComplaint,
  CitizenNotification,
  CitizenStats,
  CitizenUser,
} from '../types/citizen';
import { CitizenTab } from '../components/CitizenSidebar';

interface CitizenDashboardProps {
  user: CitizenUser;
  stats: CitizenStats;
  complaints: CitizenComplaint[];
  notifications: CitizenNotification[];
  onNavigate: (tab: CitizenTab, complaintId?: string) => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  user,
  stats,
  complaints,
  notifications,
  onNavigate,
}) => {
  const recentComplaints = complaints.slice(0, 4);
  const unreadNotifications = notifications.filter((n) => !n.isRead).slice(0, 3);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Submitted':
      case 'Received':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      case 'Under Review':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'Under Investigation':
      case 'Assigned':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'Resolved':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'Additional Information Required':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner with Quick Action */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 md:p-8 shadow-xl border border-blue-800/40">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>National Cybercrime Reporting Initiative</span>
          </div>
          <h2 className="text-xl md:text-2xl font-heading font-black tracking-tight">
            Welcome, {user.name}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Report financial fraud, phishing, impersonation, or cyber harassment. Track the live
            progress of your submissions with official cybercrime police stations and bank nodal desks.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('report')}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/30 transition-all flex items-center gap-2 transform active:scale-95"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Report New Cybercrime Incident</span>
            </button>
            <button
              onClick={() => onNavigate('complaints')}
              className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700/80 text-white font-semibold rounded-xl text-xs border border-slate-700/80 transition-all flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>View My Complaints</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Submitted */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Complaints
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {stats.total}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">lodged</span>
          </div>
        </div>

        {/* Metric 2: Under Review */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Under Review
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {stats.underReview}
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
              preliminary triage
            </span>
          </div>
        </div>

        {/* Metric 3: Under Investigation */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Under Investigation
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Search className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {stats.underInvestigation}
            </span>
            <span className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
              active money trail
            </span>
          </div>
        </div>

        {/* Metric 4: Resolved */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Resolved Cases
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {stats.resolved}
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              disposed / lien
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Activity & Live Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Complaints */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-heading font-bold text-slate-900 dark:text-white">
                Recent Complaint Activity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Incidents registered by your verified account
              </p>
            </div>
            {complaints.length > 0 && (
              <button
                onClick={() => onNavigate('complaints')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1"
              >
                <span>View All ({complaints.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {complaints.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-400">
                <FileCheck className="w-6 h-6" />
              </div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                No Complaints Lodged Yet
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                If you have been a victim of unauthorized online transactions, UPI fraud, or
                impersonation, report it immediately to initiate account freezes.
              </p>
              <button
                onClick={() => onNavigate('report')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all"
              >
                File Your First Complaint
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onNavigate('complaint_details', c.id)}
                  className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 hover:border-blue-300 dark:hover:border-blue-700/60 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                        {c.complaintNumber}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {c.incidentCategory} • ₹{c.fraudAmount.toLocaleString('en-IN')}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {c.incidentDescription}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 text-[11px] text-slate-400">
                    <span className="font-mono">
                      {new Date(c.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                      <span>Track status</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Notifications & Quick Help */}
        <div className="space-y-6">
          {/* Notifications Card */}
          <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-500" />
                <h3 className="text-xs font-heading font-bold text-slate-900 dark:text-white">
                  Recent Case Updates
                </h3>
              </div>
              <button
                onClick={() => onNavigate('notifications')}
                className="text-[11px] text-blue-500 hover:underline font-semibold"
              >
                View all
              </button>
            </div>

            {unreadNotifications.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">
                All caught up. No pending notifications.
              </p>
            ) : (
              <div className="space-y-2.5">
                {unreadNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                      <span>{n.title}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(n.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Citizen Security Advisories */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Info className="w-4 h-4" />
              <h4 className="text-xs font-bold">Citizen Cyber Hygiene Warning</h4>
            </div>
            <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Never download APK files or apps sent via WhatsApp/SMS to pay utility bills.</li>
              <li>Bank officials or police never ask you to transfer funds to "safety accounts".</li>
              <li>Always record transaction reference (UTR) numbers immediately after fraud.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
