const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export interface GivingSummary {
  totalAmount: number;
  currency: string;
  donorCount: number;
  transactionCount: number;
  periodStart: string;
  periodEnd: string;
}

export interface GivingTransaction {
  id: string;
  amount: number;
  currency: string;
  donorName: string;
  fundName: string;
  createdAt: string;
}

export async function fetchGivingSummary(
  churchId: string
): Promise<GivingSummary> {
  return apiFetch<GivingSummary>(
    `/api/tithely/giving/summary?churchId=${encodeURIComponent(churchId)}`
  );
}

export async function fetchGivingTransactions(
  churchId: string
): Promise<GivingTransaction[]> {
  return apiFetch<GivingTransaction[]>(
    `/api/tithely/giving/transactions?churchId=${encodeURIComponent(churchId)}`
  );
}

export async function fetchHealthCheck(): Promise<{ status: string }> {
  return apiFetch<{ status: string }>("/health");
}
