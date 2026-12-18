import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const url = new URL(request.url);
    const phone = url.searchParams.get("phone");

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { slug },
      select: { id: true, name: true },
    });

    if (!shop) {
      return NextResponse.json(
        { error: "Shop not found" },
        { status: 404 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { phone_shopId: { phone, shopId: shop.id } },
      include: {
        loans: {
          include: {
            payments: {
              orderBy: { paidAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "No records found for this phone number at this shop." },
        { status: 404 }
      );
    }

    const loans = customer.loans.map((loan) => {
      const totalPaid = loan.payments.reduce((s, p) => s + p.amount, 0);
      return {
        id: loan.id,
        totalAmount: loan.totalAmount,
        installmentAmount: loan.installmentAmount,
        numberOfInstallments: loan.numberOfInstallments,
        totalPaid,
        remainingBalance: loan.totalAmount - totalPaid,
        status: loan.status,
        createdAt: loan.createdAt,
        payments: loan.payments.map((p) => ({
          amount: p.amount,
          paidAt: p.paidAt,
          note: p.note,
        })),
      };
    });

    return NextResponse.json({
      shop: { name: shop.name },
      customer: { name: customer.name, phone: customer.phone },
      loans,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
