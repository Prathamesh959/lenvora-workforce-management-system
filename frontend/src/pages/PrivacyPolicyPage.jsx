import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import lenvoraLogo from '../assets/lenvora-logo.svg';

export default function PrivacyPolicyPage() {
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
            <h1 className="text-2xl font-bold text-[#172033]">Privacy Policy</h1>
            <p className="text-xs text-[#667085] mt-1">
              Lenvora Workforce Management
            </p>
          </div>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              1. Information We Collect
            </h2>
            <p>
              Lenvora collects only the workforce and account information
              provided by your organization, including employee names, work
              email addresses, department assignments, attendance records, and
              leave requests.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              2. How We Use Information
            </h2>
            <p>
              Information is used solely to operate employee management,
              attendance tracking, leave approvals, notifications, and audit
              logging within your organization.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#44474e] leading-relaxed">
            <h2 className="text-base font-semibold text-[#172033]">
              3. Access and Retention
            </h2>
            <p>
              Access to records is controlled by role-based permissions. Data is
              retained according to your organization&apos;s internal HR and
              compliance policies.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
