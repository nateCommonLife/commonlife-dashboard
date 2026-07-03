"use client";

import { useEffect, useState } from "react";
import {
  fetchGivingSummary,
  fetchGivingTransactions,
  GivingSummary,
  GivingTransaction,
} from "@/lib/api";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const MOCK_SUMMARY: GivingSummary = {
  totalAmount: 2847500,
  currency: "USD",
  donorCount: 142,
  transactionCount: 318,
  periodStart: "2026-06-01",
  periodEnd: "2026-06-30",
};

const MOCK_TRANSACTIONS: GivingTransaction[] = [
  { id: "t1", amount: 25000, currency: "USD", donorName: "Anonymous", fundName: "General Fund", createdAt: "2026-06-30T10:14:00Z" },
  { id: "t2", amount: 10000, currency: "USD", donorName: "James & Sarah W.", fundName: "Building Fund", createdAt: "2026-06-29T09:02:00Z" },
  { id: "t3", amount: 5000, currency: "USD", donorName: "Anonymous", fundName: "Missions", createdAt: "2026-06-28T18:45:00Z" },
  { id: "t4", amount: 7500, currency: "USD", donorName: "Robert M.", fundName: "General Fund", createdAt: "2026-06-27T11:30:00Z" },
  { id: "t5", amount: 15000, currency: "USD", donorName: "Anonymous", fundName: "General Fund", createdAt: "2026-06-26T08:15:00Z" },
];

type LoadState = "idle" | "loading" | "mock" | "live" | "error";

export default function GivingPage() {
  const [churchId, setChurchId] = useState("");
  const [summary, setSummary] = useState<GivingSummary | null>(null);
  const [transactions, setTransactions] = useState<GivingTransaction[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const id = localStorage.getItem("cl_church_id") ?? "";
    setChurchId(id);
    if (!id) return;

    setLoadState("loading");
    Promise.all([fetchGivingSummary(id), fetchGivingTransactions(id)])
      .then(([s, t]) => {
        setSummary(s);
        setTransactions(t);
        setLoadState("live");
      })
      .catch((err: Error) => {
        setSummary(MOCK_SUMMARY);
        setTransactions(MOCK_TRANSACTIONS);
        setLoadState("mock");
        setErrorMsg(err.message);
      });
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Giving Analytics</h1>
        <p className="text-gray-500 mt-1 text-sm">Tithe.ly integration — {churchId}</p>
      </header>

      {/* Data source badge */}
      {loadState === "mock" && (
        <div className="mb-4 flex items-start gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
          <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium">Showing demo data</p>
            <p className="text-amber-700 mt-0.5">
              Could not reach commonlife-api ({errorMsg}). Connect Tithe.ly from the Overview page to load live data.
            </p>
          </div>
        </div>
      )}

      {loadState === "live" && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">
          <span className="w-2 h-2 bg-emerald-500 rounded-full" />
          Live data from Tithe.ly via commonlife-api
        </div>
      )}

      {/* Summary stats */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Giving", value: formatCurrency(summary.totalAmount, summary.currency) },
            { label: "Donors", value: summary.donorCount.toLocaleString() },
            { label: "Transactions", value: summary.transactionCount.toLocaleString() },
            {
              label: "Period",
              value: `${formatDate(summary.periodStart)} – ${formatDate(summary.periodEnd)}`,
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-xl font-semibold text-gray-900 truncate">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Transaction table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-900">Recent Transactions</h2>
        </div>

        {loadState === "loading" ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-400">Loading giving data…</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-400">
            No transactions found for this period.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Date", "Donor", "Fund", "Amount"].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, i) => (
                <tr key={tx.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="px-6 py-3.5 text-gray-500 whitespace-nowrap">{formatDate(tx.createdAt)}</td>
                  <td className="px-6 py-3.5 text-gray-700">{tx.donorName}</td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                      {tx.fundName}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-medium text-gray-900">
                    {formatCurrency(tx.amount, tx.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
