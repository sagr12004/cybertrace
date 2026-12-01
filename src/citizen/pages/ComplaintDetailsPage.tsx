import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Building,
  CreditCard,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Download,
  Printer,
  Shield,
  HelpCircle,
  Info,
} from 'lucide-react';
import { CitizenComplaint } from '../types/citizen';
import { CitizenTab } from '../components/CitizenSidebar';

interface ComplaintDetailsPageProps {
  complaint: CitizenComplaint;
  onNavigate: (tab: CitizenTab) => void;
}

const ALL_STAGES: {
  status: string;
  label: string;
  description: string;
}[] = [
  {
    status: 'Submitted',
    label: 'Complaint Submitted',
    description: 'Complaint registered online with official timestamp and digital reference.',
  },
  {
    status: 'Received',
    label: 'Received & Verified',
    description: 'Received by designated cybercell desk; identity and transaction logs verified.',
  },
  {
    status: 'Under Review',
    label: 'Initial Triage & Bank Liaison',
    description: 'Transaction details communicated to remitting and beneficiary bank nodal desks.',
  },
  {
    status: 'Assigned',
    label: 'Assigned to Investigating Officer',
    description: 'Assigned to specialized cybercrime investigating officer and unit.',
  },
  {
    status: 'Under Investigation',
    label: 'Active Fund Tracing & Lien Notice',
    description: 'Section 91 CrPC notice issued to freeze beneficiary accounts holding proceeds.',
  },
  {
    status: 'Additional Information Required',
    label: 'Citizen Clarification (If applicable)',
    description: 'Request for further banking statements or clarification if required.',
  },
  {
    status: 'Resolved',
    label: 'Resolution / Debit Lien Placed',
    description: 'Lien placed on suspect accounts; recovery process initiated via court decree.',
  },
  {
    status: 'Closed',
    label: 'Case Closed',
    description: 'Formal disposal or closure of incident file.',
  },
];

export const ComplaintDetailsPage: React.FC<ComplaintDetailsPageProps> = ({
  complaint,
  onNavigate,
}) => {
  const currentStageIndex = ALL_STAGES.findIndex((s) => s.status === complaint.status);
  const activeIndex = currentStageIndex >= 0 ? currentStageIndex : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('complaints')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Complaints</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1424] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Acknowledgment</span>
          </button>
        </div>
      </div>

      {/* Main Complaint Header Card */}
      <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
              OFFICIAL COMPLAINT RECORD
            </span>
            <h2 className="text-xl font-heading font-black text-slate-900 dark:text-white flex items-center gap-3">
              <span>{complaint.complaintNumber}</span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                {complaint.status}
              </span>
            </h2>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-mono block">Financial Loss Reported</span>
            <span className="text-xl font-mono font-black text-slate-900 dark:text-white">
              ₹{complaint.fraudAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-mono">
              Crime Category
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {complaint.incidentCategory}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-mono">
              Transaction ID / UTR
            </span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {complaint.transactionReference}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-mono">
              Remitting Bank
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {complaint.bankName}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-mono">
              Lodged On
            </span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {new Date(complaint.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>

        {/* Incident Description */}
        <div className="pt-2 text-xs">
          <span className="text-slate-400 block text-[10px] uppercase font-mono mb-1">
            Complainant Incident Statement
          </span>
          <p className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
            {complaint.incidentDescription}
          </p>
        </div>
      </div>

      {/* Citizen Investigation Timeline */}
      <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-heading font-bold text-slate-900 dark:text-white">
              Official Complaint Tracking Timeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stages monitored under cyber police standard operating procedures
            </p>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-semibold">
            Live Status: {complaint.status}
          </span>
        </div>

        {/* Vertical Stepper Timeline */}
        <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {ALL_STAGES.map((stage, idx) => {
            const matchedStep = complaint.timeline?.find((t) => t.status === stage.status);
            const isCompleted =
              matchedStep?.isCompleted ?? (idx < activeIndex || stage.status === complaint.status);
            const isCurrent = stage.status === complaint.status;

            return (
              <div key={stage.status} className="relative flex items-start gap-4">
                {/* Node indicator */}
                <div
                  className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-500/20 shadow-md'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                {/* Stage Info */}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4
                      className={`text-xs font-bold leading-tight ${
                        isCurrent
                          ? 'text-blue-600 dark:text-blue-400'
                          : isCompleted
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400'
                      }`}
                    >
                      {stage.label}
                    </h4>
                    {isCurrent && (
                      <span className="text-[9px] font-mono font-bold px-2 py-0.2 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 uppercase">
                        Current Stage
                      </span>
                    )}
                    {matchedStep?.timestamp && (
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(matchedStep.timestamp).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                    {matchedStep?.description || stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Updates Log & Evidence Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Official Citizen Updates */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              Official Progress Updates
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              {complaint.citizenUpdates?.length || 0} updates
            </span>
          </div>

          <div className="space-y-3">
            {complaint.citizenUpdates && complaint.citizenUpdates.length > 0 ? (
              [...complaint.citizenUpdates]
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .map((upd) => (
                  <div
                    key={upd.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span>{upd.title}</span>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          {upd.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono font-normal">
                        {new Date(upd.date).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {upd.message}
                    </p>
                  </div>
                ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                No formal update recorded yet.
              </p>
            )}
          </div>
        </div>

        {/* Attached Evidence */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              Complainant Attached Evidence
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              {complaint.evidenceFiles?.length || 0} file(s)
            </span>
          </div>

          <div className="space-y-2">
            {complaint.evidenceFiles && complaint.evidenceFiles.length > 0 ? (
              complaint.evidenceFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span className="truncate text-slate-800 dark:text-slate-200 font-medium">
                      {file.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                    {Math.round(file.size / 1024)} KB
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                No external evidence attachments uploaded.
              </p>
            )}
          </div>

          <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800/80">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Integrity preserved under Section 65B Indian Evidence Act</span>
          </div>
        </div>
      </div>
    </div>
  );
};
