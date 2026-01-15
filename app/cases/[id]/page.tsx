'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { CaseDetail, Extraction, AIRecommendation, CaseStatus, AuditEvent } from '@/app/lib/type';
import DecisionSection from './DecisionSection';
import { ErrorDisplay } from '@/app/components/ErrorDisplay';
import { LoadingSpinner } from '@/app/components/LoadingSpinner';
import { parseApiError } from '@/app/lib/api-helpers';

interface PageParams {
  params: { id: string };
}

// Mock PDF viewer component
function DocumentViewer({
  documents,
  selectedDocId,
  currentPage,
  onSelectDoc,
  onPageChange,
}: {
  documents: CaseDetail['documents'];
  selectedDocId?: string;
  currentPage?: number;
  onSelectDoc: (docId: string) => void;
  onPageChange: (page: number) => void;
}) {
  if (!documents.length) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100 text-xs text-gray-500">
        No documents available
      </div>
    );
  }

  const selectedDoc = documents.find((d) => d.id === selectedDocId) || documents[0];
  const page = currentPage !== undefined ? currentPage : 1;
  const safePage = Math.max(1, Math.min(page, selectedDoc.pages));

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Document list */}
      <div className="border-b bg-gray-50 p-2 space-y-1">
        {documents.map((doc) => (
          <button
            key={doc.id}
            onClick={() => {
              onSelectDoc(doc.id);
              onPageChange(1);
            }}
            className={`w-full text-left px-3 py-2 text-xs rounded hover:bg-gray-200 ${
              selectedDocId === doc.id ? 'bg-blue-100 text-blue-700' : 'text-gray-700'
            }`}
          >
            <div className="font-medium truncate">{doc.title}</div>
            <div className="text-[11px] text-gray-500">{doc.pages} pages</div>
          </button>
        ))}
      </div>

      {/* Page navigation */}
      {selectedDoc.pages > 1 && (
        <div className="border-b bg-gray-50 px-3 py-2 flex items-center justify-between text-xs">
          <button
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            disabled={safePage === 1}
            className="px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Prev
          </button>
          <span className="text-gray-700">
            Page {safePage} of {selectedDoc.pages}
          </span>
          <button
            onClick={() => onPageChange(Math.min(selectedDoc.pages, safePage + 1))}
            disabled={safePage === selectedDoc.pages}
            className="px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      )}

      {/* PDF viewer placeholder */}
      <div className="flex-1 overflow-auto bg-gray-200 p-8">
        <div className="bg-white shadow-lg mx-auto max-w-2xl min-h-full p-8">
          <div className="space-y-4 text-sm text-gray-600">
            <div className="text-center text-gray-400 border-b pb-4">
              <div className="text-lg font-semibold mb-2">{selectedDoc.title}</div>
              <div className="text-xs">PDF Viewer Placeholder</div>
            </div>
            {Array.from({ length: selectedDoc.pages }).map((_, idx) => {
              const pageNum = idx + 1;
              const isActive = pageNum === safePage;
              return (
                <div
                  key={idx}
                  id={`page-${pageNum}`}
                  className={`border border-gray-300 bg-white p-6 min-h-[600px] flex items-center justify-center ${
                    isActive ? 'ring-2 ring-blue-500' : ''
                  }`}
                >
                  <div className="text-center text-gray-400">
                    <div className="text-xs mb-2">
                      Page {pageNum} of {selectedDoc.pages}
                      {isActive && <span className="ml-2 text-blue-600">(Current)</span>}
                    </div>
                    <div className="text-[10px]">Document content would render here</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Extraction row component with edit functionality
function ExtractionRow({
  extraction,
  docId,
  onNavigateToPage,
  onEdit,
  isSaving,
  error,
}: {
  extraction: Extraction;
  docId: string;
  onNavigateToPage: (docId: string, page: number) => void;
  onEdit: (extraction: Extraction) => void;
  isSaving?: boolean;
  error?: string | null;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(extraction.value);
  const [editConfidence, setEditConfidence] = useState(
    String(extraction.confidence * 100),
  );
  const [editSource, setEditSource] = useState(extraction.source);

  const isLowConfidence = extraction.confidence < 0.7;
  const hasPage = extraction.page != null;

  const handleSave = () => {
    onEdit({
      ...extraction,
      value: editValue,
      confidence: parseFloat(editConfidence) / 100,
      source: editSource as 'OCR' | 'NLP' | 'MANUAL',
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(extraction.value);
    setEditConfidence(String(extraction.confidence * 100));
    setEditSource(extraction.source);
    setIsEditing(false);
  };

  const handleLocationClick = () => {
    if (hasPage && extraction.page && docId) {
      onNavigateToPage(docId, extraction.page);
    }
  };

  return (
    <tr
      className={`border-b last:border-0 ${
        isLowConfidence
          ? 'bg-orange-50 hover:bg-orange-100'
          : 'hover:bg-gray-50'
      }`}
    >
      <td className="px-3 py-2 text-gray-900">{extraction.label}</td>
      <td className="px-3 py-2">
        {isEditing ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full border rounded px-2 py-1 text-xs"
            autoFocus
          />
        ) : (
          <span className="text-gray-800">{extraction.value}</span>
        )}
      </td>
      <td className="px-3 py-2">
        {isEditing ? (
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              max="100"
              value={editConfidence}
              onChange={(e) => setEditConfidence(e.target.value)}
              className="w-16 border rounded px-2 py-1 text-xs"
            />
            <span className="text-xs text-gray-500">%</span>
          </div>
        ) : (
          <span
            className={`font-medium ${
              isLowConfidence ? 'text-orange-700' : 'text-gray-700'
            }`}
          >
            {(extraction.confidence * 100).toFixed(0)}%
            {isLowConfidence && (
              <span className="ml-1 text-[10px] text-orange-600">⚠ Low</span>
            )}
          </span>
        )}
      </td>
      <td className="px-3 py-2">
        {isEditing ? (
          <select
            value={editSource}
            onChange={(e) =>
              setEditSource(e.target.value as 'OCR' | 'NLP' | 'MANUAL')
            }
            className="border rounded px-2 py-1 text-xs"
          >
            <option value="OCR">OCR</option>
            <option value="NLP">NLP</option>
            <option value="MANUAL">MANUAL</option>
          </select>
        ) : (
          <span className="text-gray-700">{extraction.source}</span>
        )}
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] ${
              hasPage
                ? 'text-blue-600 hover:underline cursor-pointer'
                : 'text-gray-500'
            }`}
            onClick={handleLocationClick}
          >
            {hasPage ? `Pg ${extraction.page}` : '—'}
            {extraction.fieldPath ? ` · ${extraction.fieldPath}` : ''}
          </span>
        </div>
      </td>
      <td className="px-3 py-2">
        {isEditing ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-2 py-1 text-[10px] bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="px-2 py-1 text-[10px] bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
            {error && (
              <div className="text-[10px] text-red-600 max-w-[200px]">
                {error}
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="px-2 py-1 text-[10px] text-blue-600 hover:bg-blue-50 rounded"
          >
            Edit
          </button>
        )}
      </td>
    </tr>
  );
}

// Extractions table component
function ExtractionsTable({
  extractions,
  documents,
  onNavigateToPage,
  onEditExtraction,
  editingFieldId,
  editError,
}: {
  extractions: Extraction[];
  documents: CaseDetail['documents'];
  onNavigateToPage: (docId: string, page: number) => void;
  onEditExtraction: (extraction: Extraction) => void;
  editingFieldId?: string | null;
  editError?: string | null;
}) {
  if (!extractions.length) {
    return (
      <p className="text-xs text-gray-500">
        No AI/OCR extractions available for this case.
      </p>
    );
  }

  // Helper to find document ID from extraction
  // Simplified: use first document as default, could be enhanced to match by extraction metadata
  const getDocIdForExtraction = (extraction: Extraction): string => {
    if (documents.length === 0) return '';
    // For now, use first document - in a real app, this would match based on extraction metadata
    return documents[0]?.id || '';
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-xs">
        <thead className="bg-gray-50 text-[11px] uppercase text-gray-500">
          <tr>
            <th className="px-3 py-2 font-medium">Field</th>
            <th className="px-3 py-2 font-medium">Value</th>
            <th className="px-3 py-2 font-medium">Confidence</th>
            <th className="px-3 py-2 font-medium">Source</th>
            <th className="px-3 py-2 font-medium">Location</th>
            <th className="px-3 py-2 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {extractions.map((ext) => (
            <ExtractionRow
              key={ext.id}
              extraction={ext}
              docId={getDocIdForExtraction(ext)}
              onNavigateToPage={onNavigateToPage}
              onEdit={onEditExtraction}
              isSaving={editingFieldId === ext.id}
              error={editingFieldId === ext.id ? editError : null}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// AI Recommendations component
function AIRecommendations({
  recommendations,
}: {
  recommendations: AIRecommendation[];
}) {
  if (!recommendations.length) {
    return (
      <p className="text-xs text-gray-500">
        No AI recommendations available for this case.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec) => (
        <div
          key={rec.id}
          className="border rounded-lg p-3 bg-white hover:shadow-sm transition-shadow"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-sm font-semibold text-gray-900">{rec.title}</h4>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                  {rec.category.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-gray-600 mb-2">{rec.description}</p>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-gray-700">
                {(rec.confidence * 100).toFixed(0)}%
              </div>
              <div className="text-[10px] text-gray-500">confidence</div>
            </div>
          </div>
          {rec.suggestedAction && (
            <div className="text-xs text-gray-600">
              Suggested: <span className="font-medium">{rec.suggestedAction}</span>
            </div>
          )}
          {rec.isApplied && (
            <div className="mt-2 text-[10px] text-green-600">
              ✓ Applied {rec.appliedAt && new Date(rec.appliedAt).toLocaleString()}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Main component
export default function CaseDetailPage({ params }: PageParams) {
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | undefined>();
  const [currentPage, setCurrentPage] = useState<number>(1);

  const fetchCaseDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/cases/${params.id}`);
      if (!response.ok) {
        const apiError = parseApiError(null, response);
        throw new Error(apiError.message);
      }
      const data = await response.json();
      setDetail(data);
      // Set first document as selected
      if (data.documents && data.documents.length > 0) {
        setSelectedDocId(data.documents[0].id);
        setCurrentPage(1);
      }
    } catch (err) {
      const apiError = parseApiError(err);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseDetail();
  }, [params.id]);

  const handleNavigateToPage = (docId: string, page: number) => {
    setSelectedDocId(docId);
    setCurrentPage(page);
    // Scroll to page element after a brief delay
    setTimeout(() => {
      const pageElement = document.getElementById(`page-${page}`);
      if (pageElement) {
        pageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const [editError, setEditError] = useState<string | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);

  const handleEditExtraction = async (extraction: Extraction) => {
    if (!detail) return;

    setEditingFieldId(extraction.id);
    setEditError(null);

    try {
      const response = await fetch(
        `/api/cases/${params.id}/extractions/${extraction.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            value: extraction.value,
            confidence: extraction.confidence,
            source: extraction.source,
          }),
        },
      );

      if (!response.ok) {
        const apiError = parseApiError(null, response);
        throw new Error(apiError.message);
      }

      // Update local state
      setDetail({
        ...detail,
        extractions: detail.extractions.map((ext) =>
          ext.id === extraction.id ? extraction : ext,
        ),
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const apiError = parseApiError(err);
      setEditError(apiError.message);
    } finally {
      setEditingFieldId(null);
    }
  };

  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  const handleDecisionSubmit = async (decision: {
    status: CaseStatus;
    reason: string;
    evidenceIds: string[];
    auditEvent: AuditEvent;
  }) => {
    if (!detail) return;

    setIsSubmittingDecision(true);
    setDecisionError(null);

    try {
      // Submit decision to API
      const response = await fetch(`/api/cases/${params.id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: decision.status,
          reason: decision.reason,
        }),
      });

      if (!response.ok) {
        const apiError = parseApiError(null, response);
        throw new Error(apiError.message);
      }

      // Update local state with new status and audit event
      setDetail({
        ...detail,
        status: decision.status,
        updatedAt: new Date().toISOString(),
        notes: detail.notes
          ? `${detail.notes}\n\n${decision.reason}`
          : decision.reason,
        auditTrail: [...detail.auditTrail, decision.auditEvent],
        // Mark recommendation as applied if it was accepted
        aiRecommendations: detail.aiRecommendations.map((rec) =>
          decision.auditEvent.type === 'RECOMMENDATION_APPLIED' &&
          rec.id === detail.aiRecommendations[0]?.id
            ? {
                ...rec,
                isApplied: true,
                appliedAt: new Date().toISOString(),
                appliedBy: 'reviewer-1',
              }
            : rec,
        ),
      });
    } catch (err) {
      const apiError = parseApiError(err);
      setDecisionError(apiError.message);
    } finally {
      setIsSubmittingDecision(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="h-screen flex items-center justify-center">
          <LoadingSpinner message="Loading case details..." size="lg" />
        </div>
      </main>
    );
  }

  // Error state
  if (error || !detail) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="h-screen flex items-center justify-center px-4">
          <div className="bg-white border rounded-lg p-6 max-w-md w-full space-y-4">
            <ErrorDisplay
              error={error || 'Case not found or no longer available.'}
              onRetry={error ? fetchCaseDetail : undefined}
              retryLabel="Retry loading case"
            />
            <Link
              href="/cases"
              className="block text-center text-xs text-blue-600 hover:text-blue-700 hover:underline"
            >
              ← Back to case queue
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Case {detail.id}</h1>
          <p className="text-xs text-gray-500">
            {detail.patientName} · {detail.patientId} ·{' '}
            {detail.primaryDiagnosis ?? 'Diagnosis not extracted'}
          </p>
        </div>
        <Link
          href="/cases"
          className="text-xs text-blue-600 hover:text-blue-700 hover:underline"
        >
          ← Back to case queue
        </Link>
      </header>

      {/* Split-pane layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left pane: Document viewer */}
        <div className="w-1/2 border-r bg-white">
          <DocumentViewer
            documents={detail.documents}
            selectedDocId={selectedDocId}
            currentPage={currentPage}
            onSelectDoc={setSelectedDocId}
            onPageChange={setCurrentPage}
          />
        </div>

        {/* Right pane: Evidence + AI output */}
        <div className="w-1/2 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* AI/OCR Extractions */}
            <section className="bg-white border rounded-lg p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">
                AI/OCR Extractions
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">
                Fields extracted from inbound clinical documents. Values are synthetic
                and held only in process memory. Low confidence fields (&lt;70%) are
                highlighted.
              </p>
              <ExtractionsTable
                extractions={detail.extractions}
                documents={detail.documents}
                onNavigateToPage={handleNavigateToPage}
                onEditExtraction={handleEditExtraction}
                editingFieldId={editingFieldId}
                editError={editError}
              />
            </section>

            {/* Decision Section */}
            <DecisionSection
              caseDetail={detail}
              onDecisionSubmit={handleDecisionSubmit}
              isSubmitting={isSubmittingDecision}
              error={decisionError}
            />

            {/* AI Recommendations */}
            <section className="bg-white border rounded-lg p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">
                AI Recommendations
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">
                AI-generated insights and suggested actions for this case.
              </p>
              <AIRecommendations recommendations={detail.aiRecommendations} />
            </section>

            {/* Case metadata */}
            <section className="bg-white border rounded-lg p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">
                Case Information
              </h2>
              <dl className="text-xs space-y-2">
                <div className="flex">
                  <dt className="w-32 text-gray-500">Status:</dt>
                  <dd className="text-gray-900">{detail.status}</dd>
                </div>
                <div className="flex">
                  <dt className="w-32 text-gray-500">Priority:</dt>
                  <dd className="text-gray-900">{detail.priority}</dd>
                </div>
                <div className="flex">
                  <dt className="w-32 text-gray-500">Specialty:</dt>
                  <dd className="text-gray-900">{detail.specialty}</dd>
                </div>
                <div className="flex">
                  <dt className="w-32 text-gray-500">Received:</dt>
                  <dd className="text-gray-900">
                    {new Date(detail.receivedAt).toLocaleString()}
                  </dd>
                </div>
                <div className="flex">
                  <dt className="w-32 text-gray-500">Last Updated:</dt>
                  <dd className="text-gray-900">
                    {new Date(detail.updatedAt).toLocaleString()}
                  </dd>
                </div>
                {detail.assignedTo && (
                  <div className="flex">
                    <dt className="w-32 text-gray-500">Assigned To:</dt>
                    <dd className="text-gray-900">{detail.assignedTo}</dd>
                  </div>
                )}
                {detail.notes && (
                  <div>
                    <dt className="text-gray-500 mb-1">Notes:</dt>
                    <dd className="text-gray-900 whitespace-pre-wrap">{detail.notes}</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
