export type CitizenRole = 'Citizen';

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Citizen';
  aadhaarLast4?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  createdAt: string;
}

export type CitizenComplaintStatus =
  | 'Submitted'
  | 'Received'
  | 'Under Review'
  | 'Assigned'
  | 'Under Investigation'
  | 'Additional Information Required'
  | 'Resolved'
  | 'Closed';

export interface CitizenTimelineStep {
  status: CitizenComplaintStatus;
  label: string;
  description: string;
  timestamp?: string;
  isCurrent?: boolean;
  isCompleted?: boolean;
}

export interface CitizenEvidenceFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface CitizenComplaint {
  id: string;
  complaintNumber: string;
  citizenId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  incidentCategory: string;
  incidentDate: string;
  incidentTime: string;
  incidentDescription: string;
  fraudAmount: number;
  transactionReference: string;
  bankName: string;
  suspectedFraudMethod: string;
  status: CitizenComplaintStatus;
  incidentLocation?: string;
  evidenceFiles: CitizenEvidenceFile[];
  timeline: CitizenTimelineStep[];
  citizenUpdates: {
    id: string;
    date: string;
    title: string;
    message: string;
    status: CitizenComplaintStatus;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface CitizenNotification {
  id: string;
  citizenId: string;
  complaintId?: string;
  complaintNumber?: string;
  title: string;
  message: string;
  type: 'status_change' | 'submission_success' | 'action_required' | 'resolved' | 'general';
  isRead: boolean;
  createdAt: string;
}

export interface CitizenStats {
  total: number;
  underReview: number;
  underInvestigation: number;
  resolved: number;
}
