import { prisma } from "@/lib/prisma";

export async function getDashboardStats(shopId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalCustomers, activeLoans, paymentsThisMonth, recentPayments] =
    await Promise.all([
      prisma.customer.count({ where: { shopId } }),
      prisma.loan.findMany({
        where: { shopId, status: "active" },
        include: {
          payments: { select: { amount: true } },
        },
      }),
      prisma.payment.count({
        where: {
          loan: { shopId },
          paidAt: { gte: startOfMonth },
        },
      }),
      prisma.payment.findMany({
        where: { loan: { shopId } },
        include: {
          loan: {
            include: { customer: { select: { name: true } } },
          },
        },
        orderBy: { paidAt: "desc" },
        take: 10,
      }),
    ]);

  const totalOutstanding = activeLoans.reduce((sum, loan) => {
    const paid = loan.payments.reduce((s, p) => s + p.amount, 0);
    return sum + (loan.totalAmount - paid);
  }, 0);

  return {
    totalOutstanding,
    activeLoanCount: activeLoans.length,
    totalCustomers,
    paymentsThisMonth,
    recentPayments: recentPayments.map((p) => ({
      id: p.id,
      amount: p.amount,
      note: p.note,
      paidAt: p.paidAt,
      customerName: p.loan.customer.name,
      loanAmount: p.loan.totalAmount,
    })),
  };
}

export async function getCustomersWithStats(shopId: string) {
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

  return customers.map((c) => {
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
}

export async function getCustomerDetail(customerId: string, shopId: string) {
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, shopId },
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

  if (!customer) return null;

  const loansWithBalance = customer.loans.map((loan) => {
    const totalPaid = loan.payments.reduce((s, p) => s + p.amount, 0);
    return {
      ...loan,
      totalPaid,
      remainingBalance: loan.totalAmount - totalPaid,
    };
  });

  const totalOutstanding = loansWithBalance
    .filter((l) => l.status === "active")
    .reduce((sum, l) => sum + l.remainingBalance, 0);

  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    createdAt: customer.createdAt,
    totalOutstanding,
    totalLoans: customer.loans.length,
    completedLoans: customer.loans.filter((l) => l.status === "completed")
      .length,
    loans: loansWithBalance,
  };
}

export async function getLoansForCustomer(customerId: string) {
  const loans = await prisma.loan.findMany({
    where: { customerId },
    include: {
      payments: {
        orderBy: { paidAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return loans.map((loan) => {
    const totalPaid = loan.payments.reduce((s, p) => s + p.amount, 0);
    return {
      ...loan,
      totalPaid,
      remainingBalance: loan.totalAmount - totalPaid,
    };
  });
}
