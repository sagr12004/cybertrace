import React, { useState } from 'react';
import {
  ShieldAlert,
  Calendar,
  Clock,
  CreditCard,
  Building,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { CitizenComplaint, CitizenUser } from '../types/citizen';
import { citizenApi } from '../services/citizenApi';
import { CitizenTab } from '../components/CitizenSidebar';

interface ReportCrimePageProps {
  user: CitizenUser;
  onNavigate: (tab: CitizenTab, complaintId?: string) => void;
  onComplaintSubmitted?: (newComplaint: CitizenComplaint) => void;
}

const CRIME_CATEGORIES = [
  'UPI fraud',
  'Phishing & OTP Theft',
  'Investment / Part-Time Job Scam',
  'Online Banking Unauthorized Transfer',
  'Fake Loan App Extortion',
  'Impersonation of Government / Police Officer',
  'Credit/Debit Card Skimming',
  'Other Cybercrime',
];

const BANK_OPTIONS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Kotak Mahindra Bank',
  'Paytm Payments Bank',
  'PhonePe / UPI Gateway',
  'Google Pay',
  'Other Bank / Wallet',
];

const FRAUD_METHODS = [
  'Fake Electricity / Water Bill Disconnection SMS & APK Link',
  'Fake Customer Care Number from Google Search',
  'AnyDesk / TeamViewer / Remote Access App Installation',
  'Telegram / WhatsApp Crypto Investment Group',
  'Part-time YouTube Like / Hotel Review Job Scam',
  'Customs Parcel / Courier Drug Threat (Digital Arrest)',
  'Lottery / Prize / Cashback Link Phishing',
  'Unauthorized SIM Swap / E-SIM activation',
  'Other Fraud Modus Operandi',
];

export const ReportCrimePage: React.FC<ReportCrimePageProps> = ({
  user,
  onNavigate,
  onComplaintSubmitted,
}) => {
  // Form State
  const [incidentCategory, setIncidentCategory] = useState(CRIME_CATEGORIES[0]);
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().split('T')[0]);
  const [incidentTime, setIncidentTime] = useState(
    new Date().toTimeString().slice(0, 5)
  );
  const [fraudAmount, setFraudAmount] = useState<string>('');
  const [transactionReference, setTransactionReference] = useState('');
  const [bankName, setBankName] = useState(BANK_OPTIONS[0]);
  const [suspectedFraudMethod, setSuspectedFraudMethod] = useState(FRAUD_METHODS[0]);
  const [contactPhone, setContactPhone] = useState(user.phone || '');
  const [incidentLocation, setIncidentLocation] = useState(
    user.city ? `${user.city}, ${user.state || 'India'}` : 'Bengaluru, Karnataka'
  );
  const [incidentDescription, setIncidentDescription] = useState('');

  // Evidence Files
  const [files, setFiles] = useState<{ name: string; size: number; type: string }[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  // Status & Feedback
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedComplaint, setSubmittedComplaint] = useState<CitizenComplaint | null>(null);

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    if (!e.target.files || e.target.files.length === 0) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

    const newFiles: { name: string; size: number; type: string }[] = [];
    for (let i = 0; i < e.target.files.length; i++) {
      const f = e.target.files[i];
      if (!allowedTypes.includes(f.type)) {
        setFileError(`Invalid format: "${f.name}". Only JPG, PNG, and PDF documents are allowed.`);
        return;
      }
      if (f.size > maxSizeBytes) {
        setFileError(`File too large: "${f.name}". Maximum allowed size is 5 MB per file.`);
        return;
      }
      newFiles.push({ name: f.name, size: f.size, type: f.type });
    }

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    const amountNum = parseFloat(fraudAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please provide a valid financial loss amount greater than 0.');
      return;
    }

    if (!transactionReference.trim()) {
      setError('Please provide the Transaction ID or UTR Reference number to facilitate account freezes.');
      return;
    }

    if (!incidentDescription.trim() || incidentDescription.length < 20) {
      setError('Please provide a detailed description of the incident (at least 20 characters).');
      return;
    }

    if (!contactPhone.trim()) {
      setError('Please provide a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await citizenApi.submitComplaint({
        incidentCategory,
        incidentDate,
        incidentTime,
        incidentDescription,
        fraudAmount: amountNum,
        transactionReference: transactionReference.trim(),
        bankName,
        suspectedFraudMethod,
        incidentLocation,
        contactPhone: contactPhone.trim(),
        evidenceFiles: files,
      });

      setSubmittedComplaint(created);
      if (onComplaintSubmitted) {
        onComplaintSubmitted(created);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit complaint. Please check your network and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submission Success Confirmation Modal / Screen
  if (submittedComplaint) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-white dark:bg-[#0d1424] border border-emerald-500/30 rounded-2xl p-8 text-center shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              OFFICIALLY ACKNOWLEDGED
            </span>
            <h2 className="text-xl font-heading font-black text-slate-900 dark:text-white">
              Complaint Lodged Successfully
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Your incident report has been submitted to CyberTrace. A formal notice will be
              routed to the designated cybercell and bank nodal officers for immediate debit lien.
            </p>
          </div>

          {/* Reference Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left max-w-md mx-auto space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Complaint Reference:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                {submittedComplaint.complaintNumber}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Loss Amount:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                ₹{submittedComplaint.fraudAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Transaction UTR:</span>
              <span className="text-slate-800 dark:text-slate-200">
                {submittedComplaint.transactionReference}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Category:</span>
              <span className="text-slate-800 dark:text-slate-200">
                {submittedComplaint.incidentCategory}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Current Status:</span>
              <span className="text-blue-500 font-bold">{submittedComplaint.status}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('complaint_details', submittedComplaint.id)}
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Track Complaint Progress</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Intro Box */}
      <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-heading font-bold text-slate-900 dark:text-white">
              Official Cybercrime Incident Reporting Form
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Please provide precise transaction and bank information. Accuracy in transaction
              ID/UTR enables rapid lien placement across intermediary mule accounts before funds
              are withdrawn at ATMs.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Complaint Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Incident Information */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              1. Incident Categorization &amp; Time
            </h3>
            <span className="text-[10px] text-slate-400">* Required</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Incident Category *
              </label>
              <select
                value={incidentCategory}
                onChange={(e) => setIncidentCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CRIME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Suspected Modus Operandi
              </label>
              <select
                value={suspectedFraudMethod}
                onChange={(e) => setSuspectedFraudMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {FRAUD_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date of Incident *</span>
              </label>
              <input
                type="date"
                required
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Approximate Time *</span>
              </label>
              <input
                type="time"
                required
                value={incidentTime}
                onChange={(e) => setIncidentTime(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Financial & Transaction Information */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              2. Financial Loss &amp; Transaction Details
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Financial Loss Amount (₹ INR) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500 font-mono text-xs">
                  ₹
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={fraudAmount}
                  onChange={(e) => setFraudAmount(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Transaction ID / UTR / Reference No. *
              </label>
              <input
                type="text"
                required
                value={transactionReference}
                onChange={(e) => setTransactionReference(e.target.value)}
                placeholder="e.g. UPI-260926-881204 / 326718293012"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Victim Bank / Remitting Platform *</span>
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {BANK_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Contact Phone for Investigation Updates *
              </label>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Incident Location / District
            </label>
            <input
              type="text"
              value={incidentLocation}
              onChange={(e) => setIncidentLocation(e.target.value)}
              placeholder="e.g. Koramangala, Bengaluru, Karnataka"
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Detailed Description of Cybercrime Incident *
            </label>
            <textarea
              required
              rows={4}
              value={incidentDescription}
              onChange={(e) => setIncidentDescription(e.target.value)}
              placeholder="Describe step by step what happened: How was contact initiated? What links/APKs were clicked? What promises or threats were made? Include any phone numbers or UPI handles given by the fraudster."
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />
          </div>
        </div>

        {/* Section 3: Supporting Evidence Upload */}
        <div className="bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              3. Supporting Evidence (Screenshots / Statements)
            </h3>
            <span className="text-[10px] text-slate-400">Max 5MB each (PNG, JPG, PDF)</span>
          </div>

          {fileError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{fileError}</span>
            </div>
          )}

          <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl p-6 text-center transition-colors">
            <input
              type="file"
              id="evidenceUpload"
              multiple
              accept="image/png,image/jpeg,image/jpg,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label htmlFor="evidenceUpload" className="cursor-pointer space-y-2 block">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 mx-auto flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Click to upload screenshots, transaction SMS, or bank statement
              </div>
              <p className="text-[11px] text-slate-400">
                Supports PNG, JPG, JPEG, and PDF documents up to 5 MB
              </p>
            </label>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-500">
                Attached Files ({files.length}):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="truncate text-slate-800 dark:text-slate-200">{file.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ({Math.round(file.size / 1024)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="w-3.5 h-3.5" />
            <span>Transmitted under National Cyber Crime Reporting Protocol</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'Lodging Complaint...' : 'Submit Incident Report'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
