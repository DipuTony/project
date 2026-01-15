import { NextResponse } from 'next/server';
import { updateCaseDecision } from '@/app/lib/mockData';
import { CaseStatus, ID } from '@/app/lib/type';

interface RouteParams {
  params: { id: string };
}

// Simulate network latency (200ms - 2000ms)
function simulateLatency(): Promise<void> {
  const delay = Math.floor(Math.random() * 1800) + 200; // 200-2000ms
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// Simulate random failures (~15% chance)
function shouldFail(): boolean {
  return Math.random() < 0.15;
}

const VALID_STATUSES: CaseStatus[] = [
  'APPROVED',
  'DENIED',
  'NEEDS_INFO',
  'CLOSED',
];

export async function POST(
  request: Request,
  { params }: RouteParams,
) {
  try {
    // Simulate latency
    await simulateLatency();

    // Simulate random failure
    if (shouldFail()) {
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again.' },
        { status: 503 },
      );
    }

    const caseId = params.id as ID;

    // Get request body
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 },
      );
    }

    const { status, reason } = body;

    // Validate required fields
    if (!status) {
      return NextResponse.json(
        { error: 'Missing required field: status' },
        { status: 400 },
      );
    }

    // Validate status value
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
        },
        { status: 400 },
      );
    }

    // Update case decision (in-memory only, won't persist across reloads)
    const caseDetail = updateCaseDecision(caseId, status as CaseStatus, reason);

    if (!caseDetail) {
      return NextResponse.json(
        { error: 'Case not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      case: {
        id: caseDetail.id,
        status: caseDetail.status,
        updatedAt: caseDetail.updatedAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
