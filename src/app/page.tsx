import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="relative z-10 w-full px-6 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900">LedgerEasy</h1>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Register
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center py-12 sm:py-0">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-tight">
            Track loans &amp; payments,{" "}
            <span className="text-blue-600">the simple way</span>
          </h2>
          <p className="mt-4 text-lg text-slate-600 max-w-xl mx-auto">
            A simple digital ledger for shopkeepers. Add customers, create loans,
            record payments, and let your customers check their balance online.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started — It&apos;s Free
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 text-base font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              I already have an account
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-12 sm:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-3xl mx-auto text-left">
          <div>
            <div className="text-2xl mb-2">📒</div>
            <h3 className="font-semibold text-slate-900">Track Loans</h3>
            <p className="text-sm text-slate-600 mt-1">
              Add customers, create loans with EMI details, and record every payment.
            </p>
          </div>
          <div>
            <div className="text-2xl mb-2">📊</div>
            <h3 className="font-semibold text-slate-900">Dashboard</h3>
            <p className="text-sm text-slate-600 mt-1">
              See total outstanding, active loans, and recent payments at a glance.
            </p>
          </div>
          <div>
            <div className="text-2xl mb-2">👀</div>
            <h3 className="font-semibold text-slate-900">Customer View</h3>
            <p className="text-sm text-slate-600 mt-1">
              Customers check their own balance by entering their phone number. No login needed.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-slate-500">
        LedgerEasy — Simple credit tracking for shopkeepers
      </footer>
    </div>
  );
}
