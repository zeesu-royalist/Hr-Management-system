import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api';
import Alert from '../components/Alert';
import { Mail, Loader2, ArrowLeft, Send } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loadingState, setLoadingState] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setFormError('Please enter your email address.');
      return;
    }

    setLoadingState(true);
    setFormError('');
    setSuccessMsg('');

    try {
      await authApi.forgotPassword(email);
      setSuccessMsg('If the email is registered, we have sent instructions to reset your password.');
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to trigger password recovery. Please try again.');
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl">
        
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Recover Password</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter your email to receive a password reset token
          </p>
        </div>

        {formError && <Alert type="error" message={formError} />}
        {successMsg && (
          <div className="space-y-4">
            <Alert type="success" message={successMsg} />
            <div className="p-3 bg-sky-500/5 border border-sky-200 dark:border-sky-900/30 rounded-xl text-left">
              <p className="text-xs text-sky-850 dark:text-sky-400 leading-normal">
                <strong>Testing Note:</strong> Since you might be running in Mock Mode, you can proceed directly to update your credentials by clicking the reset page below:
              </p>
              <Link
                to="/reset-password?token=mock-token-123"
                className="mt-2 block text-xs font-bold text-sky-600 dark:text-sky-450 hover:underline"
              >
                Go to Reset Password screen &rarr;
              </Link>
            </div>
          </div>
        )}

        {!successMsg && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="text-left">
              <label htmlFor="email" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
                Email Address
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError('');
                  }}
                  placeholder="jane.doe@horilla.com"
                  className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                />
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
                    Send Reset Link
                    <Send className="h-4 w-4" />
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

export default ForgotPassword;
