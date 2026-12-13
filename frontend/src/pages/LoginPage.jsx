import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Clock, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import lenvoraLogo from '../assets/lenvora-logo.svg';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const sessionExpired =
    searchParams.get('expired') === '1' || Boolean(location.state?.expired);
  const from = location.state?.from?.pathname || '/dashboard';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f7f8fa] text-[#172033]">
      <header className="w-full border-b border-[#e2e6ed] bg-white py-3 px-6 flex items-center justify-between">
        <Link to="/login" className="flex items-center">
          <img
            src={lenvoraLogo}
            alt="Lenvora Workforce Management"
            className="h-7 sm:h-8 w-auto max-w-full object-contain"
          />
        </Link>
        <span className="text-xs font-medium text-[#667085]">
          Workforce Portal
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[440px]">
          <div className="bg-white border border-[#e2e6ed] rounded-md shadow-sm p-8 sm:p-10">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-5">
                <img
                  src={lenvoraLogo}
                  alt="Lenvora"
                  className="h-9 sm:h-10 w-auto max-w-full object-contain"
                />
              </div>
              <h1 className="text-2xl font-bold text-[#172033] tracking-tight">
                Sign in to Lenvora
              </h1>
              <p className="text-sm text-[#667085] mt-1.5">
                Enter your work email and password to access your account.
              </p>
            </div>

            {sessionExpired && !error && (
              <div
                role="status"
                className="mb-6 p-3.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5"
              >
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">Session expired</p>
                  <p className="text-amber-800 mt-0.5">
                    Your session has expired. Please sign in again to continue.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-6 p-3.5 rounded bg-red-50 border border-red-200 text-[#b42318] text-xs flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-[#b42318]" />
                <div>
                  <p className="font-semibold">Sign-in failed</p>
                  <p className="text-red-700 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#172033] mb-1.5"
                >
                  Work Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#e2e6ed] rounded text-[#172033] placeholder-[#98a2b3] focus:outline-none focus:ring-2 focus:ring-[#0f766e] focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#172033] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-[#e2e6ed] rounded text-[#172033] placeholder-[#98a2b3] focus:outline-none focus:ring-2 focus:ring-[#0f766e] focus:border-[#0f766e]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#667085] hover:text-[#172033] focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-semibold rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#172b4d] flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                </button>
              </div>
            </form>

            <div className="mt-6 pt-5 border-t border-[#e2e6ed] flex items-center gap-2.5 text-xs text-[#667085]">
              <Lock className="w-4 h-4 text-[#0f766e] shrink-0" />
              <span className="text-[11px] leading-relaxed">
                Access is restricted to authorized employees and administrators.
                Contact your administrator if you need account access.
              </span>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-[#667085] space-y-2">
            <div className="flex justify-center gap-4 text-[#172033] font-medium text-[12px]">
              <Link to="/privacy" className="hover:underline">
                Privacy Policy
              </Link>
              <span aria-hidden="true">|</span>
              <Link to="/terms" className="hover:underline">
                Terms and Conditions
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-[#e2e6ed] bg-white py-3 px-6 text-center text-xs text-[#667085]">
        <p>Lenvora Workforce Management</p>
      </footer>
    </div>
  );
}
