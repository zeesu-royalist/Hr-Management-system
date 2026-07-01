import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api';
import Alert from '../components/Alert';
import { KeyRound, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [formData, setFormData] = useState({ new_password: '', confirm_password: '' });
  const [loadingState, setLoadingState] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setFormError('Reset token is missing or invalid. Please request a new link.');
      return;
    }
    if (!formData.new_password || !formData.confirm_password) {
      setFormError('Please enter both password fields.');
      return;
    }
    if (formData.new_password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.new_password !== formData.confirm_password) {
      setFormError('Passwords do not match.');
      return;
    }

    setLoadingState(true);
    setFormError('');

    try {
      await authApi.resetPassword(token, formData.new_password);
      setSuccessMsg('Your password has been reset successfully! Redirecting to sign in...');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl">
        
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Reset Password</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Create a secure new password for your account
          </p>
        </div>

        {formError && <Alert type="error" message={formError} />}
        {successMsg && <Alert type="success" message={successMsg} />}

        {!token && (
          <div className="p-4 bg-red-550/5 border border-red-200 dark:border-red-900/30 rounded-xl text-left text-sm text-red-800 dark:text-red-400">
            Error: No reset token was found in the URL. Please request a new recovery link from the Forgot Password screen.
          </div>
        )}

        {token && !successMsg && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              
              {/* New Password */}
              <div className="text-left">
                <label htmlFor="new_password" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
                  New Password
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <KeyRound className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="new_password"
                    name="new_password"
                    type="password"
                    required
                    value={formData.new_password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="text-left">
                <label htmlFor="confirm_password" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
                  Confirm Password
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <KeyRound className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type="password"
                    required
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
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
                    Update Password
                    <CheckCircle className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-900 dark:text-slate-450 dark:hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ResetPassword;
