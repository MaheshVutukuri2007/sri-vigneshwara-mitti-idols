import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess, onNavigateHome }) => {
  const { loginWithEmail, loginWithGoogle, loginAsDemoAdmin } = useAuth();
  const [email, setEmail] = useState('mahesh.vutukuri2647@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (email.trim().toLowerCase() !== 'mahesh.vutukuri2647@gmail.com') {
      setError('Unauthorized access. Only the master admin (mahesh.vutukuri2647@gmail.com) can access the admin dashboard.');
      setLoading(false);
      return;
    }

    const res = await loginWithEmail(email, password);
    setLoading(false);

    if (res.success) {
      onLoginSuccess();
    } else {
      setError(res.error || 'Failed to login as admin.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const res = await loginWithGoogle();
    setLoading(false);
    if (res.success) {
      onLoginSuccess();
    } else {
      setError(res.error || 'Failed to authenticate with Google.');
    }
  };

  const handleMasterDirectLogin = async () => {
    setError('');
    setLoading(true);
    const res = await loginAsDemoAdmin();
    setLoading(false);
    if (res.success) {
      onLoginSuccess();
    } else {
      setError(res.error || 'Failed to access Admin Dashboard.');
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-stone-950 border border-amber-900/60 rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 text-amber-50">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-amber-700 text-white flex items-center justify-center font-bold text-2xl mx-auto shadow-inner">
            ॐ
          </div>
          <h1 className="text-2xl font-serif font-bold text-amber-100">Sri Vigneshwara Admin Portal</h1>
          <p className="text-xs text-amber-400">Restricted Portal Access for Production Master</p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 text-red-200 border border-red-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-amber-300 mb-1">Admin Email *</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-stone-900 border border-amber-800/80 rounded-xl p-3 text-amber-100 pl-9 font-mono"
              />
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-amber-300 mb-1">Password *</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-stone-900 border border-amber-800/80 rounded-xl p-3 text-amber-100 pl-9 font-mono"
              />
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-700 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl shadow-md text-xs transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Authenticating...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <hr className="w-full border-stone-800" />
          <span className="absolute bg-stone-950 px-3 text-[10px] text-amber-400/80 uppercase tracking-widest">
            or
          </span>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-stone-900 hover:bg-stone-800 border border-amber-800/60 text-amber-100 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12s.7 2.3 1.9 4.7l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
            />
          </svg>
          <span>Sign In with Admin Google Account</span>
        </button>

        <button
          onClick={handleMasterDirectLogin}
          disabled={loading}
          className="w-full bg-amber-950/80 hover:bg-amber-900 border border-amber-500/50 text-amber-200 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Quick Sign In as Master Admin (mahesh.vutukuri2647@gmail.com)</span>
        </button>

        <div className="text-center pt-2">
          <button
            onClick={onNavigateHome}
            className="text-amber-400 hover:text-amber-200 text-xs font-bold underline"
          >
            ← Back to Public Store
          </button>
        </div>
      </div>
    </div>
  );
};
