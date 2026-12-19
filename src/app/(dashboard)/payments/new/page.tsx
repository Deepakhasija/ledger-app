"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";

interface LoanOption {
  id: string;
  totalAmount: number;
  remainingBalance: number;
  installmentAmount: number;
  numberOfInstallments: number;
}

interface GroupedLoans {
  customer: { id: string; name: string; phone: string };
  loans: LoanOption[];
}

function PaymentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedLoanId = searchParams.get("loanId") || "";

  const [groups, setGroups] = useState<GroupedLoans[]>([]);
  const [loanId, setLoanId] = useState(preselectedLoanId);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/loans")
      .then((res) => res.json())
      .then((json) => setGroups(json.data || []))
      .catch(() => {});
  }, []);

  const selectedLoan = groups
    .flatMap((g) => g.loans)
    .find((l) => l.id === loanId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loanId,
          amount: parseFloat(amount),
          note: note || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setLoading(false);
        return;
      }

      router.push(`/customers/${data.data.customerId}`);
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Record Payment</CardTitle>
          <CardDescription>
            Record a payment against an active loan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <div className="space-y-2">
              <Label htmlFor="loan">Loan</Label>
              <select
                id="loan"
                className="h-10 w-full rounded-lg border border-input bg-background px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={loanId}
                onChange={(e) => setLoanId(e.target.value)}
                required
              >
                <option value="">Select a loan</option>
                {groups.length === 0 && (
                  <option disabled>No active loans found — create a loan first</option>
                )}
                {groups.map((group) => (
                  <optgroup
                    key={group.customer.id}
                    label={group.customer.name}
                  >
                    {group.loans.map((loan) => (
                      <option key={loan.id} value={loan.id}>
                        {formatCurrency(loan.totalAmount)} — Remaining:{" "}
                        {formatCurrency(loan.remainingBalance)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {selectedLoan && (
              <div className="rounded-lg bg-muted p-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Remaining balance
                </p>
                <p className="text-xl font-bold">
                  {formatCurrency(selectedLoan.remainingBalance)}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="e.g. 1000"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Note (optional)</Label>
              <Input
                id="note"
                type="text"
                placeholder="e.g. Cash payment"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base"
              disabled={loading}
            >
              {loading ? "Recording…" : "Record Payment"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewPaymentPage() {
  return (
    <Suspense>
      <PaymentForm />
    </Suspense>
  );
}
