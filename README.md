# LedgerEasy

A simple, mobile-friendly web application for shopkeepers to track loans and installment payments. Shopkeepers manage customers, create loans, record payments, and export data. Customers can check their loan status online using just their phone number.

## Features

- **Shop Registration & Login** — Each shopkeeper registers their shop and gets a private dashboard.
- **Customer Management** — Add customers with name and phone number, view all customers and their outstanding balances.
- **Loan Tracking** — Create installment loans for customers with total amount and number of installments. Track paid vs remaining balance.
- **Payment Recording** — Record payments against active loans. Loans auto-complete when fully paid.
- **Customer Portal** — Customers visit a public URL, enter their phone number, and see all their loan details and payment history. No login required.
- **CSV Export** — Export all loans or payments as CSV files for offline record-keeping.
- **Indian Rupee (₹) Formatting** — All amounts displayed in ₹ with Indian number formatting.

## Prerequisites

- **Node.js** 18 or later
- **PostgreSQL** database (local or hosted)

## Setup

1. **Clone the repository** and navigate to the app directory:

   ```bash
   cd ledger-app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Create your environment file:**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/ledger_easy"
   NEXTAUTH_SECRET="generate-a-secure-random-string"
   NEXTAUTH_URL="http://localhost:3000"
   ```

   - `DATABASE_URL` — Your PostgreSQL connection string.
   - `NEXTAUTH_SECRET` — A secure random string for session encryption. Generate one with `openssl rand -base64 32`.
   - `NEXTAUTH_URL` — The base URL where the app runs.

## Database Setup

Run Prisma migrations to create the database tables:

```bash
npx prisma migrate dev --name init
```

Or for quick setup without migration history:

```bash
npx prisma db push
```

## Running the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## First Use

1. **Register** — Visit the app and click "Create your shop". Enter your shop name, your name, email, and password.
2. **Add Customers** — Go to Customers → Add Customer. Enter the customer's name and phone number.
3. **Create Loans** — On a customer's page, click "Create Loan". Enter the total amount and number of installments.
4. **Record Payments** — Click "Record Payment" on any active loan. Enter the amount paid and an optional note.
5. **Export Data** — Go to Export to download your loan or payment records as CSV files.

## Customer Access

Share this URL pattern with your customers so they can check their loan status:

```
https://your-domain.com/shop/your-shop-slug/check
```

Your shop slug is auto-generated when you register (shown in the URL after login). Customers enter their phone number on this page and can view:

- All their loans (active and completed)
- Total paid and remaining balance for each loan
- Full payment history

This page is public and read-only — no login required.

## Tech Stack

- **Framework** — [Next.js](https://nextjs.org) (App Router, React Server Components)
- **Language** — TypeScript
- **Database** — PostgreSQL with [Prisma](https://www.prisma.io) ORM
- **Authentication** — [NextAuth.js](https://next-auth.js.org) (credentials provider, JWT sessions)
- **UI Components** — [shadcn/ui](https://ui.shadcn.com) with Tailwind CSS
- **Styling** — Tailwind CSS

## Folder Structure

```
ledger-app/
├── prisma/
│   └── schema.prisma          # Database schema (Shop, User, Customer, Loan, Payment)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx        # Login page
│   │   │   └── register/page.tsx     # Registration page
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx            # Authenticated layout with sidebar
│   │   │   ├── dashboard/page.tsx    # Dashboard with stats and recent payments
│   │   │   ├── customers/
│   │   │   │   ├── page.tsx          # Customer list
│   │   │   │   ├── new/page.tsx      # Add customer form
│   │   │   │   └── [id]/page.tsx     # Customer detail with loans
│   │   │   ├── loans/new/page.tsx    # Create loan form
│   │   │   ├── payments/new/page.tsx # Record payment form
│   │   │   └── export/page.tsx       # CSV export page
│   │   ├── shop/
│   │   │   └── [slug]/
│   │   │       └── check/page.tsx    # Customer-facing loan lookup (public)
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts  # NextAuth handler
│   │   │   │   └── register/route.ts       # Shop registration
│   │   │   ├── customers/
│   │   │   │   ├── route.ts          # List/create customers
│   │   │   │   └── [id]/route.ts     # Customer detail
│   │   │   ├── loans/route.ts        # List/create loans
│   │   │   ├── payments/route.ts     # Record payments
│   │   │   ├── export/route.ts       # CSV export
│   │   │   └── shop/[slug]/
│   │   │       ├── route.ts          # Shop info (public)
│   │   │       └── lookup/route.ts   # Customer loan lookup (public)
│   │   ├── layout.tsx                # Root layout
│   │   └── page.tsx                  # Root redirect
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── providers/
│   │   │   └── session-provider.tsx  # NextAuth session wrapper
│   │   └── dashboard-shell.tsx       # Dashboard sidebar + nav
│   ├── lib/
│   │   ├── auth.ts                   # NextAuth configuration
│   │   ├── prisma.ts                 # Prisma client singleton
│   │   ├── format.ts                 # Currency formatting (₹)
│   │   └── queries.ts               # Shared data query helpers
│   └── types/
│       └── next-auth.d.ts           # NextAuth type augmentation
├── .env.example                      # Environment variable template
├── package.json
└── README.md
```
