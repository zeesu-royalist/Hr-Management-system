import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import Alert from '../components/Alert';
import { User, Mail, Shield, Save, Key, Loader2 } from 'lucide-react';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
  });

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [activeTab, setActiveTab] = useState('info'); // 'info' or 'password'
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
    setAlertInfo({ type: '', message: '' });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    setAlertInfo({ type: '', message: '' });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setAlertInfo({ type: '', message: '' });

    try {
      await authApi.updateMe({
        username: profileData.username,
        email: profileData.email,
        first_name: profileData.first_name,
        last_name: profileData.last_name,
      });
      await refreshUser();
      setAlertInfo({ type: 'success', message: 'Profile details updated successfully!' });
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.detail || 'Failed to update profile.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordData.old_password || !passwordData.new_password) {
      setAlertInfo({ type: 'error', message: 'Please enter both old and new passwords.' });
      return;
    }
    if (passwordData.new_password !== passwordData.confirm_password) {
      setAlertInfo({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    if (passwordData.new_password.length < 6) {
      setAlertInfo({ type: 'error', message: 'New password must be at least 6 characters long.' });
      return;
    }

    setPasswordLoading(true);
    setAlertInfo({ type: '', message: '' });

    try {
      await authApi.changePassword(passwordData.old_password, passwordData.new_password);
      setAlertInfo({ type: 'success', message: 'Password updated successfully!' });
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.detail || 'Failed to change password. Please verify your old password.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Account Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal identity information and password controls.
        </p>
      </div>

      {alertInfo.message && (
        <Alert 
          type={alertInfo.type} 
          message={alertInfo.message} 
          onClose={() => setAlertInfo({ type: '', message: '' })} 
        />
      )}

      {/* Profile Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col md:flex-row transition-colors duration-200">
        
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-4 space-y-1 shrink-0 bg-slate-50/50 dark:bg-slate-950/20">
          <button
            onClick={() => { setActiveTab('info'); setAlertInfo({ type: '', message: '' }); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === 'info'
                ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-450'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850'
            }`}
          >
            <User className="h-4.5 w-4.5" />
            General Information
          </button>
          <button
            onClick={() => { setActiveTab('password'); setAlertInfo({ type: '', message: '' }); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === 'password'
                ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-450'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850'
            }`}
          >
            <Key className="h-4.5 w-4.5" />
            Security & Password
          </button>
        </div>

        {/* Tab Forms panel */}
        <div className="flex-1 p-6 sm:p-8 text-left">
          
          {activeTab === 'info' && (
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <Shield className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Profile Details</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* First Name */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    First Name
                  </label>
                  <input
                    name="first_name"
                    type="text"
                    value={profileData.first_name}
                    onChange={handleProfileChange}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    Last Name
                  </label>
                  <input
                    name="last_name"
                    type="text"
                    value={profileData.last_name}
                    onChange={handleProfileChange}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

                {/* Username (Protected) */}
                <div>
                  <label className="text-xs font-bold text-slate-450 dark:text-slate-500 mb-1.5 block">
                    Username
                  </label>
                  <input
                    name="username"
                    type="text"
                    value={profileData.username}
                    onChange={handleProfileChange}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                    disabled
                  />
                </div>

                {/* Email address */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20 disabled:opacity-50"
                >
                  {profileLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
                  Save Settings
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <Key className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Security Credentials</h3>
              </div>

              <div className="space-y-4 max-w-md">
                
                {/* Old Password */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    Current Password
                  </label>
                  <input
                    name="old_password"
                    type="password"
                    required
                    value={passwordData.old_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

                {/* New Password */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    New Password
                  </label>
                  <input
                    name="new_password"
                    type="password"
                    required
                    value={passwordData.new_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-400 mb-1.5 block">
                    Confirm New Password
                  </label>
                  <input
                    name="confirm_password"
                    type="password"
                    required
                    value={passwordData.confirm_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
                  />
                </div>

              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20 disabled:opacity-50"
                >
                  {passwordLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
                  Change Password
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};

export default Profile;
