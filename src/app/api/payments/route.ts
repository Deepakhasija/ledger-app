import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { loanId, amount, note } = body;

    if (!loanId || !amount) {
      return NextResponse.json(
        { error: "Loan and amount are required" },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be greater than 0" },
        { status: 400 }
      );
    }

    const shopId = session.user.shopId;

    const loan = await prisma.loan.findFirst({
      where: { id: loanId, shopId },
      include: { payments: { select: { amount: true } } },
    });

    if (!loan) {
      return NextResponse.json(
        { error: "Loan not found" },
        { status: 404 }
      );
    }

    if (loan.status !== "active") {
      return NextResponse.json(
        { error: "Loan is already completed" },
        { status: 400 }
      );
    }

    const totalPaidSoFar = loan.payments.reduce((s, p) => s + p.amount, 0);
    const remainingBalance = loan.totalAmount - totalPaidSoFar;

    if (amount > remainingBalance) {
      return NextResponse.json(
        {
          error: `Payment amount (₹${amount}) exceeds remaining balance (₹${remainingBalance.toFixed(2)})`,
        },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.create({
      data: {
        loanId,
        amount,
        note: note || null,
      },
    });

    const totalPaid = totalPaidSoFar + amount;

    let updatedStatus = loan.status;
    if (totalPaid >= loan.totalAmount) {
      await prisma.loan.update({
        where: { id: loanId },
        data: { status: "completed" },
      });
      updatedStatus = "completed";
    }

    return NextResponse.json(
      {
        data: {
          ...payment,
          customerId: loan.customerId,
          loanStatus: updatedStatus,
          remainingBalance: Math.max(0, loan.totalAmount - totalPaid),
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
