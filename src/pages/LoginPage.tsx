import React, { useState } from 'react';
import {
  Shield,
  Target,
  Lock,
  Mail,
  ArrowRight,
  UserCheck,
  AlertCircle,
  Building,
  User as UserIcon,
  Phone,
  ShieldAlert,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { INVESTIGATORS } from '../data/mockData';
import { User } from '../types';
import { citizenApi, DEMO_CITIZEN_USER } from '../citizen/services/citizenApi';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  // Mode: 'citizen' or 'officer'
  const [portalMode, setPortalMode] = useState<'citizen' | 'officer'>('citizen');
  // Citizen view: 'login' or 'register'
  const [citizenMode, setCitizenMode] = useState<'login' | 'register'>('login');

  // Officer credentials
  const [officerEmail, setOfficerEmail] = useState('r.varma@cybercrime.kar.gov.in');
  const [officerPassword, setOfficerPassword] = useState('••••••••••••');

  // Citizen Login credentials
  const [citizenEmailOrPhone, setCitizenEmailOrPhone] = useState('pooja.sharma@example.com');
  const [citizenPassword, setCitizenPassword] = useState('DemoSecurePooja#2026');

  const isProduction = import.meta.env.PROD;

  // Citizen Registration fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regAadhaar, setRegAadhaar] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regState, setRegState] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Officer form submit
  const handleOfficerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!officerEmail.trim()) {
      setError('Please provide officer email address');
      return;
    }
    const matched = INVESTIGATORS.find((u) => u.email.toLowerCase() === officerEmail.toLowerCase());
    onLogin(
      matched || {
        id: `USR-${Date.now()}`,
        name: officerEmail.split('@')[0].replace('.', ' '),
        email: officerEmail,
        role: 'Senior Cybercrime Investigator',
        badgeNumber: 'LE-IND-409',
      }
    );
  };

  const handleQuickDemoOfficerLogin = (user: User) => {
    onLogin(user);
  };

  // Citizen Login Submit
  const handleCitizenLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!citizenEmailOrPhone.trim()) {
      setError('Please enter your registered email address or mobile number.');
      return;
    }
    if (!citizenPassword.trim()) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await citizenApi.login({
        emailOrPhone: citizenEmailOrPhone.trim(),
        password: citizenPassword,
      });
      onLogin({
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone,
        role: 'Citizen',
      });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Citizen Register Submit
  const handleCitizenRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!regName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setError('A valid email address is required.');
      return;
    }
    if (!regPhone.trim() || regPhone.replace(/\D/g, '').length < 10) {
      setError('Please provide a valid 10-digit mobile number.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await citizenApi.register({
        name: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
        aadhaarLast4: regAadhaar.trim() || undefined,
        city: regCity.trim() || undefined,
        state: regState.trim() || undefined,
      });
      onLogin({
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone,
        role: 'Citizen',
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCitizenLogin = async () => {
    if (isProduction) {
      setError('Demo accounts are disabled in production environment.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await citizenApi.login({
        emailOrPhone: DEMO_CITIZEN_USER.email,
        password: 'DemoSecurePooja#2026',
      });
      onLogin({
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone,
        role: 'Citizen',
      });
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4">
      <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 mx-auto flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-heading font-black text-white tracking-tight">CyberTrace</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-400/30">
                PORTAL
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              National Cybercrime Reporting, Tracing &amp; Financial Withdrawal Prevention Network
            </p>
          </div>
        </div>

        {/* Portal Mode Switch Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-800/80 rounded-xl border border-slate-700/80 gap-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setPortalMode('citizen');
              setError(null);
            }}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              portalMode === 'citizen'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Citizen Portal</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalMode('officer');
              setError(null);
            }}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              portalMode === 'officer'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Law Enforcement</span>
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/60 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ================= CITIZEN PORTAL ================= */}
        {portalMode === 'citizen' && (
          <div className="space-y-5">
            {/* Citizen Sub-tab: Login vs Register */}
            <div className="flex border-b border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setCitizenMode('login');
                  setError(null);
                }}
                className={`flex-1 pb-2.5 text-xs font-bold border-b-2 transition-all ${
                  citizenMode === 'login'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In to Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setCitizenMode('register');
                  setError(null);
                }}
                className={`flex-1 pb-2.5 text-xs font-bold border-b-2 transition-all ${
                  citizenMode === 'register'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                New Citizen Registration
              </button>
            </div>

            {/* Quick Demo Access for Evaluators (Disabled in Production) */}
            {!isProduction && (
              <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-800/40 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Quick Citizen Demo (Development Only)</div>
                  <div className="text-[10px] text-slate-400">Pooja Sharma (UPI Fraud Victim)</div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoCitizenLogin}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                >
                  Access Demo
                </button>
              </div>
            )}

            {citizenMode === 'login' ? (
              /* Citizen Login Form */
              <form onSubmit={handleCitizenLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address or Mobile Number
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={citizenEmailOrPhone}
                      onChange={(e) => setCitizenEmailOrPhone(e.target.value)}
                      placeholder="e.g. pooja.sharma@example.com / 9876543210"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={citizenPassword}
                      onChange={(e) => setCitizenPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Authenticating...' : 'Sign In as Citizen'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              /* Citizen Registration Form */
              <form onSubmit={handleCitizenRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ramesh K. Patel"
                    className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="citizen@example.com"
                      className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Password (min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      Aadhaar Last 4
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={regAadhaar}
                      onChange={(e) => setRegAadhaar(e.target.value)}
                      placeholder="e.g. 4821"
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={regState}
                      onChange={(e) => setRegState(e.target.value)}
                      placeholder="Karnataka"
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 mt-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Registering Account...' : 'Register Citizen Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* ================= LAW ENFORCEMENT PORTAL ================= */}
        {portalMode === 'officer' && (
          <div className="space-y-5">
            {/* Authorized Officer Quick Access */}
            <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5 font-mono">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Authorized Officer Quick Access</span>
              </div>

              <div className="space-y-1.5">
                {INVESTIGATORS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickDemoOfficerLogin(u)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-900/90 hover:bg-blue-600/20 hover:border-blue-500/50 border border-slate-700/60 transition-all flex items-center justify-between text-xs group"
                  >
                    <div>
                      <div className="font-bold text-white group-hover:text-blue-400 transition-colors">
                        {u.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {u.role} • {u.badgeNumber}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* Officer Form Divider */}
            <div className="relative text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <span className="relative px-3 bg-slate-900 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Or Sign In with Official Email
              </span>
            </div>

            {/* Login Form */}
            <form onSubmit={handleOfficerSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Official Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={officerEmail}
                    onChange={(e) => setOfficerEmail(e.target.value)}
                    placeholder="officer@cybercrime.gov.in"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Authentication Key / Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={officerPassword}
                    onChange={(e) => setOfficerPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
              >
                <span>Authenticate Officer Session</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Security Notice */}
        <div className="pt-2 text-center text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1.5">
          <Shield className="w-3 h-3 text-slate-500" />
          <span>Role Separation Enforced • CyberTrace National Security Framework</span>
        </div>
      </div>
    </div>
  );
};
