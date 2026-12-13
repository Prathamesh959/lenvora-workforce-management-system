import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import lenvoraLogo from '../assets/lenvora-logo.svg';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-[#172033]">
      <header className="w-full border-b border-[#e2e6ed] bg-white py-3 px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <img
            src={lenvoraLogo}
            alt="Lenvora Workforce Management"
            className="h-7 sm:h-8 w-auto max-w-full object-contain"
          />
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#172b4d] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10">
        <div className="bg-white border border-[#e2e6ed] rounded-md shadow-sm p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#172033]">
              Terms and Conditions
            </h1>
            <p className="text-xs text-[#667085] mt-1">
              Lenvora Workforce Management
            </p>
          </div>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              1. Authorized Use
            </h2>
            <p>
              Access to this portal is granted exclusively to authorized
              personnel. You are responsible for keeping your login credentials
              confidential and for all actions performed under your account.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              2. Acceptable Conduct
            </h2>
            <p>
              Users must not attempt to bypass role-based access controls,
              inspect unauthorized records, or disrupt the availability of the
              service. All administrative actions may be recorded in audit logs.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              3. Changes to Terms
            </h2>
            <p>
              Your organization may update these terms as internal workforce
              policies evolve. Continued use of the platform constitutes
              acceptance of the updated terms.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
