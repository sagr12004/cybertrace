import React, { useState } from 'react';
import {
  Search,
  Filter,
  FileText,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building,
} from 'lucide-react';
import { CitizenComplaint } from '../types/citizen';
import { CitizenTab } from '../components/CitizenSidebar';

interface MyComplaintsPageProps {
  complaints: CitizenComplaint[];
  onNavigate: (tab: CitizenTab, complaintId?: string) => void;
}

const STATUS_FILTERS = [
  'All',
  'Submitted',
  'Received',
  'Under Review',
  'Assigned',
  'Under Investigation',
  'Resolved',
  'Closed',
];

export const MyComplaintsPage: React.FC<MyComplaintsPageProps> = ({
  complaints,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const filtered = complaints.filter((c) => {
    const matchesSearch =
      c.complaintNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.incidentCategory.toLowerCase().includes(search.toLowerCase()) ||
      c.bankName.toLowerCase().includes(search.toLowerCase()) ||
      c.transactionReference.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' || c.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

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
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-heading font-black text-slate-900 dark:text-white">
            My Submitted Complaints
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Verified records of cybercrime complaints lodged under your account
          </p>
        </div>

        <button
          onClick={() => onNavigate('report')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Report New Incident</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by complaint number, category, bank, or UTR..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto font-medium"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-400">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
            No Matching Complaints Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {complaints.length === 0
              ? 'You have not submitted any complaints yet. Click above to report an incident.'
              : 'No complaints match the filter or search criteria provided.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div
              key={c.id}
              onClick={() => onNavigate('complaint_details', c.id)}
              className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 hover:border-blue-400 dark:hover:border-blue-600/70 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left: Metadata & Descriptions */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-black text-blue-600 dark:text-blue-400">
                      {c.complaintNumber}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Lodged:{' '}
                      {new Date(c.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {c.incidentCategory} • Loss of ₹{c.fraudAmount.toLocaleString('en-IN')}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {c.incidentDescription}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1 font-mono">
                      <span className="font-semibold text-slate-400">UTR:</span>{' '}
                      {c.transactionReference}
                    </span>
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.bankName}</span>
                    </span>
                    {c.evidenceFiles && c.evidenceFiles.length > 0 && (
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">
                        {c.evidenceFiles.length} evidence attachment(s)
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Action button */}
                <div className="flex items-center justify-end flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-xs font-semibold group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <span>View Tracking Timeline</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
