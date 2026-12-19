import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCustomerDetail } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { WhatsAppShareButton } from "@/components/share-link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const customer = await getCustomerDetail(id, session.user.shopId);
  if (!customer) notFound();

  const shopSlug = session.user.shopSlug;
  const baseUrl = process.env.NEXTAUTH_URL || "";
  const customerLink = `${baseUrl}/shop/${shopSlug}/check`;
  const whatsappMessage = `Hi ${customer.name}, you can check your loan and payment status here: ${customerLink}`;

  return (
    <div className="space-y-8">
      {/* Customer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{customer.name}</h2>
          <p className="text-muted-foreground">{customer.phone}</p>
          <p className="text-sm text-muted-foreground">
            Member since{" "}
            {new Date(customer.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <WhatsAppShareButton
            phone={customer.phone}
            message={whatsappMessage}
            label="Send Link"
            size="sm"
          />
          <Link
            href={`/loans/new?customerId=${customer.id}`}
            className={buttonVariants({ size: "lg" })}
          >
            Create Loan
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground font-medium">
              Total Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(customer.totalOutstanding)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground font-medium">
              Total Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{customer.totalLoans}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground font-medium">
              Completed Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{customer.completedLoans}</p>
          </CardContent>
        </Card>
      </div>

      {/* Loans */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Loans</h3>
        {customer.loans.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No loans yet
            </CardContent>
          </Card>
        ) : (
          customer.loans.map((loan) => (
            <Card key={loan.id}>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">
                      {formatCurrency(loan.totalAmount)}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(loan.installmentAmount)} ×{" "}
                      {loan.numberOfInstallments} installments
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        loan.status === "active" ? "default" : "secondary"
                      }
                    >
                      {loan.status === "active" ? "Active" : "Completed"}
                    </Badge>
                    {loan.status === "active" && (
                      <Link
                        href={`/payments/new?loanId=${loan.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Record Payment
                      </Link>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Paid: </span>
                    <span className="font-medium">
                      {formatCurrency(loan.totalPaid)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Remaining: </span>
                    <span className="font-medium">
                      {formatCurrency(loan.remainingBalance)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created: </span>
                    <span>
                      {new Date(loan.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {/* Payment History */}
                {loan.payments.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium mb-2">
                        Payment History
                      </p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Note</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loan.payments.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell>
                                {new Date(
                                  payment.paidAt
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </TableCell>
                              <TableCell>
                                {formatCurrency(payment.amount)}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {payment.note || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
