import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeeApi, policiesApi, systemApi } from '../api';
import { Users, FileText, CheckCircle2, ShieldAlert, Heart, Activity, UserPlus, FileSignature, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, mockMode } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    totalPolicies: 0,
  });

  const [connection, setConnection] = useState({
    ping: 'loading',
    health: 'loading',
    source: 'unknown',
  });

  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch employees lists
      const empRes = await employeeApi.list(1, 1000);
      const employees = empRes.data.items || [];
      const total = employees.length;
      const active = employees.filter(e => e.is_active).length;
      const inactive = total - active;

      // Fetch policies
      const policiesRes = await policiesApi.list(1, 1000);
      const policies = policiesRes.data.items || [];

      setStats({
        totalEmployees: total,
        activeEmployees: active,
        inactiveEmployees: inactive,
        totalPolicies: policies.length,
      });

      // Health checks
      const pingRes = await systemApi.ping();
      const healthRes = await systemApi.health();

      setConnection({
        ping: pingRes.data.status || 'ok',
        health: healthRes.data.status || 'healthy',
        source: pingRes.data.source || 'api',
      });
    } catch (err) {
      console.error('Error fetching dashboard statistics:', err);
      setConnection({
        ping: 'failed',
        health: 'failed',
        source: 'api',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [mockMode]); // Refetch if mock mode changes

  return (
    <div className="space-y-6">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.first_name || 'Admin'}!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Here's a quick summary of the HR management identity services.
          </p>
        </div>
        <div>
          <button 
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            <Activity className="h-4 w-4" />
            Refresh Stats
          </button>
        </div>
      </div>

      {/* Connection & Mode Indicator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
        {/* Mock database indicator */}
        {mockMode ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/30 bg-amber-500/5 p-4 transition-colors">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-800 dark:text-amber-300">Mock Database Mode Active</h4>
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-450 leading-relaxed">
                The frontend is running on local fallback storage. Any changes to employees or settings are persistent in your browser's localStorage. You can toggle this off in the navigation bar to query the live backend server.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-250 dark:border-emerald-900/30 bg-emerald-500/5 p-4 transition-colors">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 font-semibold">Live Backend Mode Active</h4>
              <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-450 leading-relaxed">
                The application is successfully dispatching real HTTP queries to your identity backend services at <code className="bg-emerald-100 dark:bg-emerald-900/40 px-1 py-0.5 rounded font-mono font-bold">http://localhost:8000</code>.
              </p>
            </div>
          </div>
        )}

        {/* API Health Check */}
        <div className="flex flex-col justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 transition-colors">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-2.5">
            <Heart className="h-4.5 w-4.5 text-red-500 fill-red-500" />
            Backend System Health
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
              <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Ping Status</span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold mt-1.5 capitalize ${connection.ping === 'failed' ? 'text-red-500' : 'text-emerald-500'}`}>
                <span className={`h-2 w-2 rounded-full ${connection.ping === 'failed' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                {connection.ping}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
              <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Service Check</span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold mt-1.5 capitalize ${connection.health === 'failed' ? 'text-red-500' : 'text-emerald-500'}`}>
                <span className={`h-2 w-2 rounded-full ${connection.health === 'failed' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                {connection.health}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
        
        {/* Total Employees */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Employees</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {loading ? '...' : stats.totalEmployees}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center text-sky-600 dark:text-sky-400 shadow-sm border border-sky-100 dark:border-sky-900/30">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Active Employees */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Active Status</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {loading ? '...' : stats.activeEmployees}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-emerald-900/30">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        {/* Inactive Employees */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Inactive Status</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {loading ? '...' : stats.inactiveEmployees}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-650 dark:text-slate-400 shadow-sm border border-slate-100 dark:border-slate-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>

        {/* Total Policies */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex items-center justify-between transition-colors">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Company Policies</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {loading ? '...' : stats.totalPolicies}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-400 shadow-sm border border-violet-100 dark:border-violet-900/30">
            <FileText className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Quick Action Shortcuts & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        
        {/* Quick Actions Shortcuts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-2 transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            Identity Operations Shortcuts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <Link 
              to="/employees"
              className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl border border-slate-150 hover:border-sky-500 dark:border-slate-800 dark:hover:border-sky-500/80 bg-slate-50/50 hover:bg-sky-500/5 dark:bg-slate-950/20 dark:hover:bg-sky-950/10 text-center transition-all group"
            >
              <UserPlus className="h-6 w-6 text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform" />
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-250">Add Employee</div>
              <p className="text-xxs text-slate-400 leading-normal">Register personal details</p>
            </Link>

            <Link 
              to="/settings?tab=policies"
              className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl border border-slate-150 hover:border-sky-500 dark:border-slate-800 dark:hover:border-sky-500/80 bg-slate-50/50 hover:bg-sky-500/5 dark:bg-slate-950/20 dark:hover:bg-sky-950/10 text-center transition-all group"
            >
              <FileSignature className="h-6 w-6 text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform" />
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-250">Create Policy</div>
              <p className="text-xxs text-slate-400 leading-normal">Configure guidelines document</p>
            </Link>

            <Link 
              to="/settings"
              className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl border border-slate-150 hover:border-sky-500 dark:border-slate-800 dark:hover:border-sky-500/80 bg-slate-50/50 hover:bg-sky-500/5 dark:bg-slate-950/20 dark:hover:bg-sky-950/10 text-center transition-all group"
            >
              <Settings className="h-6 w-6 text-amber-600 dark:text-amber-450 group-hover:scale-110 transition-transform" />
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-250">Configure LDAP</div>
              <p className="text-xxs text-slate-400 leading-normal">Setup server directory sync</p>
            </Link>

          </div>
        </div>

        {/* System parameters summary */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            Active Integrations
          </h3>
          <ul className="space-y-4 text-xs font-semibold text-slate-650 dark:text-slate-450">
            <li className="flex items-center justify-between">
              <span>LDAP Sync Directory</span>
              <span className="px-2 py-0.5 rounded-full text-xxs font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                Configure Ready
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>Outlook Calendar Link</span>
              <span className="px-2 py-0.5 rounded-full text-xxs font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                Configure Ready
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>Disciplinary Warn System</span>
              <span className="px-2 py-0.5 rounded-full text-xxs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-450">
                Operational
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>Bonus Points Ledger</span>
              <span className="px-2 py-0.5 rounded-full text-xxs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-450">
                Active
              </span>
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
