import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCustomersWithStats } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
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

export default async function CustomersPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const customers = await getCustomersWithStats(session.user.shopId);
  const shopSlug = session.user.shopSlug;
  const baseUrl = process.env.NEXTAUTH_URL || "";
  const customerLink = `${baseUrl}/shop/${shopSlug}/check`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Customers</h2>
        <Link
          href="/customers/new"
          className={buttonVariants({ size: "lg" })}
        >
          Add Customer
        </Link>
      </div>

      {customers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <p className="text-muted-foreground text-lg">No customers yet</p>
            <p className="text-muted-foreground text-sm">
              Add your first customer to start tracking loans
            </p>
            <Link
              href="/customers/new"
              className={buttonVariants({ size: "lg" })}
            >
              Add Customer
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Active Loans</TableHead>
                <TableHead>Outstanding Balance</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <Link
                      href={`/customers/${customer.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {customer.name}
                    </Link>
                  </TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{customer.activeLoanCount}</TableCell>
                  <TableCell>
                    {formatCurrency(customer.totalOutstanding)}
                  </TableCell>
                  <TableCell>
                    <WhatsAppShareButton
                      phone={customer.phone}
                      message={`Hi ${customer.name}, you can check your loan and payment status here: ${customerLink}`}
                      label=""
                      size="sm"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
