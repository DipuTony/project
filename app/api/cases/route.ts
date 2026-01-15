import { NextResponse } from 'next/server';
import { fetchCaseSummaries } from '@/app/lib/api';

// Simulate network latency (200ms - 2000ms)
function simulateLatency(): Promise<void> {
  const delay = Math.floor(Math.random() * 1800) + 200; // 200-2000ms
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// Simulate random failures (~15% chance)
function shouldFail(): boolean {
  return Math.random() < 0.15;
}

export async function GET() {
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

    const summaries = await fetchCaseSummaries();
    return NextResponse.json(summaries);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
