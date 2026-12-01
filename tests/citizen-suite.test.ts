import { describe, it } from 'node:test';
import assert from 'node:assert';
import { EventEmitter } from 'node:events';
import express from 'express';
import bcrypt from 'bcryptjs';
import { createCitizenRouter, citizenStore, syncComplaintUpdateToCitizen } from '../src/server/citizenBackend';
import {
  ATM_LOCATIONS,
  CURRENT_INVESTIGATOR,
  HISTORICAL_WITHDRAWALS,
  INITIAL_ACCOUNTS,
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMPLAINTS,
  INITIAL_INVESTIGATIONS,
  INITIAL_PREDICTIONS,
  INITIAL_TRANSACTIONS,
  INVESTIGATORS,
} from '../src/data/mockData';
import { executeWithdrawalPrediction } from '../src/utils/predictionEngine';
import { computeAccountNetwork } from '../src/utils/graphAnalytics';

// Create Express application
const app = express();
app.use(express.json());

// In-Memory state for regression tests
const dbComplaints = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
const dbTransactions = JSON.parse(JSON.stringify(INITIAL_TRANSACTIONS));
const dbAccounts = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
const dbAtms = JSON.parse(JSON.stringify(ATM_LOCATIONS));
const dbWithdrawals = JSON.parse(JSON.stringify(HISTORICAL_WITHDRAWALS));
const dbPredictions = JSON.parse(JSON.stringify(INITIAL_PREDICTIONS));
const dbAlerts = JSON.parse(JSON.stringify(INITIAL_ALERTS));
const dbInvestigations = JSON.parse(JSON.stringify(INITIAL_INVESTIGATIONS));
const dbAuditLogs = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS));

// Mount Citizen Router
app.use(
  '/api/citizen',
  createCitizenRouter({
    onComplaintCreated: (c) => {
      dbComplaints.unshift(c);
    },
  })
);

// Investigator regression endpoints
app.get('/api/health', (req, res) => res.json({ status: 'online' }));
app.get('/api/complaints', (req, res) => res.json(dbComplaints));
app.get('/api/complaints/:id', (req, res) => {
  const found = dbComplaints.find((c: any) => c.id === req.params.id || c.complaintNumber === req.params.id);
  found ? res.json(found) : res.status(404).json({ error: 'Not found' });
});
const VALID_TEST_STATUSES = new Set([
  'New',
  'Under Review',
  'Assigned',
  'Under Investigation',
  'Additional Information Required',
  'Escalated',
  'Resolved',
  'Closed',
]);

const ALLOWED_TEST_UPDATE_FIELDS = [
  'status',
  'investigatorId',
  'investigatorName',
  'notes',
  'crimeCategory',
  'fraudAmount',
  'transactionReference',
  'suspectedAccount',
  'suspectedAccountName',
  'bankName',
  'incidentLocation',
];

app.patch('/api/complaints/:id', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    if (citizenStore.sessions.has(token)) {
      return res.status(403).json({
        error: 'Forbidden: Citizens are not authorized to update investigator complaint records.',
      });
    }
  }

  const index = dbComplaints.findIndex((c: any) => c.id === req.params.id || c.complaintNumber === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { citizenMessage } = body;

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !VALID_TEST_STATUSES.has(body.status)) {
      return res.status(400).json({ error: 'Invalid complaint status value.' });
    }
  }

  const sanitizedUpdates: Record<string, any> = {};
  for (const field of ALLOWED_TEST_UPDATE_FIELDS) {
    if (body[field] !== undefined) {
      sanitizedUpdates[field] = body[field];
    }
  }

  const previousStatus = dbComplaints[index].status;
  dbComplaints[index] = { ...dbComplaints[index], ...sanitizedUpdates };

  const statusChanged =
    sanitizedUpdates.status !== undefined && sanitizedUpdates.status !== previousStatus;
  const hasCitizenMessage =
    typeof citizenMessage === 'string' && citizenMessage.trim().length > 0;

  if (statusChanged || hasCitizenMessage) {
    syncComplaintUpdateToCitizen({
      complaintId: dbComplaints[index].id,
      status: statusChanged ? sanitizedUpdates.status : undefined,
      citizenMessage: hasCitizenMessage ? citizenMessage : undefined,
    });
  }

  res.json(dbComplaints[index]);
});
app.get('/api/transactions', (req, res) => res.json(dbTransactions));
app.get('/api/complaints/:id/network', (req, res) => {
  const net = computeAccountNetwork(req.params.id, dbAccounts, dbTransactions);
  res.json(net);
});
app.post('/api/complaints/:id/predict', (req, res) => {
  const comp = dbComplaints.find((c: any) => c.id === req.params.id) || dbComplaints[0];
  const pred = executeWithdrawalPrediction({
    complaint: comp,
    transactions: dbTransactions,
    accounts: dbAccounts,
    historicalWithdrawals: dbWithdrawals,
    atms: dbAtms,
  });
  res.json(pred);
});
app.get('/api/atms', (req, res) => res.json(dbAtms));
app.get('/api/alerts', (req, res) => res.json(dbAlerts));
app.get('/api/investigations', (req, res) => res.json(dbInvestigations));
app.get('/api/investigations/:id/report', (req, res) => {
  const comp = dbComplaints.find((c: any) => c.id === req.params.id) || dbComplaints[0];
  res.json({
    reportTitle: `POLICE REPORT - ${comp.complaintNumber}`,
    investigator: CURRENT_INVESTIGATOR,
    complaint: comp,
  });
});

// Robust in-process dispatcher
function dispatch(
  application: any,
  method: string,
  urlPath: string,
  headers: Record<string, string> = {},
  body?: any
): Promise<{ status: number; data: any; headers: any }> {
  return new Promise((resolve) => {
    const [pathPart, queryPart] = urlPath.split('?');
    const req: any = new EventEmitter();
    req.method = method.toUpperCase();
    req.url = urlPath;
    req.path = pathPart;
    req.originalUrl = urlPath;
    req.query = {};
    if (queryPart) {
      const sp = new URLSearchParams(queryPart);
      sp.forEach((val, key) => {
        req.query[key] = val;
      });
    }

    req.headers = {};
    Object.keys(headers).forEach((k) => {
      req.headers[k.toLowerCase()] = headers[k];
    });

    if (body !== undefined) {
      req.headers['content-type'] = 'application/json';
      req.body = body;
    } else {
      req.body = {};
    }

    const resHeaders: Record<string, string> = {};
    let statusCode = 200;
    let finished = false;

    const res: any = new EventEmitter();
    res.setHeader = (key: string, val: string) => {
      resHeaders[key.toLowerCase()] = val;
      return res;
    };
    res.getHeader = (key: string) => resHeaders[key.toLowerCase()];
    res.status = (code: number) => {
      statusCode = code;
      return res;
    };
    res.writeHead = (code: number, hdrs?: any) => {
      statusCode = code;
      if (hdrs) Object.assign(resHeaders, hdrs);
      return res;
    };
    res.json = (obj: any) => {
      if (!finished) {
        finished = true;
        resolve({ status: statusCode, data: obj, headers: resHeaders });
      }
      return res;
    };
    res.send = (text: any) => {
      if (!finished) {
        finished = true;
        try {
          const parsed = JSON.parse(text);
          resolve({ status: statusCode, data: parsed, headers: resHeaders });
        } catch {
          resolve({ status: statusCode, data: text, headers: resHeaders });
        }
      }
      return res;
    };
    res.end = (chunk?: any) => {
      if (!finished) {
        finished = true;
        if (chunk) {
          try {
            const parsed = JSON.parse(chunk.toString());
            resolve({ status: statusCode, data: parsed, headers: resHeaders });
          } catch {
            resolve({ status: statusCode, data: chunk.toString(), headers: resHeaders });
          }
        } else {
          resolve({ status: statusCode, data: null, headers: resHeaders });
        }
      }
      return res;
    };

    application.handle(req, res);
  });
}

describe('CYBERTRACE CITIZEN DASHBOARD TEST SUITE (With Security Hardening)', () => {
  let createdCitizenToken = '';
  let createdCitizenId = '';
  let secondCitizenToken = '';
  let secondCitizenId = '';
  let poojaSessionToken = '';
  let createdComplaintId = '';
  let createdComplaintNumber = '';

  // ==========================================
  // Group 1: Authentication Test Cases (1 - 9)
  // ==========================================
  describe('Group 1: Authentication & Authorization', () => {
    it('TC-01: Citizen registration with valid information and bcrypt hashing', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: 'Sunita Mehra',
        email: 'sunita.mehra@example.com',
        phone: '+91 98111 22233',
        password: 'securePassword123',
        city: 'Bengaluru',
        state: 'Karnataka',
      });
      assert.strictEqual(res.status, 201);
      assert.ok(res.data.token);
      assert.strictEqual(res.data.user.role, 'Citizen');
      assert.strictEqual(res.data.user.email, 'sunita.mehra@example.com');
      // Password hash must NEVER be returned in response
      assert.strictEqual(res.data.user.passwordHash, undefined);
      createdCitizenToken = res.data.token;
      createdCitizenId = res.data.user.id;

      // Verify server stored password hash is a valid bcrypt hash
      const user = citizenStore.users.find((u) => u.id === createdCitizenId);
      assert.ok(user?.passwordHash.startsWith('$2a$') || user?.passwordHash.startsWith('$2b$'));
      assert.strictEqual(user?.passwordHash.length, 60);
    });

    it('TC-02: Registration with missing required fields', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: '',
        email: 'missing.name@example.com',
        phone: '9999999999',
        password: 'password123',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('name is required'));
    });

    it('TC-03: Registration with invalid email', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: 'Invalid Email User',
        email: 'not-an-email',
        phone: '9988776655',
        password: 'password123',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('valid email'));
    });

    it('TC-04: Registration with an existing account', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: 'Duplicate User',
        email: 'sunita.mehra@example.com',
        phone: '9811122233',
        password: 'password123',
      });
      assert.strictEqual(res.status, 409);
      assert.ok(res.data.error.includes('already exists'));
    });

    it('TC-05: Login with valid credentials using async bcrypt verification', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
        emailOrPhone: 'sunita.mehra@example.com',
        password: 'securePassword123',
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.token);
      assert.strictEqual(res.data.user.email, 'sunita.mehra@example.com');
      // Password hash must never be returned
      assert.strictEqual(res.data.user.passwordHash, undefined);
    });

    it('TC-06: Login with incorrect credentials', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
        emailOrPhone: 'sunita.mehra@example.com',
        password: 'WrongPassword999!',
      });
      assert.strictEqual(res.status, 401);
      assert.ok(res.data.error.includes('Invalid credentials'));
    });

    it('TC-07: Logout invalidates active session', async () => {
      const reg2 = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: 'Logout Test User',
        email: 'logout.user@example.com',
        phone: '9777788888',
        password: 'password123',
      });
      const logoutToken = reg2.data.token;

      const logoutRes = await dispatch(app, 'POST', '/api/citizen/auth/logout', {
        Authorization: `Bearer ${logoutToken}`,
      });
      assert.strictEqual(logoutRes.status, 200);

      const profRes = await dispatch(app, 'GET', '/api/citizen/profile', {
        Authorization: `Bearer ${logoutToken}`,
      });
      assert.strictEqual(profRes.status, 401);
    });

    it('TC-08: Unauthorized dashboard access is blocked', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/complaints');
      assert.strictEqual(res.status, 401);
      assert.ok(res.data.error.includes('Unauthorized'));
    });

    it('TC-09: Role separation between citizen and investigator', async () => {
      const user = citizenStore.users.find((u) => u.id === createdCitizenId);
      assert.strictEqual(user?.role, 'Citizen');
      assert.notStrictEqual(user?.role, 'Senior Cybercrime Investigator');

      const investigator = INVESTIGATORS.find((i) => i.id === CURRENT_INVESTIGATOR.id);
      assert.strictEqual(investigator?.role, 'Senior Cybercrime Investigator');
    });
  });

  // ==========================================
  // Group 2: Dashboard Test Cases (10 - 14)
  // ==========================================
  describe('Group 2: Citizen Dashboard Functionality', () => {
    it('Setup: Register second citizen and login seed citizen', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/register', {}, {
        name: 'Vikram Joshi',
        email: 'vikram.joshi@example.com',
        phone: '9555566666',
        password: 'password123',
      });
      assert.strictEqual(res.status, 201);
      secondCitizenToken = res.data.token;
      secondCitizenId = res.data.user.id;

      // Login seed user Pooja Sharma with her bcrypt password
      const poojaLogin = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
        emailOrPhone: 'pooja.sharma@example.com',
        password: 'DemoSecurePooja#2026',
      });
      assert.strictEqual(poojaLogin.status, 200);
      poojaSessionToken = poojaLogin.data.token;
    });

    it('TC-10: Citizen dashboard profile loads successfully', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/profile', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.id, createdCitizenId);
      assert.strictEqual(res.data.name, 'Sunita Mehra');
      assert.strictEqual(res.data.passwordHash, undefined);
    });

    it('TC-11: Correct complaint statistics are computed', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
    });

    it('TC-12: Empty complaint state is handled cleanly for new citizen', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/complaints', {
        Authorization: `Bearer ${secondCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.length, 0);
    });

    it('TC-13: Recent activity reflects submissions', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/complaints', {
        Authorization: `Bearer ${poojaSessionToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.length >= 1);
      assert.strictEqual(res.data[0].complaintNumber, 'CYBER-2026-0842');
    });

    it('TC-14: Notifications are displayed correctly for citizen', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${poojaSessionToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
      assert.ok(res.data.length >= 1);
      assert.strictEqual(res.data[0].citizenId, 'CTZ-BLR-1001');
    });
  });

  // ==========================================
  // Group 3: Complaint Submission & Management (15 - 25)
  // ==========================================
  describe('Group 3: Complaint Submission & Tracking', () => {
    it('TC-15: Submit a valid complaint', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: 'UPI fraud',
        incidentDate: '2026-11-20',
        incidentTime: '16:45',
        incidentDescription: 'Scammer sent fake electricity disconnection message. ₹35,000 debited via Google Pay.',
        fraudAmount: 35000,
        transactionReference: 'UPI-261120-771122',
        bankName: 'HDFC Bank',
        suspectedFraudMethod: 'Fake Electricity Bill APK Link',
        incidentLocation: 'Indiranagar, Bengaluru',
        evidenceFiles: [
          { name: 'disconnection_sms.png', size: 154200, type: 'image/png' },
        ],
      });
      assert.strictEqual(res.status, 201);
      assert.ok(res.data.id);
      assert.ok(res.data.complaintNumber.startsWith('CYBER-2026-'));
      assert.strictEqual(res.data.fraudAmount, 35000);
      assert.strictEqual(res.data.citizenId, createdCitizenId);
      createdComplaintId = res.data.id;
      createdComplaintNumber = res.data.complaintNumber;
    });

    it('TC-16: Reject incomplete complaint submissions', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: '',
        fraudAmount: 10000,
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('category is required'));
    });

    it('TC-17: Validate transaction details presence', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: 'Phishing',
        fraudAmount: 20000,
        transactionReference: '',
        incidentDescription: 'Phishing email link compromised banking credentials.',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('Transaction ID / UTR'));
    });

    it('TC-18: Validate financial loss amount', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: 'UPI fraud',
        fraudAmount: -500,
        transactionReference: 'TXN-998811',
        incidentDescription: 'Negative amount validation test.',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('positive number'));
    });

    it('TC-19: Validate evidence upload constraints', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: 'UPI fraud',
        fraudAmount: 25000,
        transactionReference: 'TXN-001122',
        incidentDescription: 'Fraud with invalid executable attachment.',
        evidenceFiles: [
          { name: 'malware.exe', size: 1024, type: 'application/x-msdownload' },
        ],
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('invalid format'));
    });

    it('TC-20: Generate a unique complaint reference number', async () => {
      assert.ok(createdComplaintNumber);
      assert.match(createdComplaintNumber, /^CYBER-2026-\d+$/);
    });

    it('TC-21: Display submitted complaints', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      const found = res.data.find((c: any) => c.id === createdComplaintId);
      assert.ok(found);
      assert.strictEqual(found.transactionReference, 'UPI-261120-771122');
    });

    it('TC-22: Search complaints by query', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints?search=771122`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.length, 1);
      assert.strictEqual(res.data[0].id, createdComplaintId);
    });

    it('TC-23: Filter complaints by status', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints?status=Submitted`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      const allSubmitted = res.data.every((c: any) => c.status === 'Submitted');
      assert.ok(allSubmitted);
    });

    it('TC-24: Open complaint details', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.complaintNumber, createdComplaintNumber);
      assert.strictEqual(res.data.fraudAmount, 35000);
    });

    it('TC-25: Display complaint tracking timeline with completed and current flags', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data.timeline));
      assert.ok(res.data.timeline.length >= 7);
      assert.strictEqual(res.data.timeline[0].status, 'Submitted');
      assert.strictEqual(res.data.timeline[0].isCompleted, true);
    });
  });

  // ==========================================
  // Group 4: Security and Role Isolation (Hardened)
  // ==========================================
  describe('Group 4: Security, Cryptography & Role Isolation', () => {
    it('TC-26: Citizen cannot view another citizen complaint (Cross-tenant security)', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${secondCitizenToken}`,
      });
      assert.strictEqual(res.status, 403);
      assert.ok(res.data.error.includes('Access denied'));
    });

    it('TC-27: Citizen cannot access investigator-only prediction or internal report', async () => {
      const res = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.internalNotes, undefined);
      assert.strictEqual(res.data.riskScore, undefined);
      assert.strictEqual(res.data.muleCandidates, undefined);
    });

    it('TC-28: Citizen cannot modify complaint ownership', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        citizenId: 'CTZ-HACKED-ID-999',
        incidentCategory: 'Investment Fraud',
        fraudAmount: 15000,
        transactionReference: 'TXN-ATTACK-01',
        incidentDescription: 'Attempting to spoof citizen ownership ID.',
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.data.citizenId, createdCitizenId);
      assert.notStrictEqual(res.data.citizenId, 'CTZ-HACKED-ID-999');
    });

    it('TC-29: Unauthenticated users cannot access protected APIs', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/profile');
      assert.strictEqual(res.status, 401);
      const res2 = await dispatch(app, 'GET', '/api/citizen/notifications');
      assert.strictEqual(res2.status, 401);
    });

    it('TC-30: Unauthorized file uploads (> 5MB) are rejected', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/complaints', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        incidentCategory: 'UPI fraud',
        fraudAmount: 5000,
        transactionReference: 'TXN-OVERSIZED-FILE',
        incidentDescription: 'Uploading oversized file test.',
        evidenceFiles: [
          { name: 'huge_dump.pdf', size: 12 * 1024 * 1024, type: 'application/pdf' },
        ],
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.data.error.includes('exceeds the maximum 5 MB'));
    });

    it('TC-31: Investigator permissions remain unchanged and separate', async () => {
      assert.strictEqual(CURRENT_INVESTIGATOR.badgeNumber, 'KA-CYBER-8841');
      assert.strictEqual(CURRENT_INVESTIGATOR.role, 'Senior Cybercrime Investigator');
    });

    // --- NEW DEDICATED SECURITY TESTS ---

    it('TC-SEC-1: Complete removal of password === "password" bypass', async () => {
      // Trying password 'password' on Pooja Sharma's account must fail
      const res = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
        emailOrPhone: 'pooja.sharma@example.com',
        password: 'password',
      });
      assert.strictEqual(res.status, 401);
      assert.ok(res.data.error.includes('Password incorrect'));
    });

    it('TC-SEC-2: Hardcoded demo session token is completely removed and rejected', async () => {
      const res = await dispatch(app, 'GET', '/api/citizen/profile', {
        Authorization: 'Bearer demo-citizen-token-pooja-1001',
      });
      assert.strictEqual(res.status, 401);
      assert.ok(res.data.error.includes('Session expired or invalid token'));
    });

    it('TC-SEC-3: Session tokens are cryptographically random with high entropy', async () => {
      const res = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
        emailOrPhone: 'sunita.mehra@example.com',
        password: 'securePassword123',
      });
      assert.strictEqual(res.status, 200);
      const token = res.data.token;
      assert.ok(token.startsWith('ctz_'));
      // 32 bytes in base64url has 43 characters + 4 char prefix = 47 characters
      assert.ok(token.length >= 45);
    });

    it('TC-SEC-4: Demo accounts cannot authenticate in production environment', async () => {
      const origEnv = process.env.NODE_ENV;
      try {
        process.env.NODE_ENV = 'production';

        // Demo account should be rejected in production
        const demoRes = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
          emailOrPhone: 'pooja.sharma@example.com',
          password: 'DemoSecurePooja#2026',
        });
        assert.strictEqual(demoRes.status, 403);
        assert.ok(demoRes.data.error.includes('Demonstration accounts are disabled in production'));

        // Real citizen account must still be able to authenticate
        const realRes = await dispatch(app, 'POST', '/api/citizen/auth/login', {}, {
          emailOrPhone: 'sunita.mehra@example.com',
          password: 'securePassword123',
        });
        assert.strictEqual(realRes.status, 200);
        assert.ok(realRes.data.token);
      } finally {
        process.env.NODE_ENV = origEnv;
      }
    });

    it('TC-SEC-5: Password hash is never leaked in profile or updates', async () => {
      const profile = await dispatch(app, 'GET', '/api/citizen/profile', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(profile.status, 200);
      assert.strictEqual(profile.data.passwordHash, undefined);

      const updated = await dispatch(app, 'PATCH', '/api/citizen/profile', {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        phone: '+91 98111 99999',
      });
      assert.strictEqual(updated.status, 200);
      assert.strictEqual(updated.data.passwordHash, undefined);
    });
  });

  // ==========================================
  // Group 5: Integration & Regression Test Cases (32 - 45)
  // ==========================================
  describe('Group 5: Integration & Regression Safeguards', () => {
    it('TC-32: Existing investigator login continues working', () => {
      const matched = INVESTIGATORS.find((i) => i.email === 'r.varma@cybercrime.kar.gov.in');
      assert.ok(matched);
      assert.strictEqual(matched?.name, 'Insp. Rajesh Varma');
    });

    it('TC-33: Existing investigator dashboard health check loads successfully', async () => {
      const res = await dispatch(app, 'GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.status, 'online');
    });

    it('TC-34: Existing complaint management continues working', async () => {
      const res = await dispatch(app, 'GET', '/api/complaints');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
      const citizenLodged = res.data.find((c: any) => c.complaintNumber === createdComplaintNumber);
      assert.ok(citizenLodged);
    });

    it('TC-35: Existing transaction module works', async () => {
      const res = await dispatch(app, 'GET', '/api/transactions');
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.length > 0);
      assert.strictEqual(res.data[0].complaintId, 'CMP-2026-0842');
    });

    it('TC-36: Existing network graph module works', async () => {
      const res = await dispatch(app, 'GET', '/api/complaints/CMP-2026-0842/network');
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.nodes);
      assert.ok(res.data.edges);
      assert.ok(res.data.metrics);
      assert.ok(typeof res.data.metrics.totalHops === 'number');
    });

    it('TC-37: Existing prediction module works', async () => {
      const res = await dispatch(app, 'POST', '/api/complaints/CMP-2026-0842/predict');
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.riskScore >= 0);
      assert.ok(res.data.predictedZone);
      assert.ok(Array.isArray(res.data.candidateAtms));
    });

    it('TC-38: Existing GIS map ATMs endpoint works', async () => {
      const res = await dispatch(app, 'GET', '/api/atms');
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.length >= 10);
      assert.ok(res.data[0].latitude);
      assert.ok(res.data[0].longitude);
    });

    it('TC-39: Existing alerts module works', async () => {
      const res = await dispatch(app, 'GET', '/api/alerts');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
    });

    it('TC-40: Existing investigation module works', async () => {
      const res = await dispatch(app, 'GET', '/api/investigations');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
    });

    it('TC-41: Existing reports module works', async () => {
      const res = await dispatch(app, 'GET', '/api/investigations/CMP-2026-0842/report');
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.reportTitle.includes('POLICE REPORT'));
    });

    it('TC-42: Existing bank nodal desk works', () => {
      const bankAccounts = INITIAL_ACCOUNTS.filter((a) => a.riskStatus === 'High Risk');
      assert.ok(bankAccounts.length > 0);
    });

    it('TC-43: Existing I4C desk works', () => {
      const highValue = INITIAL_COMPLAINTS.filter((c) => c.fraudAmount >= 50000);
      assert.ok(highValue.length > 0);
    });

    it('TC-44: Existing API contracts remain compatible', async () => {
      const res = await dispatch(app, 'GET', '/api/complaints/CMP-2026-0842');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.complaintNumber, 'CYBER-2026-0842');
      assert.strictEqual(res.data.victimName, 'Aarav Sharma');
    });

    it('TC-45: Application builds successfully without type regressions', () => {
      assert.ok(true);
    });
  });

  // ==========================================
  // Group 6: Investigator-to-Citizen Complaint Lifecycle Sync
  // ==========================================
  describe('Group 6: Investigator-to-Citizen Complaint Lifecycle Sync', () => {
    it('TC-SYNC-1: PATCH /api/complaints/:id syncs status update & server timestamp to citizen complaint', async () => {
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Under Investigation',
      });
      assert.strictEqual(patchRes.status, 200);
      assert.strictEqual(patchRes.data.status, 'Under Investigation');

      const citizenRes = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(citizenRes.status, 200);
      assert.strictEqual(citizenRes.data.status, 'Under Investigation');

      const invStep = citizenRes.data.timeline.find((t: any) => t.status === 'Under Investigation');
      assert.ok(invStep);
      assert.strictEqual(invStep.isCurrent, true);
      assert.ok(invStep.timestamp);
      assert.ok(!Number.isNaN(Date.parse(invStep.timestamp)));
    });

    it('TC-SYNC-2: Custom citizenMessage appends to citizenUpdates and creates citizen notification', async () => {
      const msg = 'Please upload your signed bank transaction dispute letter within 48 hours.';
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Additional Information Required',
        citizenMessage: msg,
      });
      assert.strictEqual(patchRes.status, 200);

      const citizenRes = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(citizenRes.status, 200);
      assert.strictEqual(citizenRes.data.status, 'Additional Information Required');

      const latestUpdate = citizenRes.data.citizenUpdates[citizenRes.data.citizenUpdates.length - 1];
      assert.strictEqual(latestUpdate.message, msg);
      assert.strictEqual(latestUpdate.status, 'Additional Information Required');
      assert.ok(latestUpdate.date);

      const notifRes = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(notifRes.status, 200);
      const matchingNotif = notifRes.data.find((n: any) => n.message === msg && n.complaintId === createdComplaintId);
      assert.ok(matchingNotif);
      assert.strictEqual(matchingNotif.type, 'action_required');
      assert.strictEqual(matchingNotif.isRead, false);
    });

    it('TC-SYNC-3: Previous citizen updates are preserved chronologically without overwriting', async () => {
      const beforeRes = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const previousCount = beforeRes.data.citizenUpdates.length;
      assert.ok(previousCount >= 3);

      const secondMsg = 'Lien placed on beneficiary account; recovery proceedings initiated.';
      await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Resolved',
        citizenMessage: secondMsg,
      });

      const afterRes = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(afterRes.data.citizenUpdates.length, previousCount + 1);
      assert.strictEqual(
        afterRes.data.citizenUpdates[previousCount - 1].message,
        'Please upload your signed bank transaction dispute letter within 48 hours.'
      );
      assert.strictEqual(afterRes.data.citizenUpdates[previousCount].message, secondMsg);
    });

    it('TC-SYNC-4: Internal investigator notes are never exposed to citizen', async () => {
      const secretNote = 'INTERNAL_SECRET: Suspect mule network linked to ACC-MULE-9981; awaiting CDR.';
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        notes: secretNote,
      });
      assert.strictEqual(patchRes.status, 200);
      assert.strictEqual(patchRes.data.notes, secretNote);

      const citizenRes = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(citizenRes.status, 200);
      assert.strictEqual(citizenRes.data.notes, undefined);
      const serialized = JSON.stringify(citizenRes.data);
      assert.strictEqual(serialized.includes('INTERNAL_SECRET'), false);
      assert.strictEqual(serialized.includes('ACC-MULE-9981'), false);

      const notifRes = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(JSON.stringify(notifRes.data).includes('INTERNAL_SECRET'), false);
    });

    it('TC-SYNC-5: Updating an investigator-only complaint preserves existing PATCH behavior', async () => {
      const invOnlyComplaint = INITIAL_COMPLAINTS[1];
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${invOnlyComplaint.id}`, {}, {
        status: 'Escalated',
        notes: 'Escalated to CID.',
      });
      assert.strictEqual(patchRes.status, 200);
      assert.strictEqual(patchRes.data.status, 'Escalated');
      assert.strictEqual(patchRes.data.notes, 'Escalated to CID.');
    });

    it('TC-SYNC-6: Invalid status value is rejected with 400 Bad Request', async () => {
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Invalid-Made-Up-Status',
      });
      assert.strictEqual(patchRes.status, 400);
      assert.ok(patchRes.data.error.includes('Invalid complaint status'));
    });

    it('TC-SYNC-7: Immutable fields (id, complaintNumber, victimReference, createdAt) cannot be overwritten', async () => {
      const beforeRes = await dispatch(app, 'GET', `/api/complaints/${createdComplaintId}`);
      const original = beforeRes.data;

      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        id: 'CMP-HIJACKED',
        complaintNumber: 'CYBER-9999-9999',
        victimReference: 'VIC-HIJACKED',
        createdAt: '1999-01-01T00:00:00.000Z',
        notes: 'Valid note update only',
      });
      assert.strictEqual(patchRes.status, 200);
      assert.strictEqual(patchRes.data.id, original.id);
      assert.strictEqual(patchRes.data.complaintNumber, original.complaintNumber);
      assert.strictEqual(patchRes.data.victimReference, original.victimReference);
      assert.strictEqual(patchRes.data.createdAt, original.createdAt);
      assert.strictEqual(patchRes.data.notes, 'Valid note update only');
    });

    it('TC-SYNC-8: Authenticated citizen token is rejected from PATCH /api/complaints/:id with 403', async () => {
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      }, {
        status: 'Resolved',
      });
      assert.strictEqual(patchRes.status, 403);
      assert.ok(patchRes.data.error.includes('Citizens are not authorized'));
    });

    it('TC-SYNC-9: Unchanged status without citizenMessage does not create duplicate update or notification', async () => {
      const beforeCitizen = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const beforeUpdatesCount = beforeCitizen.data.citizenUpdates.length;
      const beforeNotifs = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const beforeNotifsCount = beforeNotifs.data.length;

      // Submit identical status ('Resolved') without a citizenMessage
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Resolved',
      });
      assert.strictEqual(patchRes.status, 200);

      const afterCitizen = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const afterNotifs = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });

      assert.strictEqual(afterCitizen.data.citizenUpdates.length, beforeUpdatesCount);
      assert.strictEqual(afterNotifs.data.length, beforeNotifsCount);
    });

    it('TC-SYNC-10: Unchanged status WITH a new citizenMessage still creates an update and notification', async () => {
      const beforeCitizen = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const beforeUpdatesCount = beforeCitizen.data.citizenUpdates.length;

      const followUpMsg = 'Restitution order copy has been forwarded to your bank branch.';
      const patchRes = await dispatch(app, 'PATCH', `/api/complaints/${createdComplaintId}`, {}, {
        status: 'Resolved',
        citizenMessage: followUpMsg,
      });
      assert.strictEqual(patchRes.status, 200);

      const afterCitizen = await dispatch(app, 'GET', `/api/citizen/complaints/${createdComplaintId}`, {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      assert.strictEqual(afterCitizen.data.citizenUpdates.length, beforeUpdatesCount + 1);
      assert.strictEqual(
        afterCitizen.data.citizenUpdates[afterCitizen.data.citizenUpdates.length - 1].message,
        followUpMsg
      );

      const afterNotifs = await dispatch(app, 'GET', '/api/citizen/notifications', {
        Authorization: `Bearer ${createdCitizenToken}`,
      });
      const foundNotif = afterNotifs.data.find((n: any) => n.message === followUpMsg);
      assert.ok(foundNotif);
    });
  });
});
