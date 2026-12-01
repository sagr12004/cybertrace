import { Request, Response, NextFunction, Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import {
  CitizenComplaint,
  CitizenComplaintStatus,
  CitizenNotification,
  CitizenUser,
  CitizenTimelineStep,
} from '../citizen/types/citizen';
import { Complaint, ComplaintStatus } from '../types';

export interface CitizenBackendStore {
  users: (CitizenUser & { passwordHash: string; isDemo?: boolean })[];
  sessions: Map<string, { userId: string; createdAt: number }>;
  complaints: CitizenComplaint[];
  notifications: CitizenNotification[];
}

// BCRYPT cost factor (salt rounds)
const BCRYPT_ROUNDS = 12;

// Session TTL: 24 hours
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

// Seed hash for demo user generated with bcrypt (cost 12)
// Demo password: 'DemoSecurePooja#2026'
const DEMO_BCRYPT_HASH = bcrypt.hashSync('DemoSecurePooja#2026', BCRYPT_ROUNDS);
const ANIL_BCRYPT_HASH = bcrypt.hashSync('DemoSecureAnil#2026', BCRYPT_ROUNDS);

export const citizenStore: CitizenBackendStore = {
  users: [
    {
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
      passwordHash: DEMO_BCRYPT_HASH,
      isDemo: true,
    },
    {
      id: 'CTZ-DEL-1002',
      name: 'Anil Kumar',
      email: 'anil.kumar@example.com',
      phone: '+91 91234 56789',
      role: 'Citizen',
      aadhaarLast4: '1920',
      address: 'Sector 14, Rohini',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110085',
      createdAt: '2026-09-20T10:00:00.000Z',
      passwordHash: ANIL_BCRYPT_HASH,
      isDemo: true,
    },
  ],
  sessions: new Map(),
  complaints: [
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
      ],
      createdAt: '2026-09-26T14:45:00.000Z',
      updatedAt: '2026-09-26T16:00:00.000Z',
    },
    {
      id: 'CMP-2026-0799',
      complaintNumber: 'CYBER-2026-0799',
      citizenId: 'CTZ-DEL-1002',
      citizenName: 'Anil Kumar',
      citizenEmail: 'anil.kumar@example.com',
      citizenPhone: '+91 91234 56789',
      incidentCategory: 'Phishing',
      incidentDate: '2026-09-18',
      incidentTime: '11:00',
      incidentDescription: 'Credit card rewards point phishing website debited ₹18,000.',
      fraudAmount: 18000,
      transactionReference: 'TXN-DEL-991201',
      bankName: 'HDFC Bank',
      suspectedFraudMethod: 'Credit card points reward phishing link',
      status: 'Resolved',
      incidentLocation: 'Rohini, New Delhi',
      evidenceFiles: [],
      timeline: [
        {
          status: 'Submitted',
          label: 'Complaint Submitted',
          description: 'Complaint submitted.',
          timestamp: '2026-09-18T11:15:00.000Z',
          isCompleted: true,
        },
        {
          status: 'Resolved',
          label: 'Resolution / Debit Lien Placed',
          description: 'Chargeback approved by remitting bank.',
          timestamp: '2026-09-20T17:00:00.000Z',
          isCompleted: true,
        },
      ],
      citizenUpdates: [
        {
          id: 'UPD-02',
          date: '2026-09-20T17:00:00.000Z',
          title: 'Case Resolved',
          message: 'Full refund credited by bank following cybercell verification.',
          status: 'Resolved',
        },
      ],
      createdAt: '2026-09-18T11:15:00.000Z',
      updatedAt: '2026-09-20T17:00:00.000Z',
    },
  ],
  notifications: [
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
      citizenId: 'CTZ-DEL-1002',
      complaintId: 'CMP-2026-0799',
      complaintNumber: 'CYBER-2026-0799',
      title: 'Complaint Resolved',
      message: 'Your complaint CYBER-2026-0799 has been successfully marked as resolved.',
      type: 'resolved',
      isRead: true,
      createdAt: '2026-09-20T17:05:00.000Z',
    },
  ],
};

// Generates a cryptographically secure session token (256-bit entropy)
function generateSecureToken(): string {
  return `ctz_${crypto.randomBytes(32).toString('base64url')}`;
}

// Authentication Middleware
export const authenticateCitizen = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid authentication token.' });
  }

  const token = authHeader.split(' ')[1];
  const session = citizenStore.sessions.get(token);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid token.' });
  }

  // Enforce session expiration TTL
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    citizenStore.sessions.delete(token);
    return res.status(401).json({ error: 'Unauthorized: Session expired. Please sign in again.' });
  }

  const user = citizenStore.users.find((u) => u.id === session.userId);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized: User account not found.' });
  }

  // Attach citizen user to request
  (req as any).citizen = user;
  next();
};

export function createCitizenRouter(options?: {
  onComplaintCreated?: (newComplaint: Complaint) => void;
}) {
  const router = Router();

  // 1. Citizen Registration (Asynchronous bcrypt hashing)
  router.post('/auth/register', async (req: Request, res: Response) => {
    try {
      const { name, email, phone, password, aadhaarLast4, city, state, address, pincode } = req.body || {};

      if (!name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Full legal name is required.' });
      }

      if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ error: 'A valid email address is required.' });
      }

      if (!phone || typeof phone !== 'string' || phone.replace(/\D/g, '').length < 10) {
        return res.status(400).json({ error: 'A valid 10-digit mobile number is required.' });
      }

      if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters in length.' });
      }

      // Check existing account
      const existingEmail = citizenStore.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (existingEmail) {
        return res.status(409).json({ error: 'An account with this email address already exists.' });
      }

      const existingPhone = citizenStore.users.find(
        (u) => u.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')
      );
      if (existingPhone) {
        return res.status(409).json({ error: 'An account with this mobile number already exists.' });
      }

      const id = `CTZ-${Date.now().toString().slice(-6)}`;

      // Asynchronous bcrypt password hashing (cost factor 12)
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

      const newUser: CitizenUser & { passwordHash: string; isDemo?: boolean } = {
        id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role: 'Citizen',
        aadhaarLast4: aadhaarLast4 ? String(aadhaarLast4).slice(-4) : undefined,
        city: city || 'Bengaluru',
        state: state || 'Karnataka',
        address: address || '',
        pincode: pincode || '',
        createdAt: new Date().toISOString(),
        passwordHash,
        isDemo: false,
      };

      citizenStore.users.push(newUser);

      // Create cryptographically secure session token
      const token = generateSecureToken();
      citizenStore.sessions.set(token, {
        userId: id,
        createdAt: Date.now(),
      });

      // Strict security: ensure passwordHash is NEVER exposed in API response
      const { passwordHash: _, isDemo: __, ...userSafe } = newUser;
      res.status(201).json({ user: userSafe, token });
    } catch (err: any) {
      res.status(500).json({ error: 'Internal server error during registration.' });
    }
  });

  // 2. Citizen Login (Asynchronous bcrypt verification, no bypasses, demo account guards)
  router.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const { emailOrPhone, password } = req.body || {};

      if (!emailOrPhone || !password || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email/Phone and password are required.' });
      }

      const cleanInput = String(emailOrPhone).trim().toLowerCase();
      const cleanDigits = String(emailOrPhone).replace(/\D/g, '');

      const user = citizenStore.users.find((u) => {
        const matchEmail = u.email.toLowerCase() === cleanInput;
        const matchPhone = cleanDigits.length >= 10 && u.phone.replace(/\D/g, '').includes(cleanDigits);
        return matchEmail || matchPhone;
      });

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials. User account not found.' });
      }

      // Security requirement 5: Ensure demo accounts cannot authenticate in production
      if (process.env.NODE_ENV === 'production' && user.isDemo) {
        return res.status(403).json({
          error: 'Access restricted: Demonstration accounts are disabled in production mode.',
        });
      }

      // Security requirement 2 & 3: Asynchronous bcrypt compare without any bypass
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid credentials. Password incorrect.' });
      }

      // Generate cryptographically secure session token (256-bit entropy)
      const token = generateSecureToken();
      citizenStore.sessions.set(token, {
        userId: user.id,
        createdAt: Date.now(),
      });

      // Strict security: ensure passwordHash is NEVER exposed in API response
      const { passwordHash: _, isDemo: __, ...userSafe } = user;
      res.json({ user: userSafe, token });
    } catch (err: any) {
      res.status(500).json({ error: 'Internal server error during authentication.' });
    }
  });

  // 3. Citizen Logout
  router.post('/auth/logout', authenticateCitizen, (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      citizenStore.sessions.delete(token);
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // 4. Get Citizen Profile
  router.get('/profile', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser & { passwordHash: string; isDemo?: boolean };
    const { passwordHash: _, isDemo: __, ...safeUser } = user;
    res.json(safeUser);
  });

  // 5. Update Citizen Profile
  router.patch('/profile', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser & { passwordHash: string; isDemo?: boolean };
    const { name, phone, address, city, state, pincode } = req.body || {};

    if (name && typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }
    if (phone && typeof phone === 'string' && phone.trim()) {
      user.phone = phone.trim();
    }
    if (address !== undefined) user.address = String(address);
    if (city !== undefined) user.city = String(city);
    if (state !== undefined) user.state = String(state);
    if (pincode !== undefined) user.pincode = String(pincode);

    const { passwordHash: _, isDemo: __, ...safeUser } = user;
    res.json(safeUser);
  });

  // 6. Submit Complaint
  router.post('/complaints', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser;
    const {
      incidentCategory,
      incidentDate,
      incidentTime,
      incidentDescription,
      fraudAmount,
      transactionReference,
      bankName,
      suspectedFraudMethod,
      incidentLocation,
      contactPhone,
      evidenceFiles,
    } = req.body || {};

    // Validate required fields
    if (!incidentCategory || typeof incidentCategory !== 'string') {
      return res.status(400).json({ error: 'Incident category is required.' });
    }

    const amountNum = Number(fraudAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({ error: 'Financial loss amount must be a valid positive number.' });
    }

    if (!transactionReference || typeof transactionReference !== 'string' || !transactionReference.trim()) {
      return res.status(400).json({ error: 'Transaction ID / UTR reference number is required.' });
    }

    if (!incidentDescription || typeof incidentDescription !== 'string' || incidentDescription.trim().length < 10) {
      return res.status(400).json({ error: 'Please provide a detailed incident description (at least 10 characters).' });
    }

    // Validate files if present
    const validatedFiles = [];
    if (Array.isArray(evidenceFiles)) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

      for (const f of evidenceFiles) {
        if (f.type && !allowedTypes.includes(f.type)) {
          return res.status(400).json({
            error: `File "${f.name}" has invalid format. Only JPG, PNG, and PDF documents are permitted.`,
          });
        }
        if (f.size && f.size > maxSizeBytes) {
          return res.status(400).json({
            error: `File "${f.name}" exceeds the maximum 5 MB size limit.`,
          });
        }
        validatedFiles.push({
          id: `EV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: f.name || 'document',
          size: f.size || 0,
          type: f.type || 'application/pdf',
          uploadedAt: new Date().toISOString(),
        });
      }
    }

    const count = 843 + citizenStore.complaints.length;
    const complaintNumber = `CYBER-2026-0${count}`;
    const id = `CMP-2026-0${count}`;

    const newCitizenComplaint: CitizenComplaint = {
      id,
      complaintNumber,
      citizenId: user.id, // Strictly derived from session, NOT frontend body
      citizenName: user.name,
      citizenEmail: user.email,
      citizenPhone: contactPhone || user.phone,
      incidentCategory,
      incidentDate: incidentDate || new Date().toISOString().split('T')[0],
      incidentTime: incidentTime || new Date().toTimeString().slice(0, 5),
      incidentDescription: incidentDescription.trim(),
      fraudAmount: amountNum,
      transactionReference: transactionReference.trim(),
      bankName: bankName || 'State Bank of India',
      suspectedFraudMethod: suspectedFraudMethod || 'UPI / Payment Gateway Fraud',
      incidentLocation: incidentLocation || user.city || 'Bengaluru',
      status: 'Submitted',
      evidenceFiles: validatedFiles,
      timeline: [
        {
          status: 'Submitted',
          label: 'Complaint Submitted',
          description: `Complaint submitted online with official reference ${complaintNumber}.`,
          timestamp: new Date().toISOString(),
          isCurrent: true,
          isCompleted: true,
        },
        {
          status: 'Received',
          label: 'Acknowledged by Cyber Cell',
          description: 'Under intake triage at state cybercrime monitoring center.',
          isCompleted: false,
        },
        {
          status: 'Under Review',
          label: 'Initial Triage & Assessment',
          description: 'Pending bank transaction reconciliation.',
          isCompleted: false,
        },
        {
          status: 'Assigned',
          label: 'Assigned to Investigating Officer',
          description: 'To be assigned to local jurisdictional police station.',
          isCompleted: false,
        },
        {
          status: 'Under Investigation',
          label: 'Active Fund Trail Tracing',
          description: 'Liaison debit freeze notices to be issued to beneficiary banks.',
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
          description: 'Pending recovery or formal court decree.',
          isCompleted: false,
        },
        {
          status: 'Closed',
          label: 'Case Closed',
          description: 'Final closure report.',
          isCompleted: false,
        },
      ],
      citizenUpdates: [
        {
          id: `UPD-${Date.now()}`,
          date: new Date().toISOString(),
          title: 'Complaint Registered',
          message: `Your complaint ${complaintNumber} has been acknowledged. Keep this reference for communications.`,
          status: 'Submitted',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    citizenStore.complaints.unshift(newCitizenComplaint);

    // Auto-create notification for submission
    citizenStore.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      citizenId: user.id,
      complaintId: id,
      complaintNumber,
      title: 'Complaint Lodged Successfully',
      message: `Your complaint reference is ${complaintNumber}. Law enforcement triage is underway.`,
      type: 'submission_success',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    // Notify investigator desk if callback registered
    if (options?.onComplaintCreated) {
      const investigatorComplaint: Complaint = {
        id,
        complaintNumber,
        victimReference: user.id,
        victimName: user.name,
        crimeCategory: incidentCategory as any,
        fraudAmount: amountNum,
        complaintTimestamp: new Date().toISOString(),
        transactionReference: transactionReference.trim(),
        suspectedAccount: 'ACC-MULE-4011',
        suspectedAccountName: 'Beneficiary / Recipient Account',
        bankName: bankName || 'State Bank of India',
        incidentLocation: incidentLocation || user.city || 'Bengaluru',
        status: 'New',
        notes: `Lodged by citizen via Citizen Portal: ${incidentDescription.trim()}`,
        evidenceFiles: validatedFiles.map((f) => f.name),
        createdAt: new Date().toISOString(),
      };
      options.onComplaintCreated(investigatorComplaint);
    }

    res.status(201).json(newCitizenComplaint);
  });

  // 7. Get Citizen's Complaints (strictly enforces ownership)
  router.get('/complaints', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser;
    const { status, search } = req.query;

    // Strict ownership filter: citizens ONLY see their own complaints
    let results = citizenStore.complaints.filter((c) => c.citizenId === user.id);

    if (status && typeof status === 'string' && status !== 'All') {
      results = results.filter((c) => c.status === status);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      results = results.filter(
        (c) =>
          c.complaintNumber.toLowerCase().includes(q) ||
          c.incidentCategory.toLowerCase().includes(q) ||
          c.bankName.toLowerCase().includes(q) ||
          c.transactionReference.toLowerCase().includes(q)
      );
    }

    res.json(results);
  });

  // 8. Get Single Complaint Details (strictly enforces ownership & sanitizes sensitive intelligence)
  router.get('/complaints/:id', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser;
    const complaint = citizenStore.complaints.find(
      (c) => c.id === req.params.id || c.complaintNumber === req.params.id
    );

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint record not found.' });
    }

    // Security check: Must belong to requesting citizen
    if (complaint.citizenId !== user.id) {
      return res.status(403).json({
        error: 'Access denied: You do not have permission to inspect this complaint record.',
      });
    }

    // Return citizen-safe view (never leak internal investigation notes, ML weights, or risk scores)
    res.json(complaint);
  });

  // 9. Get Citizen Notifications
  router.get('/notifications', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser;
    const notifs = citizenStore.notifications.filter((n) => n.citizenId === user.id);
    res.json(notifs);
  });

  // 10. Mark Notification as Read
  router.post('/notifications/:id/read', authenticateCitizen, (req: Request, res: Response) => {
    const user = (req as any).citizen as CitizenUser;
    const notif = citizenStore.notifications.find(
      (n) => n.id === req.params.id && n.citizenId === user.id
    );

    if (!notif) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    notif.isRead = true;
    res.json({ success: true, notification: notif });
  });

  return router;
}

const STATUS_STAGE_ORDER: CitizenComplaintStatus[] = [
  'Submitted',
  'Received',
  'Under Review',
  'Assigned',
  'Under Investigation',
  'Additional Information Required',
  'Resolved',
  'Closed',
];

const STATUS_STAGE_LABELS: Record<CitizenComplaintStatus, { label: string; description: string }> = {
  Submitted: {
    label: 'Complaint Submitted',
    description: 'Complaint registered online with official reference.',
  },
  Received: {
    label: 'Acknowledged by Cyber Cell',
    description: 'Complaint verified and acknowledged by Cybercrime Police.',
  },
  'Under Review': {
    label: 'Initial Triage & Assessment',
    description: 'Preliminary review and bank transaction verification underway.',
  },
  Assigned: {
    label: 'Assigned to Investigating Officer',
    description: 'Assigned to designated cybercrime investigating unit.',
  },
  'Under Investigation': {
    label: 'Active Fund Trail Tracing',
    description: 'Active investigation and banking liaison underway.',
  },
  'Additional Information Required': {
    label: 'Additional Information Required',
    description: 'Investigating officer requested clarification or supporting documents.',
  },
  Resolved: {
    label: 'Resolution / Recovery',
    description: 'Complaint resolved or restitution/lien action completed.',
  },
  Closed: {
    label: 'Case Closed',
    description: 'Final closure report recorded.',
  },
};

export function mapInvestigatorStatusToCitizenStatus(status: ComplaintStatus): CitizenComplaintStatus {
  switch (status) {
    case 'New':
      return 'Submitted';
    case 'Escalated':
      return 'Under Investigation';
    case 'Under Review':
    case 'Assigned':
    case 'Under Investigation':
    case 'Additional Information Required':
    case 'Resolved':
    case 'Closed':
      return status;
    default:
      return 'Under Review';
  }
}

/**
 * Synchronizes an investigator's status change and/or citizen-visible message
 * to the corresponding citizen complaint, preserving all prior updates and
 * creating a citizen notification. Internal investigator notes are never synced.
 */
export function syncComplaintUpdateToCitizen(params: {
  complaintId: string;
  status?: ComplaintStatus;
  citizenMessage?: string;
}): CitizenComplaint | null {
  const citizenComplaint = citizenStore.complaints.find(
    (c) => c.id === params.complaintId || c.complaintNumber === params.complaintId
  );

  if (!citizenComplaint) {
    return null;
  }

  const trimmedMessage = typeof params.citizenMessage === 'string' ? params.citizenMessage.trim() : '';
  const hasStatusUpdate = Boolean(params.status);

  if (!hasStatusUpdate && !trimmedMessage) {
    return citizenComplaint;
  }

  const now = new Date().toISOString();
  const nextStatus = params.status
    ? mapInvestigatorStatusToCitizenStatus(params.status)
    : citizenComplaint.status;

  citizenComplaint.status = nextStatus;
  citizenComplaint.updatedAt = now;

  // Update timeline stages without losing earlier timestamps
  const nextStageIndex = STATUS_STAGE_ORDER.indexOf(nextStatus);
  const existingStep = citizenComplaint.timeline.find((step) => step.status === nextStatus);

  if (!existingStep) {
    const meta = STATUS_STAGE_LABELS[nextStatus];
    citizenComplaint.timeline.push({
      status: nextStatus,
      label: meta.label,
      description: trimmedMessage || meta.description,
      timestamp: now,
      isCurrent: true,
      isCompleted: true,
    });
  }

  citizenComplaint.timeline = citizenComplaint.timeline.map((step) => {
    const stepIndex = STATUS_STAGE_ORDER.indexOf(step.status);
    const isTarget = step.status === nextStatus;
    const isPrior = nextStageIndex >= 0 && stepIndex >= 0 && stepIndex < nextStageIndex;

    return {
      ...step,
      isCurrent: isTarget,
      isCompleted: step.isCompleted || isTarget || isPrior,
      timestamp: isTarget ? now : step.timestamp,
      description: isTarget && trimmedMessage ? trimmedMessage : step.description,
    };
  });

  // Determine update title & message (never expose internal investigator notes)
  const updateTitle = hasStatusUpdate
    ? `Status Updated: ${nextStatus}`
    : 'Official Update from Investigating Officer';
  const updateMessage =
    trimmedMessage ||
    `Your complaint ${citizenComplaint.complaintNumber} status has been updated to ${nextStatus}.`;

  // Append to citizenUpdates chronologically without overwriting previous entries
  if (!Array.isArray(citizenComplaint.citizenUpdates)) {
    citizenComplaint.citizenUpdates = [];
  }
  citizenComplaint.citizenUpdates.push({
    id: `UPD-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    date: now,
    title: updateTitle,
    message: updateMessage,
    status: nextStatus,
  });

  // Create notification in the existing citizen notification system
  const notifType: CitizenNotification['type'] =
    nextStatus === 'Additional Information Required'
      ? 'action_required'
      : nextStatus === 'Resolved' || nextStatus === 'Closed'
      ? 'resolved'
      : 'status_change';

  citizenStore.notifications.unshift({
    id: `NOTIF-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    citizenId: citizenComplaint.citizenId,
    complaintId: citizenComplaint.id,
    complaintNumber: citizenComplaint.complaintNumber,
    title: updateTitle,
    message: updateMessage,
    type: notifType,
    isRead: false,
    createdAt: now,
  });

  return citizenComplaint;
}
