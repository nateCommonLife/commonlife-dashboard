"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchHealthCheck } from "@/lib/api";

export default function DashboardOverview() {
  const [churchId, setChurchId] = useState<string>("");
  const [apiStatus, setApiStatus] = useState<"checking" | "ok" | "error">("checking");

  useEffect(() => {
    setChurchId(localStorage.getItem("cl_church_id") ?? "");
    fetchHealthCheck()
      .then(() => setApiStatus("ok"))
      .catch(() => setApiStatus("error"));
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Overview</h1>
        <p className="text-gray-500 mt-1 text-sm">Welcome back, {churchId}</p>
      </header>

      {/* API status banner */}
      <div
        className={`mb-6 flex items-center gap-2.5 px-4 py-3 rounded-lg text-sm border ${
          apiStatus === "ok"
            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
            : apiStatus === "error"
            ? "bg-red-50 border-red-200 text-red-700"
            : "bg-gray-50 border-gray-200 text-gray-500"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${
            apiStatus === "ok"
              ? "bg-emerald-500"
              : apiStatus === "error"
              ? "bg-red-500"
              : "bg-gray-400 animate-pulse"
          }`}
        />
        {apiStatus === "ok" && "commonlife-api is connected and healthy"}
        {apiStatus === "error" && "commonlife-api is unreachable — start the API server on port 3000"}
        {apiStatus === "checking" && "Checking API connection…"}
      </div>

      {/* Quick nav cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/dashboard/giving"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
              <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="font-medium text-gray-900">Giving Analytics</h2>
          </div>
          <p className="text-sm text-gray-500">
            View donation totals, transaction history, and fund breakdowns from Tithe.ly.
          </p>
        </Link>

        <div className="bg-white rounded-xl border border-gray-200 p-6 opacity-60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="font-medium text-gray-900">Members</h2>
          </div>
          <p className="text-sm text-gray-500">Member management — coming soon.</p>
        </div>
      </div>

      {/* Tithe.ly connect CTA */}
      <div className="mt-6 bg-indigo-600 rounded-xl p-6 text-white">
        <h3 className="font-medium mb-1">Connect Tithe.ly</h3>
        <p className="text-indigo-200 text-sm mb-4">
          Authorize your Tithe.ly account to pull live giving data into this dashboard.
        </p>
        <a
          href={`http://localhost:3000/api/tithely/auth/init?churchId=${encodeURIComponent(churchId)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-50 transition-colors"
        >
          Connect Tithe.ly
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );
}
