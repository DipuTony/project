import { getCaseById, getCaseSummaries } from './mockData';
import { CaseDetail, CaseSummary, ID } from './type';

// Simple in-memory "API" helpers used by both route handlers and components.
// Keeping everything in-memory makes PHI handling predictable for this demo.

const SIMULATED_NETWORK_DELAY_MS = 120;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchCaseSummaries(): Promise<CaseSummary[]> {
  await delay(SIMULATED_NETWORK_DELAY_MS);
  return getCaseSummaries();
}

export async function fetchCaseDetail(id: ID): Promise<CaseDetail | undefined> {
  await delay(SIMULATED_NETWORK_DELAY_MS);
  return getCaseById(id);
}
