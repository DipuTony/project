'use client';

import Link from 'next/link';
import { useMemo, useState, useCallback, useEffect } from 'react';
import { CaseStatus, CaseSummary } from '@/app/lib/type';
import { ErrorDisplay } from '@/app/components/ErrorDisplay';
import { LoadingSpinner } from '@/app/components/LoadingSpinner';
import { parseApiError } from '@/app/lib/api-helpers';

// Helper functions
function statusLabel(status: CaseStatus): string {
  switch (status) {
    case 'NEW':
      return 'New';
    case 'IN_REVIEW':
      return 'In Review';
    case 'NEEDS_INFO':
      return 'Needs Info';
    case 'APPROVED':
      return 'Approved';
    case 'DENIED':
      return 'Denied';
    case 'CLOSED':
      return 'Closed';
    default:
      return status;
  }
}

function StatusPill({ status }: { status: CaseStatus }) {
  const base =
    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium';
  const color =
    status === 'NEW'
      ? 'bg-blue-50 text-blue-700'
      : status === 'IN_REVIEW'
      ? 'bg-yellow-50 text-yellow-800'
      : status === 'NEEDS_INFO'
      ? 'bg-orange-50 text-orange-800'
      : status === 'APPROVED'
      ? 'bg-green-50 text-green-700'
      : status === 'DENIED'
      ? 'bg-red-50 text-red-700'
      : 'bg-gray-100 text-gray-700';

  return <span className={`${base} ${color}`}>{statusLabel(status)}</span>;
}

// Calculate SLA countdown (assuming 48-hour SLA from received time)
function calculateSLACountdown(receivedAt: string): string {
  const received = new Date(receivedAt).getTime();
  const now = Date.now();
  const slaHours = 48;
  const slaDeadline = received + slaHours * 60 * 60 * 1000;
  const remaining = slaDeadline - now;

  if (remaining <= 0) {
    const overdueHours = Math.floor(Math.abs(remaining) / (60 * 60 * 1000));
    return `Overdue ${overdueHours}h`;
  }

  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));

  if (hours < 1) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}

// Virtualized row component
const ROW_HEIGHT = 60;
const CONTAINER_HEIGHT = 600;

interface VirtualizedRowProps {
  item: CaseSummary;
  index: number;
  style: React.CSSProperties;
}

function VirtualizedRow({ item, style }: VirtualizedRowProps) {
  const slaCountdown = useMemo(
    () => calculateSLACountdown(item.receivedAt),
    [item.receivedAt],
  );

  return (
    <div
      style={style}
      className="border-b border-gray-200 hover:bg-gray-50 flex items-center text-xs"
    >
      <div className="px-3 py-2 flex-1 min-w-0 grid grid-cols-5 gap-4">
        <div className="font-mono text-gray-700">
          <Link
            href={`/cases/${item.id}`}
            className="text-blue-600 hover:underline"
          >
            {item.id}
          </Link>
        </div>
        <div>
          <StatusPill status={item.status} />
        </div>
        <div className="text-gray-700 truncate">{item.specialty}</div>
        <div className="text-gray-700">
          {new Date(item.receivedAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
        <div
          className={`font-medium ${
            slaCountdown.startsWith('Overdue')
              ? 'text-red-600'
              : slaCountdown.includes('h') &&
                  parseInt(slaCountdown) < 4
                ? 'text-orange-600'
                : 'text-gray-700'
          }`}
        >
          {slaCountdown}
        </div>
      </div>
    </div>
  );
}

// Main component
export default function CasesPage() {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
  const [scrollTop, setScrollTop] = useState(0);

  // Fetch cases with retry capability
  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/cases');
      if (!response.ok) {
        const apiError = parseApiError(null, response);
        throw new Error(apiError.message);
      }
      const data = await response.json();
      setCases(data);
    } catch (err) {
      const apiError = parseApiError(err);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  // Filter and search cases
  const filteredCases = useMemo(() => {
    let result = cases;

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter((c) => c.status === statusFilter);
    }

    // Search by caseId
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toUpperCase();
      result = result.filter((c) => c.id.toUpperCase().includes(query));
    }

    return result;
  }, [cases, statusFilter, searchQuery]);

  // Virtualization: calculate visible range
  const visibleStart = Math.floor(scrollTop / ROW_HEIGHT);
  const visibleEnd = Math.min(
    visibleStart + Math.ceil(CONTAINER_HEIGHT / ROW_HEIGHT) + 1,
    filteredCases.length,
  );
  const visibleCases = filteredCases.slice(visibleStart, visibleEnd);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const allStatuses: (CaseStatus | 'ALL')[] = [
    'ALL',
    'NEW',
    'IN_REVIEW',
    'NEEDS_INFO',
    'APPROVED',
    'DENIED',
    'CLOSED',
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Case Queue
            </h1>
            <p className="text-xs text-gray-500">
              Synthetic cases only. Data is held in memory within this process.
            </p>
          </div>
          <Link
            href="/"
            className="text-xs text-blue-600 hover:text-blue-700 hover:underline"
          >
            ← Back to role selection
          </Link>
        </header>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Search by Case ID
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., PA-10001"
                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              />
            </div>
            <div className="w-48">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as CaseStatus | 'ALL')
                }
                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              >
                {allStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status === 'ALL' ? 'All Statuses' : statusLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="text-xs text-gray-600">
            Showing {filteredCases.length} of {cases.length} cases
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-sm border p-12">
            <LoadingSpinner message="Loading cases..." />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <ErrorDisplay error={error} onRetry={fetchCases} retryLabel="Retry loading cases" />
        )}

        {/* Cases Table */}
        {!loading && !error && (
          <section className="bg-white rounded-lg shadow-sm border">
            <div className="px-4 py-3 border-b bg-gray-50">
              <div className="grid grid-cols-5 gap-4 text-[11px] uppercase text-gray-500 font-medium">
                <div>Case ID</div>
                <div>Status</div>
                <div>Specialty</div>
                <div>Received</div>
                <div>SLA Countdown</div>
              </div>
            </div>

            <div
              className="relative overflow-auto"
              style={{ height: CONTAINER_HEIGHT }}
              onScroll={handleScroll}
            >
              <div
                style={{
                  height: filteredCases.length * ROW_HEIGHT,
                  position: 'relative',
                }}
              >
                {visibleCases.map((item, idx) => {
                  const actualIndex = visibleStart + idx;
                  return (
                    <VirtualizedRow
                      key={item.id}
                      item={item}
                      index={actualIndex}
                      style={{
                        position: 'absolute',
                        top: actualIndex * ROW_HEIGHT,
                        left: 0,
                        right: 0,
                        height: ROW_HEIGHT,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {filteredCases.length === 0 && (
              <div className="p-12 text-center text-sm text-gray-500">
                No cases found matching your filters.
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
