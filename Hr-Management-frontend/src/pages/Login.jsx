import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { KeyRound, User, Loader2, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login, mockMode } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loadingState, setLoadingState] = useState(false);
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password) {
      setFormError('Please fill in both fields.');
      return;
    }

    setLoadingState(true);
    setFormError('');

    try {
      await login(formData.username, formData.password);
      navigate('/');
    } catch (err) {
      setFormError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl">
        
        {/* Brand/Heading */}
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-600 text-white font-bold text-lg mb-3 shadow-md shadow-sky-600/20">HR</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Sign In</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Access the Horilla Identity Manager dashboard
          </p>
        </div>

        {formError && <Alert type="error" message={formError} />}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            
            {/* Username Input */}
            <div className="text-left">
              <label htmlFor="username" className="text-sm font-semibold text-slate-700 dark:text-slate-350 mb-1.5 block">
                Username
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="text-left">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-sm font-semibold text-slate-700 dark:text-slate-350 block">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>
              <div className="relative rounded-lg shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <KeyRound className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                />
              </div>
            </div>

          </div>

          <div>
            <button
              type="submit"
              disabled={loadingState}
              className="group relative flex w-full justify-center items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 py-2.5 px-4 text-sm font-bold text-white transition-all shadow-lg shadow-sky-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingState ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Demo Details Note */}
        {mockMode && (
          <div className="mt-4 rounded-xl border border-amber-200/50 dark:border-amber-900/30 bg-amber-500/5 p-4 text-left">
            <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300">Quick Seed login (Mock mode active):</h4>
            <p className="mt-1 text-xxs text-amber-700 dark:text-amber-400 leading-normal">
              Username: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 font-bold rounded">admin</code><br />
              Password: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 font-bold rounded">admin</code>
            </p>
          </div>
        )}

        <div className="mt-6 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors">
              Sign up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
