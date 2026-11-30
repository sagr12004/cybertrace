import {
  CitizenComplaint,
  CitizenNotification,
  CitizenStats,
  CitizenUser,
} from '../types/citizen';

const TOKEN_KEY = 'cybertrace_citizen_token';
const USER_KEY = 'cybertrace_citizen_user';

// Mock initial data for seeded demo citizen
const DEMO_CITIZEN_USER: CitizenUser = {
  id: 'CTZ-BLR-1001',
  name: 'Pooja Sharma',
  email: 'pooja.sharma@example.com',
  phone: '+91 98765 43210',
  role: 'Citizen',
  aadhaarLast4: '4821',
  address: 'Flat 402, Green Glen Layout, Bellandur',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560103',
  createdAt: '2026-09-15T10:00:00.000Z',
};

const INITIAL_CITIZEN_COMPLAINTS: CitizenComplaint[] = [
  {
    id: 'CMP-2026-0842',
    complaintNumber: 'CYBER-2026-0842',
    citizenId: 'CTZ-BLR-1001',
    citizenName: 'Pooja Sharma',
    citizenEmail: 'pooja.sharma@example.com',
    citizenPhone: '+91 98765 43210',
    incidentCategory: 'UPI fraud',
    incidentDate: '2026-09-26',
    incidentTime: '14:22',
    incidentDescription:
      'Received a fraudulent message disguised as electricity bill disconnection alert with APK link. ₹50,000 debited across two UPI transfers without authorization.',
    fraudAmount: 50000,
    transactionReference: 'UPI-260926-881204',
    bankName: 'State Bank of India',
    suspectedFraudMethod: 'Fake Electricity Bill Disconnection APK & UPI Remote Access',
    status: 'Under Investigation',
    incidentLocation: 'Bellandur, Bengaluru',
    evidenceFiles: [
      {
        id: 'EV-01',
        name: 'SMS_Screenshot_Disconnection_Threat.png',
        size: 348200,
        type: 'image/png',
        uploadedAt: '2026-09-26T14:40:00.000Z',
      },
      {
        id: 'EV-02',
        name: 'Bank_Statement_SBI_Debit.pdf',
        size: 812400,
        type: 'application/pdf',
        uploadedAt: '2026-09-26T14:42:00.000Z',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        label: 'Complaint Submitted',
        description: 'Complaint registered online with reference CYBER-2026-0842.',
        timestamp: '2026-09-26T14:45:00.000Z',
        isCompleted: true,
      },
      {
        status: 'Received',
        label: 'Acknowledged by Cyber Cell',
        description: 'Complaint verified and acknowledged by Cybercrime Police.',
        timestamp: '2026-09-26T14:52:00.000Z',
        isCompleted: true,
      },
      {
        status: 'Under Review',
        label: 'Initial Triage & Assessment',
        description: 'Transaction UTR forwarded to NPCI & beneficiary bank nodal officers.',
        timestamp: '2026-09-26T15:10:00.000Z',
        isCompleted: true,
      },
      {
        status: 'Assigned',
        label: 'Assigned to Investigating Officer',
        description: 'Assigned to Cyber Crime Police Station (Bengaluru Urban).',
        timestamp: '2026-09-26T15:30:00.000Z',
        isCompleted: true,
      },
      {
        status: 'Under Investigation',
        label: 'Active Fund Trail Tracing',
        description: 'Liaison notice issued under Section 91 CrPC to freeze recipient mule accounts.',
        timestamp: '2026-09-26T16:00:00.000Z',
        isCurrent: true,
        isCompleted: false,
      },
      {
        status: 'Additional Information Required',
        label: 'Clarification / Documents (If required)',
        description: 'No additional document requested at this time.',
        isCompleted: false,
      },
      {
        status: 'Resolved',
        label: 'Resolution / Recovery',
        description: 'Lien amount marked for restitution upon judicial order.',
        isCompleted: false,
      },
      {
        status: 'Closed',
        label: 'Case Closed',
        description: 'Final closure report submitted.',
        isCompleted: false,
      },
    ],
    citizenUpdates: [
      {
        id: 'UPD-01',
        date: '2026-09-26T16:00:00.000Z',
        title: 'Bank Freeze Notice Sent',
        message:
          'Liaison notice has been sent to State Bank of India to place a lien on the recipient account holding partial funds.',
        status: 'Under Investigation',
      },
      {
        id: 'UPD-02',
        date: '2026-09-26T15:30:00.000Z',
        title: 'Case Assigned to Cyber Cell',
        message: 'Your case has been taken up by Bangalore Urban Cyber Crime Police unit.',
        status: 'Assigned',
      },
      {
        id: 'UPD-03',
        date: '2026-09-26T14:45:00.000Z',
        title: 'Complaint Registered',
        message: 'Your cybercrime complaint CYBER-2026-0842 has been lodged successfully.',
        status: 'Submitted',
      },
    ],
    createdAt: '2026-09-26T14:45:00.000Z',
    updatedAt: '2026-09-26T16:00:00.000Z',
  },
];

const INITIAL_CITIZEN_NOTIFICATIONS: CitizenNotification[] = [
  {
    id: 'NOTIF-01',
    citizenId: 'CTZ-BLR-1001',
    complaintId: 'CMP-2026-0842',
    complaintNumber: 'CYBER-2026-0842',
    title: 'Bank Freeze Action Initiated',
    message: 'Investigator has issued a debit freeze request for recipient account on your complaint CYBER-2026-0842.',
    type: 'status_change',
    isRead: false,
    createdAt: '2026-09-26T16:05:00.000Z',
  },
  {
    id: 'NOTIF-02',
    citizenId: 'CTZ-BLR-1001',
    complaintId: 'CMP-2026-0842',
    complaintNumber: 'CYBER-2026-0842',
    title: 'Case Assigned to Officer',
    message: 'Your complaint CYBER-2026-0842 has been assigned to Bengaluru South Cybercrime Unit.',
    type: 'status_change',
    isRead: true,
    createdAt: '2026-09-26T15:35:00.000Z',
  },
  {
    id: 'NOTIF-03',
    citizenId: 'CTZ-BLR-1001',
    complaintId: 'CMP-2026-0842',
    complaintNumber: 'CYBER-2026-0842',
    title: 'Complaint Lodged Successfully',
    message: 'Complaint reference CYBER-2026-0842 generated. Save this reference for tracking.',
    type: 'submission_success',
    isRead: true,
    createdAt: '2026-09-26T14:45:00.000Z',
  },
];

class CitizenApiService {
  private getAuthHeader(): Record<string, string> {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // --- AUTHENTICATION ---

  async register(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    aadhaarLast4?: string;
    city?: string;
    state?: string;
  }): Promise<{ user: CitizenUser; token: string }> {
    try {
      const res = await fetch('/api/citizen/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const body = await res.json();
        localStorage.setItem(TOKEN_KEY, body.token);
        localStorage.setItem(USER_KEY, JSON.stringify(body.user));
        return body;
      }
      const err = await res.json();
      throw new Error(err.error || 'Registration failed');
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') {
        throw e;
      }
      throw new Error('Unable to contact registration service. Please verify server connectivity.');
    }
  }

  async login(credentials: {
    emailOrPhone: string;
    password: string;
  }): Promise<{ user: CitizenUser; token: string }> {
    try {
      const res = await fetch('/api/citizen/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (res.ok) {
        const body = await res.json();
        localStorage.setItem(TOKEN_KEY, body.token);
        localStorage.setItem(USER_KEY, JSON.stringify(body.user));
        return body;
      }
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') {
        throw e;
      }
      throw new Error('Unable to contact authentication service. Please verify server connectivity.');
    }
  }

  async logout(): Promise<void> {
    try {
      await fetch('/api/citizen/auth/logout', {
        method: 'POST',
        headers: this.getAuthHeader(),
      });
    } catch {
      // ignore
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  getCurrentUser(): CitizenUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async getProfile(): Promise<CitizenUser> {
    try {
      const res = await fetch('/api/citizen/profile', {
        headers: this.getAuthHeader(),
      });
      if (res.ok) {
        const user = await res.json();
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        return user;
      }
    } catch {
      // fallback
    }
    const current = this.getCurrentUser();
    return current || DEMO_CITIZEN_USER;
  }

  async updateProfile(updates: Partial<CitizenUser>): Promise<CitizenUser> {
    try {
      const res = await fetch('/api/citizen/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const user = await res.json();
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        return user;
      }
      const err = await res.json();
      throw new Error(err.error || 'Profile update failed');
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') throw e;
      const current = this.getCurrentUser() || DEMO_CITIZEN_USER;
      const updated = { ...current, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    }
  }

  // --- COMPLAINTS ---

  async getComplaints(params?: { search?: string; status?: string }): Promise<CitizenComplaint[]> {
    try {
      const q = new URLSearchParams(params as any).toString();
      const res = await fetch(`/api/citizen/complaints${q ? `?${q}` : ''}`, {
        headers: this.getAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // fallback
    }

    const current = this.getCurrentUser();
    const storedComplaints = localStorage.getItem('cybertrace_citizen_complaints');
    let list: CitizenComplaint[] = storedComplaints
      ? JSON.parse(storedComplaints)
      : INITIAL_CITIZEN_COMPLAINTS;

    if (current) {
      list = list.filter((c) => c.citizenId === current.id || c.citizenEmail === current.email);
    }

    if (params?.status && params.status !== 'All') {
      list = list.filter((c) => c.status === params.status);
    }

    if (params?.search) {
      const search = params.search.toLowerCase();
      list = list.filter(
        (c) =>
          c.complaintNumber.toLowerCase().includes(search) ||
          c.incidentCategory.toLowerCase().includes(search) ||
          c.bankName.toLowerCase().includes(search) ||
          c.transactionReference.toLowerCase().includes(search)
      );
    }

    return list;
  }

  async getComplaintById(id: string): Promise<CitizenComplaint> {
    try {
      const res = await fetch(`/api/citizen/complaints/${id}`, {
        headers: this.getAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch complaint');
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') throw e;
    }

    const complaints = await this.getComplaints();
    const found = complaints.find((c) => c.id === id || c.complaintNumber === id);
    if (!found) {
      throw new Error('Complaint not found or access restricted.');
    }
    return found;
  }

  async submitComplaint(data: {
    incidentCategory: string;
    incidentDate: string;
    incidentTime: string;
    incidentDescription: string;
    fraudAmount: number;
    transactionReference: string;
    bankName: string;
    suspectedFraudMethod: string;
    incidentLocation?: string;
    contactPhone?: string;
    evidenceFiles?: { name: string; size: number; type: string }[];
  }): Promise<CitizenComplaint> {
    try {
      const res = await fetch('/api/citizen/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json();
      throw new Error(err.error || 'Complaint submission failed');
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') throw e;

      // Local fallback creation
      const user = this.getCurrentUser() || DEMO_CITIZEN_USER;
      const count = Math.floor(1000 + Math.random() * 9000);
      const complaintNumber = `CYBER-2026-${count}`;
      const newComplaint: CitizenComplaint = {
        id: `CMP-2026-${count}`,
        complaintNumber,
        citizenId: user.id,
        citizenName: user.name,
        citizenEmail: user.email,
        citizenPhone: data.contactPhone || user.phone,
        incidentCategory: data.incidentCategory,
        incidentDate: data.incidentDate,
        incidentTime: data.incidentTime,
        incidentDescription: data.incidentDescription,
        fraudAmount: data.fraudAmount,
        transactionReference: data.transactionReference,
        bankName: data.bankName,
        suspectedFraudMethod: data.suspectedFraudMethod,
        incidentLocation: data.incidentLocation || user.city || 'Bengaluru',
        status: 'Submitted',
        evidenceFiles: (data.evidenceFiles || []).map((f, i) => ({
          id: `EV-${Date.now()}-${i}`,
          name: f.name,
          size: f.size,
          type: f.type,
          uploadedAt: new Date().toISOString(),
        })),
        timeline: [
          {
            status: 'Submitted',
            label: 'Complaint Submitted',
            description: `Complaint submitted online with reference ${complaintNumber}.`,
            timestamp: new Date().toISOString(),
            isCurrent: true,
            isCompleted: true,
          },
          {
            status: 'Received',
            label: 'Acknowledged by Cyber Cell',
            description: 'Verification pending with designated cyber cell.',
            isCompleted: false,
          },
          {
            status: 'Under Review',
            label: 'Initial Triage & Assessment',
            description: 'Pending transaction verification.',
            isCompleted: false,
          },
          {
            status: 'Assigned',
            label: 'Assigned to Investigating Officer',
            description: 'To be assigned to local police station.',
            isCompleted: false,
          },
          {
            status: 'Under Investigation',
            label: 'Active Fund Trail Tracing',
            description: 'Liaison notice to be issued to banks.',
            isCompleted: false,
          },
          {
            status: 'Additional Information Required',
            label: 'Clarification / Documents (If required)',
            description: 'No request at this time.',
            isCompleted: false,
          },
          {
            status: 'Resolved',
            label: 'Resolution / Recovery',
            description: 'Pending resolution.',
            isCompleted: false,
          },
          {
            status: 'Closed',
            label: 'Case Closed',
            description: 'Final closure.',
            isCompleted: false,
          },
        ],
        citizenUpdates: [
          {
            id: `UPD-${Date.now()}`,
            date: new Date().toISOString(),
            title: 'Complaint Registered',
            message: `Your complaint has been acknowledged with acknowledgment number ${complaintNumber}.`,
            status: 'Submitted',
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const existing = await this.getComplaints();
      const updated = [newComplaint, ...existing];
      localStorage.setItem('cybertrace_citizen_complaints', JSON.stringify(updated));
      return newComplaint;
    }
  }

  // --- STATS ---

  async getStats(): Promise<CitizenStats> {
    const list = await this.getComplaints();
    return {
      total: list.length,
      underReview: list.filter((c) => c.status === 'Under Review' || c.status === 'Submitted' || c.status === 'Received').length,
      underInvestigation: list.filter((c) => c.status === 'Under Investigation' || c.status === 'Assigned').length,
      resolved: list.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length,
    };
  }

  // --- NOTIFICATIONS ---

  async getNotifications(): Promise<CitizenNotification[]> {
    try {
      const res = await fetch('/api/citizen/notifications', {
        headers: this.getAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // fallback
    }

    const current = this.getCurrentUser();
    const stored = localStorage.getItem('cybertrace_citizen_notifications');
    let list: CitizenNotification[] = stored
      ? JSON.parse(stored)
      : INITIAL_CITIZEN_NOTIFICATIONS;

    if (current) {
      list = list.filter((n) => n.citizenId === current.id);
    }
    return list;
  }

  async markNotificationRead(id: string): Promise<void> {
    try {
      await fetch(`/api/citizen/notifications/${id}/read`, {
        method: 'POST',
        headers: this.getAuthHeader(),
      });
    } catch {
      // fallback
    }

    const notifs = await this.getNotifications();
    const updated = notifs.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    localStorage.setItem('cybertrace_citizen_notifications', JSON.stringify(updated));
  }
}

export const citizenApi = new CitizenApiService();
export { DEMO_CITIZEN_USER, INITIAL_CITIZEN_COMPLAINTS, INITIAL_CITIZEN_NOTIFICATIONS };
