import {
  AIRecommendation,
  AuditEvent,
  AuditEventType,
  CaseDetail,
  CasePriority,
  CaseStatus,
  CaseSummary,
  Extraction,
  ID,
  ISODateTimeString,
  RecommendationCategory,
  UserRole,
} from './type';

// Deterministic pseudo-random number generator (seeded for reproducibility)
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  pick<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)];
  }
}

// Helpers
const now = new Date();

function toISO(offsetMinutes: number): ISODateTimeString {
  return new Date(now.getTime() + offsetMinutes * 60_000).toISOString();
}

function makeAuditEvent(params: {
  id: ID;
  caseId: ID;
  type: AuditEventType;
  summary: string;
  details?: string;
  actorId?: string;
  actorRole?: UserRole;
  minutesAgo?: number;
}): AuditEvent {
  return {
    id: params.id,
    caseId: params.caseId,
    type: params.type,
    summary: params.summary,
    details: params.details,
    actorId: params.actorId ?? 'system',
    actorRole: params.actorRole ?? 'SYSTEM',
    timestamp: params.minutesAgo
      ? toISO(-params.minutesAgo)
      : new Date().toISOString(),
  };
}

function makeExtraction(params: {
  id: ID;
  label: string;
  value: string;
  confidence: number;
  source?: Extraction['source'];
  fieldPath?: string;
  page?: number;
}): Extraction {
  return {
    id: params.id,
    label: params.label,
    value: params.value,
    confidence: params.confidence,
    source: params.source ?? 'OCR',
    fieldPath: params.fieldPath,
    page: params.page,
  };
}

function makeRecommendation(params: {
  id: ID;
  caseId: ID;
  category: RecommendationCategory;
  title: string;
  description: string;
  confidence: number;
  suggestedAction?: string;
  isApplied?: boolean;
  appliedBy?: string;
  appliedAtMinutesAgo?: number;
}): AIRecommendation {
  const isApplied = params.isApplied ?? false;
  return {
    id: params.id,
    caseId: params.caseId,
    createdAt: toISO(-20),
    category: params.category,
    title: params.title,
    description: params.description,
    confidence: params.confidence,
    suggestedAction: params.suggestedAction,
    isApplied,
    appliedBy: isApplied ? params.appliedBy ?? 'reviewer-1' : undefined,
    appliedAt:
      isApplied && params.appliedAtMinutesAgo !== undefined
        ? toISO(-params.appliedAtMinutesAgo)
        : undefined,
  };
}

// Synthetic data pools
const SPECIALTIES = [
  'Cardiology',
  'Orthopedics',
  'Neurology',
  'Oncology',
  'Rheumatology',
  'Dermatology',
  'Gastroenterology',
  'Pulmonology',
  'Endocrinology',
  'Urology',
  'Ophthalmology',
  'Psychiatry',
  'Radiology',
  'General Surgery',
  'Internal Medicine',
];

const FIRST_NAMES = [
  'Alex',
  'Blake',
  'Casey',
  'Dakota',
  'Emery',
  'Finley',
  'Gray',
  'Harper',
  'Jordan',
  'Kai',
  'Logan',
  'Morgan',
  'Parker',
  'Quinn',
  'Riley',
  'Sage',
  'Taylor',
  'Val',
  'Winter',
  'Zion',
];

const LAST_NAMES = [
  'Anderson',
  'Brown',
  'Chen',
  'Davis',
  'Evans',
  'Foster',
  'Garcia',
  'Harris',
  'Jackson',
  'Kim',
  'Lee',
  'Martinez',
  'Nguyen',
  'Patel',
  'Robinson',
  'Singh',
  'Thompson',
  'White',
  'Williams',
  'Young',
];

const STATUSES: CaseStatus[] = [
  'NEW',
  'IN_REVIEW',
  'NEEDS_INFO',
  'APPROVED',
  'DENIED',
  'CLOSED',
];

const PRIORITIES: CasePriority[] = ['LOW', 'MEDIUM', 'HIGH'];

const REVIEWERS = [
  'reviewer-1',
  'reviewer-2',
  'reviewer-3',
  'reviewer-4',
  'reviewer-5',
];

const DIAGNOSES = [
  'Hypertension',
  'Type 2 Diabetes',
  'Chronic back pain',
  'Migraine',
  'Asthma',
  'Arthritis',
  'Depression',
  'Anxiety',
  'Sleep apnea',
  'GERD',
];

const PROCEDURES = [
  'MRI',
  'CT scan',
  'Physical therapy',
  'Surgery',
  'Biopsy',
  'Endoscopy',
  'Colonoscopy',
  'Echocardiogram',
  'Stress test',
  'Blood work',
];

// Synthetic case data
const cases: CaseDetail[] = [];

function generatePatientName(rng: SeededRandom): string {
  const firstName = rng.pick(FIRST_NAMES);
  const lastName = rng.pick(LAST_NAMES);
  return `${firstName} ${lastName}`;
}

function generatePatientId(index: number): string {
  return `PAT-${String(index).padStart(6, '0')}`;
}

function generateCaseId(index: number): ID {
  return `PA-${10001 + index}`;
}

function seedCases() {
  if (cases.length > 0) return;

  const TOTAL_CASES = 750; // Between 500-1000
  const rng = new SeededRandom(12345); // Fixed seed for determinism

  // Generate one detailed case (PA-10001) with full structure
  const detailedCaseId: ID = 'PA-10001';
  const detailedCase: CaseDetail = {
    id: detailedCaseId,
    patientId: 'PAT-000001',
    patientName: 'Alex Anderson',
    dateOfBirth: '1985-03-15',
    primaryDiagnosis: 'Chronic back pain',
    receivedAt: toISO(-1440), // 24 hours ago
    updatedAt: toISO(-60), // 1 hour ago
    status: 'IN_REVIEW' as CaseStatus,
    priority: 'HIGH' as CasePriority,
    specialty: 'Orthopedics',
    assignedTo: 'reviewer-1',
    hasAlerts: true,
    notes: 'Patient reports persistent lower back pain for 6 months. Previous conservative treatment attempted.',
    documents: [
      {
        id: 'DOC-PA10001-001' as ID,
        title: 'Clinical Assessment Report.pdf',
        pages: 8,
      },
      {
        id: 'DOC-PA10001-002' as ID,
        title: 'Imaging Results.pdf',
        pages: 3,
      },
      {
        id: 'DOC-PA10001-003' as ID,
        title: 'Physical Therapy Notes.pdf',
        pages: 5,
      },
    ],
    extractions: [
      makeExtraction({
        id: 'EXT-PA10001-001',
        label: 'Primary Diagnosis',
        value: 'Chronic back pain',
        confidence: 0.94,
        source: 'NLP',
        fieldPath: 'diagnosis.primary',
        page: 2,
      }),
      makeExtraction({
        id: 'EXT-PA10001-002',
        label: 'Requested Procedure',
        value: 'MRI Lumbar Spine',
        confidence: 0.89,
        source: 'OCR',
        fieldPath: 'procedure.requested',
        page: 1,
      }),
      makeExtraction({
        id: 'EXT-PA10001-003',
        label: 'Symptom Duration',
        value: '6 months',
        confidence: 0.87,
        source: 'NLP',
        fieldPath: 'clinical.duration',
        page: 2,
      }),
      makeExtraction({
        id: 'EXT-PA10001-004',
        label: 'Previous Treatment',
        value: 'Physical therapy, NSAIDs',
        confidence: 0.82,
        source: 'OCR',
        fieldPath: 'history.treatment',
        page: 3,
      }),
      makeExtraction({
        id: 'EXT-PA10001-005',
        label: 'Patient Age',
        value: '39',
        confidence: 0.96,
        source: 'OCR',
        fieldPath: 'patient.age',
        page: 1,
      }),
    ],
    aiRecommendations: [
      makeRecommendation({
        id: 'REC-PA10001-001',
        caseId: detailedCaseId,
        category: 'CLINICAL_REVIEW',
        title: 'Meets imaging criteria',
        description:
          'Patient has documented 6-month history of persistent symptoms with failed conservative therapy. Meets guideline criteria for advanced imaging.',
        confidence: 0.88,
        suggestedAction: 'APPROVE',
        isApplied: false,
      }),
    ],
    auditTrail: [], // Empty audit trail as requested
  };

  cases.push(detailedCase);

  // Generate remaining cases (summaries only, details generated on-demand)
  for (let i = 1; i < TOTAL_CASES; i++) {
    const caseId = generateCaseId(i);
    const patientId = generatePatientId(i + 1);
    const patientName = generatePatientName(rng);
    const status = rng.pick(STATUSES);
    const priority = rng.pick(PRIORITIES);
    const specialty = rng.pick(SPECIALTIES);
    const assignedTo =
      status === 'NEW' ? undefined : rng.pick(REVIEWERS);
    const hasAlerts = rng.next() < 0.15; // 15% have alerts

    // Randomize timestamps (within last 30 days)
    const daysAgo = rng.nextInt(0, 30);
    const hoursAgo = rng.nextInt(0, 23);
    const minutesAgo = rng.nextInt(0, 59);
    const receivedAt = toISO(-(daysAgo * 24 * 60 + hoursAgo * 60 + minutesAgo));
    const updatedAt = toISO(-rng.nextInt(0, daysAgo * 24 * 60));

    const caseSummary: CaseDetail = {
      id: caseId,
      patientId,
      patientName,
      receivedAt,
      updatedAt,
      status,
      priority,
      specialty,
      assignedTo,
      hasAlerts,
      // Minimal detail fields for summary cases
      documents: [],
      extractions: [],
      aiRecommendations: [],
      auditTrail: [],
    };

    cases.push(caseSummary);
  }
}

seedCases();

export function getCaseSummaries(): CaseSummary[] {
  return cases.map((c) => ({
    id: c.id,
    patientId: c.patientId,
    patientName: c.patientName,
    receivedAt: c.receivedAt,
    updatedAt: c.updatedAt,
    status: c.status,
    priority: c.priority,
    specialty: c.specialty,
    assignedTo: c.assignedTo,
    hasAlerts: c.hasAlerts,
  }));
}

export function getCaseById(id: ID): CaseDetail | undefined {
  const found = cases.find((c) => c.id === id);
  if (!found) return undefined;

  // If it's a summary case (no details), generate minimal details on-demand
  if (found.documents.length === 0 && found.extractions.length === 0) {
    const rng = new SeededRandom(
      parseInt(id.replace('PA-', '')) || 0,
    );
    const hasDetails = rng.next() < 0.3; // 30% chance of having details

    if (hasDetails) {
      const numDocs = rng.nextInt(1, 3);
      const numExtractions = rng.nextInt(2, 5);
      const hasRecommendation = rng.next() < 0.6;

      // Update the case in-place so changes persist
      found.dateOfBirth = `19${rng.nextInt(60, 99)}-${String(rng.nextInt(1, 12)).padStart(2, '0')}-${String(rng.nextInt(1, 28)).padStart(2, '0')}`;
      found.primaryDiagnosis = rng.pick(DIAGNOSES);
      found.notes = rng.next() < 0.5
        ? `Case notes: ${rng.pick(['Routine review', 'Follow-up required', 'Additional documentation needed', 'Standard processing'])}`
        : undefined;
      found.documents = Array.from({ length: numDocs }, (_, idx) => ({
        id: `DOC-${id}-${String(idx + 1).padStart(3, '0')}` as ID,
        title: `${rng.pick(['Clinical', 'Imaging', 'Lab', 'Progress'])} Report ${idx + 1}.pdf`,
        pages: rng.nextInt(2, 10),
      }));
      found.extractions = Array.from({ length: numExtractions }, (_, idx) =>
        makeExtraction({
          id: `EXT-${id}-${String(idx + 1).padStart(3, '0')}`,
          label: rng.pick([
            'Primary Diagnosis',
            'Requested Procedure',
            'Symptom Duration',
            'Previous Treatment',
            'Patient Age',
            'Insurance ID',
            'Provider Name',
          ]),
          value: rng.pick(PROCEDURES),
          confidence: rng.nextFloat(0.75, 0.98),
          source: rng.pick(['OCR', 'NLP', 'MANUAL']),
          fieldPath: `field.${idx + 1}`,
          page: rng.nextInt(1, 5),
        }),
      );
      found.aiRecommendations = hasRecommendation
        ? [
            makeRecommendation({
              id: `REC-${id}-001`,
              caseId: id,
              category: rng.pick([
                'CLINICAL_REVIEW',
                'CODING_REVIEW',
                'DOCUMENTATION',
                'RISK_FLAG',
                'WORKFLOW',
              ]),
              title: rng.pick([
                'Meets criteria',
                'Needs clarification',
                'Documentation review',
                'Risk assessment',
              ]),
              description: `AI analysis suggests ${rng.pick(['approval', 'further review', 'additional documentation'])} may be appropriate.`,
              confidence: rng.nextFloat(0.70, 0.95),
              suggestedAction: rng.pick(['APPROVE', 'DENY', 'REQUEST_INFO']),
              isApplied: rng.next() < 0.2,
            }),
          ]
        : [];
      found.auditTrail = [];
    }
  }

  return found;
}

// Update extraction field value
export function updateExtraction(
  caseId: ID,
  fieldId: ID,
  updates: {
    value?: string;
    confidence?: number;
    source?: 'OCR' | 'NLP' | 'MANUAL';
  },
): Extraction | undefined {
  const caseDetail = getCaseById(caseId);
  if (!caseDetail) return undefined;

  const extraction = caseDetail.extractions.find((ext) => ext.id === fieldId);
  if (!extraction) return undefined;

  if (updates.value !== undefined) {
    extraction.value = String(updates.value);
  }
  if (updates.confidence !== undefined) {
    extraction.confidence = Math.max(0, Math.min(1, Number(updates.confidence)));
  }
  if (
    updates.source !== undefined &&
    ['OCR', 'NLP', 'MANUAL'].includes(updates.source)
  ) {
    extraction.source = updates.source;
  }

  caseDetail.updatedAt = new Date().toISOString();
  return extraction;
}

// Update case decision (status)
export function updateCaseDecision(
  caseId: ID,
  status: CaseStatus,
  reason?: string,
): CaseDetail | undefined {
  const caseDetail = getCaseById(caseId);
  if (!caseDetail) return undefined;

  caseDetail.status = status;
  caseDetail.updatedAt = new Date().toISOString();

  if (reason) {
    caseDetail.notes = caseDetail.notes
      ? `${caseDetail.notes}\n\nDecision: ${reason}`
      : `Decision: ${reason}`;
  }

  return caseDetail;
}
