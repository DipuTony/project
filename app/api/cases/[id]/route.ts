import { NextResponse } from 'next/server';
import { fetchCaseDetail } from '@/app/lib/api';
import { ID } from '@/app/lib/type';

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

export async function GET(_request: Request, { params }: RouteParams) {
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

    const id = params.id as ID;
    const detail = await fetchCaseDetail(id);

    if (!detail) {
      return NextResponse.json(
        { error: 'Case not found' },
        { status: 404 },
      );
    }

    return NextResponse.json(detail);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
