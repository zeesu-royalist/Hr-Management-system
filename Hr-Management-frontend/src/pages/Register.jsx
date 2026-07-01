import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { User, Mail, KeyRound, UserPlus, Loader2, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    is_staff: false,
    is_superuser: false,
  });
  const [loadingState, setLoadingState] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: val });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.email.trim() || !formData.password) {
      setFormError('Please fill out all required fields.');
      return;
    }
    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    setLoadingState(true);
    setFormError('');

    try {
      await register(formData);
      setSuccessMsg('Account registered successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setFormError(err.message || 'Registration failed. Try a different username or email.');
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-600 text-white font-bold text-lg mb-3 shadow-md shadow-sky-600/20">HR</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Create Account</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Register a new system user
          </p>
        </div>

        {formError && <Alert type="error" message={formError} />}
        {successMsg && <Alert type="success" message={successMsg} />}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          
          {/* Row for Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-left">
              <label htmlFor="first_name" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
                First Name
              </label>
              <input
                id="first_name"
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Jane"
                className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
              />
            </div>
            <div className="text-left">
              <label htmlFor="last_name" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
                Last Name
              </label>
              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Doe"
                className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
              />
            </div>
          </div>

          {/* Username Input */}
          <div className="text-left">
            <label htmlFor="username" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
              Username <span className="text-red-500">*</span>
            </label>
            <div className="relative rounded-lg shadow-sm">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="janedoe"
                className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
              />
            </div>
          </div>

          {/* Email Input */}
          <div className="text-left">
            <label htmlFor="email" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
              Email Address <span className="text-red-500">*</span>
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
                value={formData.email}
                onChange={handleChange}
                placeholder="jane.doe@horilla.com"
                className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="text-left">
            <label htmlFor="password" className="text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1 block">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative rounded-lg shadow-sm">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <KeyRound className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="block w-full rounded-lg border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
              />
            </div>
          </div>

          {/* Staff Roles Checkboxes */}
          <div className="flex gap-6 py-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                name="is_staff"
                type="checkbox"
                checked={formData.is_staff}
                onChange={handleChange}
                className="rounded border-slate-300 dark:border-slate-800 text-sky-600 focus:ring-sky-600/50"
              />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Request Staff Role</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                name="is_superuser"
                type="checkbox"
                checked={formData.is_superuser}
                onChange={handleChange}
                className="rounded border-slate-300 dark:border-slate-800 text-sky-600 focus:ring-sky-600/50"
              />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Request Superuser</span>
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loadingState}
              className="group relative flex w-full justify-center items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 py-2.5 px-4 text-sm font-bold text-white transition-all shadow-lg shadow-sky-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingState ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Register
                  <UserPlus className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
