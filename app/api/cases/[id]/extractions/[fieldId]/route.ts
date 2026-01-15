import { NextResponse } from 'next/server';
import { updateExtraction } from '@/app/lib/mockData';
import { ID } from '@/app/lib/type';

interface RouteParams {
  params: { id: string; fieldId: string };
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
    const fieldId = params.fieldId as ID;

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

    const { value, confidence, source } = body;

    // Validate required fields
    if (value === undefined) {
      return NextResponse.json(
        { error: 'Missing required field: value' },
        { status: 400 },
      );
    }

    // Update extraction (in-memory only, won't persist across reloads)
    const extraction = updateExtraction(caseId, fieldId, {
      value,
      confidence,
      source,
    });

    if (!extraction) {
      return NextResponse.json(
        { error: 'Case or extraction field not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      extraction,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
