import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Mail, Lock, User, Phone, ArrowRight, Loader2 } from 'lucide-react';

export const Auth: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'login'; // 'login' or 'register'

  const { login, signup, isLoading, error, clearError } = useAuthStore();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleModeToggle = (newMode: 'login' | 'register') => {
    clearError();
    navigate(`/auth?mode=${newMode}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      if (mode === 'login') {
        const user = await login({ email, password });
        const redirect = searchParams.get('redirect') || '/';
        const safeRedirect = redirect.startsWith('/') ? redirect : '/';
        if (user.role === 'ADMIN') {
          navigate(safeRedirect.startsWith('/admin') ? safeRedirect : '/admin');
        } else {
          navigate(safeRedirect);
        }
      } else {
        const user = await signup({ name, email, password, phone });
        const redirect = searchParams.get('redirect') || '/';
        const safeRedirect = redirect.startsWith('/') ? redirect : '/';
        if (user.role === 'ADMIN') {
          navigate(safeRedirect.startsWith('/admin') ? safeRedirect : '/admin');
        } else {
          navigate(safeRedirect);
        }
      }
    } catch (err: unknown) {
      console.error(err);
      // Handled by store state error
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-brand-cream px-4 py-8 sm:py-16 font-display overflow-x-hidden">
      <div className="max-w-md w-full bg-white border border-brand-border rounded-2xl shadow-xl overflow-hidden flex flex-col p-5 sm:p-8 space-y-6 text-left">
        {/* Title */}
        <div className="space-y-2 text-center">
          <span className="text-[10px] tracking-[0.3em] uppercase text-brand-gold font-bold">Superior Boutique</span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight uppercase">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs text-brand-text-muted">
            {mode === 'login' ? 'Enter credentials to access your profile.' : 'Sign up to unlock rewards and track orders.'}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text-muted">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-brand-charcoal/40">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-brand-border focus:outline-none focus:border-brand-gold bg-neutral-50/50"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text-muted">Phone Number (Optional)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-brand-charcoal/40">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    placeholder="+1 555-0199"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-brand-border focus:outline-none focus:border-brand-gold bg-neutral-50/50"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text-muted">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-brand-charcoal/40">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-brand-border focus:outline-none focus:border-brand-gold bg-neutral-50/50"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text-muted">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-brand-charcoal/40">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-brand-border focus:outline-none focus:border-brand-gold bg-neutral-50/50"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-brand-charcoal text-white py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-[#8b1a2a] transition-all disabled:opacity-50 mt-6"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                {mode === 'login' ? 'Sign In' : 'Sign Up'}
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center pt-2">
          <p className="text-xs text-brand-text-muted">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => handleModeToggle(mode === 'login' ? 'register' : 'login')}
              className="text-brand-gold font-bold hover:underline"
            >
              {mode === 'login' ? 'Register Now' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Auth;
