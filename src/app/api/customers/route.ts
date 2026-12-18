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
    const customers = await prisma.customer.findMany({
      where: { shopId },
      include: {
        loans: {
          include: {
            payments: { select: { amount: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = customers.map((c) => {
      const activeLoans = c.loans.filter((l) => l.status === "active");
      const totalOutstanding = activeLoans.reduce((sum, loan) => {
        const paid = loan.payments.reduce((s, p) => s + p.amount, 0);
        return sum + (loan.totalAmount - paid);
      }, 0);

      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        createdAt: c.createdAt,
        activeLoanCount: activeLoans.length,
        totalOutstanding,
      };
    });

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
    const { name, phone } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Name and phone are required" },
        { status: 400 }
      );
    }

    const shopId = session.user.shopId;

    const existing = await prisma.customer.findUnique({
      where: { phone_shopId: { phone, shopId } },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A customer with this phone number already exists" },
        { status: 409 }
      );
    }

    const customer = await prisma.customer.create({
      data: { name, phone, shopId },
    });

    return NextResponse.json({ data: customer }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
