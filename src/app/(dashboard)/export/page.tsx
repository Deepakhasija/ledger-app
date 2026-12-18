"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ExportPage() {
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [error, setError] = useState("");

  async function handleExport(type: "loans" | "payments") {
    setError("");
    const setLoading = type === "loans" ? setLoadingLoans : setLoadingPayments;
    setLoading(true);

    try {
      const res = await fetch(`/api/export?type=${type}`);

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Export failed");
        setLoading(false);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // Extract filename from Content-Disposition header
      const disposition = res.headers.get("Content-Disposition");
      const filenameMatch = disposition?.match(/filename="(.+)"/);
      a.download = filenameMatch ? filenameMatch[1] : `ledger-${type}.csv`;

      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h2 className="text-2xl font-bold">Export Data</h2>

      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Export Loans</CardTitle>
          <CardDescription>
            Download a CSV file with all loan records including customer name,
            phone, loan amount, installments, total paid, remaining balance, and
            status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => handleExport("loans")}
            disabled={loadingLoans}
            className="w-full h-12 text-base"
          >
            {loadingLoans ? "Exporting…" : "Export Loans (CSV)"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export Payments</CardTitle>
          <CardDescription>
            Download a CSV file with all payment records including customer name,
            phone, loan amount, payment amount, payment date, and notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => handleExport("payments")}
            disabled={loadingPayments}
            className="w-full h-12 text-base"
          >
            {loadingPayments ? "Exporting…" : "Export Payments (CSV)"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
