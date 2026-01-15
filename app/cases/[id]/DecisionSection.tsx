'use client';

import { useState } from 'react';
import { CaseDetail, AIRecommendation, Extraction, CaseStatus, AuditEvent } from '@/app/lib/type';

interface DecisionSectionProps {
  caseDetail: CaseDetail;
  onDecisionSubmit: (decision: {
    status: CaseStatus;
    reason: string;
    evidenceIds: string[];
    auditEvent: AuditEvent;
  }) => void;
  isSubmitting?: boolean;
  error?: string | null;
}

// Parse rationale bullets from description
function parseRationale(description: string): string[] {
  // Split by common bullet patterns or line breaks
  const lines = description
    .split(/[•\-\n]/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return lines.length > 0 ? lines : [description];
}

// Get evidence used by recommendation (simplified - match by confidence or all high-confidence)
function getEvidenceForRecommendation(
  extractions: Extraction[],
  recommendation: AIRecommendation,
): Extraction[] {
  // Return high-confidence extractions as evidence
  // In a real system, this would be more sophisticated
  return extractions.filter((ext) => ext.confidence >= 0.8);
}

// Map suggested action to case status
function mapActionToStatus(action?: string): CaseStatus | null {
  if (!action) return null;
  const upper = action.toUpperCase();
  if (upper.includes('APPROVE')) return 'APPROVED';
  if (upper.includes('DENY') || upper.includes('DENIED')) return 'DENIED';
  if (upper.includes('INFO') || upper.includes('CLARIF')) return 'NEEDS_INFO';
  return null;
}

export default function DecisionSection({
  caseDetail,
  onDecisionSubmit,
  isSubmitting = false,
  error = null,
}: DecisionSectionProps) {
  const [selectedRecommendation, setSelectedRecommendation] = useState<
    AIRecommendation | null
  >(caseDetail.aiRecommendations[0] || null);
  const [decisionMode, setDecisionMode] = useState<'accept' | 'override' | null>(
    null,
  );
  const [overrideStatus, setOverrideStatus] = useState<CaseStatus>('APPROVED');
  const [overrideReason, setOverrideReason] = useState('');
  const [selectedEvidence, setSelectedEvidence] = useState<Set<string>>(new Set());
  const [validationError, setValidationError] = useState<string | null>(null);

  const primaryRecommendation =
    selectedRecommendation || caseDetail.aiRecommendations[0];
  const rationale = primaryRecommendation
    ? parseRationale(primaryRecommendation.description)
    : [];
  const evidence = primaryRecommendation
    ? getEvidenceForRecommendation(caseDetail.extractions, primaryRecommendation)
    : [];

  const handleAcceptRecommendation = () => {
    if (!primaryRecommendation) return;

    const status = mapActionToStatus(primaryRecommendation.suggestedAction);
    if (!status) {
      setValidationError('Unable to determine decision status from recommendation');
      return;
    }

    setValidationError(null);

    const auditEvent: AuditEvent = {
      id: `AUD-${Date.now()}`,
      caseId: caseDetail.id,
      type: 'RECOMMENDATION_APPLIED',
      actorId: 'reviewer-1', // Would come from auth context
      actorRole: 'REVIEWER',
      timestamp: new Date().toISOString(),
      summary: `Accepted AI recommendation: ${primaryRecommendation.title}`,
      details: `Applied recommendation ${primaryRecommendation.id} with ${(primaryRecommendation.confidence * 100).toFixed(0)}% confidence. Status changed to ${status}.`,
    };

    onDecisionSubmit({
      status,
      reason: `Accepted AI recommendation: ${primaryRecommendation.title}`,
      evidenceIds: evidence.map((e) => e.id),
      auditEvent,
    });

    setDecisionMode(null);
  };

  const handleOverrideDecision = () => {
    setValidationError(null);

    if (!overrideReason.trim()) {
      setValidationError('Please provide a reason for overriding the recommendation');
      return;
    }

    if (selectedEvidence.size === 0) {
      setValidationError('Please select at least one piece of evidence');
      return;
    }

    const auditEvent: AuditEvent = {
      id: `AUD-${Date.now()}`,
      caseId: caseDetail.id,
      type: 'STATUS_CHANGED',
      actorId: 'reviewer-1', // Would come from auth context
      actorRole: 'REVIEWER',
      timestamp: new Date().toISOString(),
      summary: `Decision overridden: ${overrideStatus}`,
      details: `Reviewer overrode AI recommendation. Reason: ${overrideReason}. Evidence IDs: ${Array.from(selectedEvidence).join(', ')}`,
    };

    onDecisionSubmit({
      status: overrideStatus,
      reason: overrideReason,
      evidenceIds: Array.from(selectedEvidence),
      auditEvent,
    });

    setDecisionMode(null);
    setOverrideReason('');
    setSelectedEvidence(new Set());
  };

  const toggleEvidence = (extractionId: string) => {
    const newSet = new Set(selectedEvidence);
    if (newSet.has(extractionId)) {
      newSet.delete(extractionId);
    } else {
      newSet.add(extractionId);
    }
    setSelectedEvidence(newSet);
  };

  if (!primaryRecommendation) {
    return (
      <section className="bg-white border rounded-lg p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Decision</h2>
        <p className="text-xs text-gray-500">
          No AI recommendations available for this case.
        </p>
      </section>
    );
  }

  const recommendedStatus = mapActionToStatus(primaryRecommendation.suggestedAction);

  return (
    <section className="bg-white border rounded-lg p-4 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Decision</h2>

      {/* AI Recommendation Display */}
      <div className="border rounded-lg p-3 bg-blue-50">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              {primaryRecommendation.title}
            </h3>
            <div className="text-xs text-gray-600 mb-2">
              Confidence: {(primaryRecommendation.confidence * 100).toFixed(0)}%
            </div>
          </div>
          {recommendedStatus && (
            <div
              className={`px-2 py-1 rounded text-xs font-medium ${
                recommendedStatus === 'APPROVED'
                  ? 'bg-green-100 text-green-800'
                  : recommendedStatus === 'DENIED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-orange-100 text-orange-800'
              }`}
            >
              {primaryRecommendation.suggestedAction}
            </div>
          )}
        </div>

        {/* Rationale Bullets */}
        {rationale.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-medium text-gray-700 mb-1">Rationale:</div>
            <ul className="text-xs text-gray-600 space-y-1 ml-4 list-disc">
              {rationale.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Evidence Used */}
        {evidence.length > 0 && (
          <div>
            <div className="text-xs font-medium text-gray-700 mb-1">
              Evidence Used:
            </div>
            <div className="text-xs text-gray-600 space-y-1">
              {evidence.map((ext) => (
                <div key={ext.id} className="flex items-center gap-2">
                  <span className="font-medium">{ext.label}:</span>
                  <span>{ext.value}</span>
                  <span className="text-gray-500">
                    ({(ext.confidence * 100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error Display */}
      {(error || validationError) && (
        <div className="bg-red-50 border border-red-200 rounded p-2">
          <p className="text-xs text-red-700">{error || validationError}</p>
        </div>
      )}

      {/* Decision Actions */}
      {decisionMode === null && !isSubmitting && (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setValidationError(null);
              setDecisionMode('accept');
            }}
            className="flex-1 px-4 py-2 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700"
          >
            Accept Recommendation
          </button>
          <button
            onClick={() => {
              setValidationError(null);
              setDecisionMode('override');
            }}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300"
          >
            Override Decision
          </button>
        </div>
      )}

      {/* Loading State */}
      {isSubmitting && (
        <div className="bg-blue-50 border border-blue-200 rounded p-3 text-center">
          <div className="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2" />
          <span className="text-xs text-blue-700">Submitting decision...</span>
        </div>
      )}

      {/* Accept Confirmation */}
      {decisionMode === 'accept' && (
        <div className="border rounded-lg p-3 bg-green-50 space-y-3">
          <div className="text-xs font-medium text-gray-900">
            Accept AI Recommendation?
          </div>
          <div className="text-xs text-gray-600">
            This will set the case status to{' '}
            <span className="font-medium">{recommendedStatus}</span> based on the AI
            recommendation.
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAcceptRecommendation}
              disabled={isSubmitting}
              className="px-4 py-2 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Confirm Accept'}
            </button>
            <button
              onClick={() => {
                setDecisionMode(null);
                setValidationError(null);
              }}
              disabled={isSubmitting}
              className="px-4 py-2 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Override Form */}
      {decisionMode === 'override' && (
        <div className="border rounded-lg p-3 bg-orange-50 space-y-3">
          <div className="text-xs font-medium text-gray-900">
            Override AI Recommendation
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Decision Status *
            </label>
            <select
              value={overrideStatus}
              onChange={(e) => setOverrideStatus(e.target.value as CaseStatus)}
              className="w-full border rounded px-3 py-2 text-xs"
            >
              <option value="APPROVED">Approve</option>
              <option value="DENIED">Deny</option>
              <option value="NEEDS_INFO">Needs Info</option>
              <option value="CLOSED">Close</option>
            </select>
          </div>

          {/* Reason Input */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Reason for Override *
            </label>
            <textarea
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Explain why you are overriding the AI recommendation..."
              rows={3}
              className="w-full border rounded px-3 py-2 text-xs resize-none"
            />
          </div>

          {/* Evidence Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Select Supporting Evidence * (at least one required)
            </label>
            <div className="border rounded p-2 bg-white max-h-48 overflow-y-auto space-y-2">
              {caseDetail.extractions.length === 0 ? (
                <p className="text-xs text-gray-500">No extractions available</p>
              ) : (
                caseDetail.extractions.map((ext) => (
                  <label
                    key={ext.id}
                    className="flex items-start gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEvidence.has(ext.id)}
                      onChange={() => toggleEvidence(ext.id)}
                      className="mt-0.5"
                    />
                    <div className="flex-1 text-xs">
                      <div className="font-medium text-gray-900">{ext.label}</div>
                      <div className="text-gray-600">{ext.value}</div>
                      <div className="text-gray-500">
                        {(ext.confidence * 100).toFixed(0)}% confidence · {ext.source}
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>
            {selectedEvidence.size > 0 && (
              <div className="mt-1 text-xs text-gray-600">
                {selectedEvidence.size} evidence item{selectedEvidence.size === 1 ? '' : 's'} selected
              </div>
            )}
          </div>

          {/* Submit/Cancel */}
          <div className="flex gap-2">
            <button
              onClick={handleOverrideDecision}
              disabled={
                !overrideReason.trim() ||
                selectedEvidence.size === 0 ||
                isSubmitting
              }
              className="flex-1 px-4 py-2 bg-orange-600 text-white text-xs font-medium rounded hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Override'}
            </button>
            <button
              onClick={() => {
                setDecisionMode(null);
                setOverrideReason('');
                setSelectedEvidence(new Set());
                setValidationError(null);
              }}
              disabled={isSubmitting}
              className="px-4 py-2 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
