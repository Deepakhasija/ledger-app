"use client";

import { useState, useEffect, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";

interface PaymentInfo {
  amount: number;
  paidAt: string;
  note: string | null;
}

interface LoanInfo {
  id: string;
  totalAmount: number;
  installmentAmount: number;
  numberOfInstallments: number;
  totalPaid: number;
  remainingBalance: number;
  status: string;
  createdAt: string;
  payments: PaymentInfo[];
}

interface LookupResult {
  shop: { name: string };
  customer: { name: string; phone: string };
  loans: LoanInfo[];
}

export default function CustomerCheckPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [shopName, setShopName] = useState("");
  const [shopNotFound, setShopNotFound] = useState(false);
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedLoans, setExpandedLoans] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`/api/shop/${slug}`)
      .then((res) => {
        if (!res.ok) {
          setShopNotFound(true);
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json?.data?.name) {
          setShopName(json.data.name);
        } else {
          setShopNotFound(true);
        }
      })
      .catch(() => {
        setShopNotFound(true);
      });
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    setExpandedLoans(new Set());

    try {
      const res = await fetch(
        `/api/shop/${slug}/lookup?phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || "Something went wrong. Please try again."
        );
        setLoading(false);
        return;
      }

      setResult(data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function toggleExpand(loanId: string) {
    setExpandedLoans((prev) => {
      const next = new Set(prev);
      if (next.has(loanId)) {
        next.delete(loanId);
      } else {
        next.add(loanId);
      }
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-4 py-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {shopName ? `Welcome to ${shopName}` : "Check Your Loans"}
        </h1>
        <p className="text-gray-500 mt-1">
          Enter your phone number to view your loan details
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-8 space-y-6">
        {shopNotFound ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-2xl mb-2">🏪</p>
              <p className="text-lg font-semibold text-gray-900">Shop not found</p>
              <p className="text-gray-500 mt-1">
                The shop you&apos;re looking for doesn&apos;t exist. Please check the link and try again.
              </p>
            </CardContent>
          </Card>
        ) : (
        <>
        {/* Phone Input Form */}
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Phone Number
                </label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="h-14 text-lg"
                />
              </div>
              <Button
                type="submit"
                className="w-full h-14 text-lg"
                disabled={loading || !phone.trim()}
              >
                {loading ? "Checking…" : "Check My Loans"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-gray-500 text-lg">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-4">
            <div className="text-center py-2">
              <p className="text-lg font-semibold text-gray-900">
                {result.customer.name}
              </p>
              <p className="text-gray-500">{result.customer.phone}</p>
            </div>

            {result.loans.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-gray-500 text-lg">No loans found.</p>
                </CardContent>
              </Card>
            ) : (
              result.loans.map((loan) => (
                <Card key={loan.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">
                        {formatCurrency(loan.totalAmount)}
                      </CardTitle>
                      <Badge
                        variant={
                          loan.status === "active" ? "default" : "secondary"
                        }
                      >
                        {loan.status === "active" ? "Active" : "Completed"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatCurrency(loan.installmentAmount)} ×{" "}
                      {loan.numberOfInstallments} installments
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-lg bg-green-50 p-3 text-center">
                        <p className="text-xs text-gray-500">Paid</p>
                        <p className="text-lg font-bold text-green-700">
                          {formatCurrency(loan.totalPaid)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-orange-50 p-3 text-center">
                        <p className="text-xs text-gray-500">Remaining</p>
                        <p className="text-lg font-bold text-orange-700">
                          {formatCurrency(loan.remainingBalance)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 text-center">
                      Started{" "}
                      {new Date(loan.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>

                    {/* Payment History Toggle */}
                    {loan.payments.length > 0 && (
                      <>
                        <Separator />
                        <button
                          type="button"
                          onClick={() => toggleExpand(loan.id)}
                          className="w-full text-center text-sm text-blue-600 font-medium py-1"
                        >
                          {expandedLoans.has(loan.id)
                            ? "Hide Payment History"
                            : `View Payment History (${loan.payments.length})`}
                        </button>
                        {expandedLoans.has(loan.id) && (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Note</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {loan.payments.map((payment, idx) => (
                                <TableRow key={idx}>
                                  <TableCell className="text-sm">
                                    {new Date(
                                      payment.paidAt
                                    ).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </TableCell>
                                  <TableCell className="text-sm font-medium">
                                    {formatCurrency(payment.amount)}
                                  </TableCell>
                                  <TableCell className="text-sm text-gray-500">
                                    {payment.note || "—"}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
        </>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-400">
        Powered by LedgerEasy
      </footer>
    </div>
  );
}
