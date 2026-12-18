import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shopId = session.user.shopId;

  try {
    const loans = await prisma.loan.findMany({
      where: { shopId, status: "active" },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        payments: { select: { amount: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const customerMap: Record<
      string,
      {
        customer: { id: string; name: string; phone: string };
        loans: Array<{
          id: string;
          totalAmount: number;
          installmentAmount: number;
          numberOfInstallments: number;
          remainingBalance: number;
        }>;
      }
    > = {};

    for (const loan of loans) {
      const totalPaid = loan.payments.reduce((s, p) => s + p.amount, 0);
      const loanData = {
        id: loan.id,
        totalAmount: loan.totalAmount,
        installmentAmount: loan.installmentAmount,
        numberOfInstallments: loan.numberOfInstallments,
        remainingBalance: loan.totalAmount - totalPaid,
      };

      if (!customerMap[loan.customer.id]) {
        customerMap[loan.customer.id] = {
          customer: loan.customer,
          loans: [],
        };
      }
      customerMap[loan.customer.id].loans.push(loanData);
    }

    const data = Object.values(customerMap);

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { customerId, totalAmount, numberOfInstallments } = body;

    if (!customerId || !totalAmount || !numberOfInstallments) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (totalAmount <= 0) {
      return NextResponse.json(
        { error: "Total amount must be greater than 0" },
        { status: 400 }
      );
    }

    if (numberOfInstallments < 1) {
      return NextResponse.json(
        { error: "Number of installments must be at least 1" },
        { status: 400 }
      );
    }

    const shopId = session.user.shopId;

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, shopId },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 403 }
      );
    }

    const installmentAmount = totalAmount / numberOfInstallments;

    const loan = await prisma.loan.create({
      data: {
        customerId,
        shopId,
        totalAmount,
        numberOfInstallments,
        installmentAmount,
      },
    });

    return NextResponse.json({ data: loan }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
