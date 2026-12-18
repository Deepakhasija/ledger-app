import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function escapeCsvValue(value: string): string {
  if (
    value.includes(",") ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const type = url.searchParams.get("type");

  if (type !== "loans" && type !== "payments") {
    return NextResponse.json(
      { error: "Invalid export type. Use 'loans' or 'payments'." },
      { status: 400 }
    );
  }

  const shopId = session.user.shopId;
  const today = formatDate(new Date());

  try {
    if (type === "loans") {
      const loans = await prisma.loan.findMany({
        where: { shopId },
        include: {
          customer: { select: { name: true, phone: true } },
          payments: { select: { amount: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      const header = [
        "Customer Name",
        "Phone",
        "Loan Amount",
        "Installments",
        "Installment Amount",
        "Total Paid",
        "Remaining Balance",
        "Status",
        "Created Date",
      ].join(",");

      const rows = loans.map((loan) => {
        const totalPaid = loan.payments.reduce((s, p) => s + p.amount, 0);
        const remaining = loan.totalAmount - totalPaid;
        return [
          escapeCsvValue(loan.customer.name),
          escapeCsvValue(loan.customer.phone),
          loan.totalAmount.toString(),
          loan.numberOfInstallments.toString(),
          loan.installmentAmount.toFixed(2),
          totalPaid.toString(),
          remaining.toString(),
          loan.status,
          formatDate(loan.createdAt),
        ].join(",");
      });

      const csv = [header, ...rows].join("\n");

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="ledger-loans-${today}.csv"`,
        },
      });
    }

    // type === "payments"
    const payments = await prisma.payment.findMany({
      where: { loan: { shopId } },
      include: {
        loan: {
          select: {
            totalAmount: true,
            customer: { select: { name: true, phone: true } },
          },
        },
      },
      orderBy: { paidAt: "desc" },
    });

    const header = [
      "Customer Name",
      "Phone",
      "Loan Amount",
      "Payment Amount",
      "Payment Date",
      "Note",
    ].join(",");

    const rows = payments.map((p) => {
      return [
        escapeCsvValue(p.loan.customer.name),
        escapeCsvValue(p.loan.customer.phone),
        p.loan.totalAmount.toString(),
        p.amount.toString(),
        formatDate(p.paidAt),
        escapeCsvValue(p.note || ""),
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="ledger-payments-${today}.csv"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
