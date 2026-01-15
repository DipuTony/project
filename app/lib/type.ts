// Basic primitive aliases to keep things readable
export type ID = string;
export type ISODateTimeString = string;

// Core enums/unions
export type CaseStatus =
  | 'NEW'
  | 'IN_REVIEW'
  | 'NEEDS_INFO'
  | 'APPROVED'
  | 'DENIED'
  | 'CLOSED';

export type CasePriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type UserRole = 'VIEWER' | 'REVIEWER' | 'ADMIN' | 'SYSTEM';

// Extraction (AI/OCR field)
export interface Extraction {
  id: ID;
  label: string;
  value: string;
  confidence: number; // 0–1
  source: 'OCR' | 'NLP' | 'MANUAL';
  fieldPath?: string; // e.g. "patient.dob"
  page?: number;
}

// Case summary (for queue/list view)
export interface CaseSummary {
  id: ID;
  patientId: string;
  patientName: string;
  receivedAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  status: CaseStatus;
  priority: CasePriority;
  specialty: string;
  assignedTo?: string; // user id
  hasAlerts: boolean;
}

// Audit trail
export type AuditEventType =
  | 'CASE_CREATED'
  | 'STATUS_CHANGED'
  | 'FIELD_EDITED'
  | 'NOTE_ADDED'
  | 'ASSIGNMENT_CHANGED'
  | 'RECOMMENDATION_APPLIED'
  | 'SYSTEM_UPDATE';

export interface AuditEvent {
  id: ID;
  caseId: ID;
  type: AuditEventType;
  actorId: string;
  actorRole: UserRole;
  timestamp: ISODateTimeString;
  summary: string;
  details?: string;
}

// AI recommendation
export type RecommendationCategory =
  | 'CLINICAL_REVIEW'
  | 'CODING_REVIEW'
  | 'DOCUMENTATION'
  | 'RISK_FLAG'
  | 'WORKFLOW';

export interface AIRecommendation {
  id: ID;
  caseId: ID;
  createdAt: ISODateTimeString;
  category: RecommendationCategory;
  title: string;
  description: string;
  confidence: number; // 0–1
  suggestedAction?: string;
  isApplied: boolean;
  appliedAt?: ISODateTimeString;
  appliedBy?: string;
}

// Case detail (detail view)
export interface CaseDetail extends CaseSummary {
  dateOfBirth?: string;
  primaryDiagnosis?: string;
  notes?: string;
  documents: { id: ID; title: string; pages: number }[];
  extractions: Extraction[];
  aiRecommendations: AIRecommendation[];
  auditTrail: AuditEvent[];
}
