
import { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

import { loginAdmin } from '../services/adminAuth';

interface AdminLoginProps {
  onBack: () => void;
  onSuccess: (email: string) => void;
}

export default function AdminLogin({
  onBack,
  onSuccess,
}: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const admin = await loginAdmin(email, password);

      onSuccess(admin.email || email);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log in.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2D2A26]/60 p-4 backdrop-blur-sm">

      <div className="relative w-full max-w-md rounded-[28px] bg-[#F9F5EF] p-7 shadow-2xl sm:p-9">

        <button
          type="button"
          onClick={onBack}
          className="mb-7 flex items-center gap-2 text-sm font-medium text-[#6B6259] transition hover:text-[#C73E1D]"
        >
          <ArrowLeft size={18} />
          Back to Welcome
        </button>

        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2D2A26] text-white">
          <ShieldCheck size={34} />
        </div>

        <h1 className="text-3xl font-bold text-[#2D2A26]">
          Admin Login
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#80766B]">
          Sign in with your authorized KainTap administrator account.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#2D2A26]">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#DED4C8] bg-white px-4">
              <Mail size={19} className="text-[#918579]" />

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="h-14 w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#2D2A26]">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#DED4C8] bg-white px-4">
              <Lock size={19} className="text-[#918579]" />

              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-14 w-full bg-transparent text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[#918579] hover:text-[#2D2A26]"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#C73E1D] font-semibold text-white transition hover:bg-[#AD3519] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheck size={20} />
                Sign In as Admin
              </>
            )}
          </button>

        </form>

        <p className="mt-7 text-center text-xs text-[#918579]">
          Authorized KainTap administrators only.
        </p>

      </div>
    </div>
  );
}
