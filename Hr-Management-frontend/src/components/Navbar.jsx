import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, Sun, Moon, Database, Menu, User, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ onMenuToggle }) => {
  const { user, logout, mockMode, toggleMock } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-200">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        
        {/* Left Side: Brand Logo and Hamburger */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="md:hidden rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 focus:outline-none"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-slate-900 dark:text-white tracking-wide">
            <span className="bg-sky-600 text-white p-1.5 rounded-lg text-sm font-black shadow-md shadow-sky-600/20">HR</span>
            <span className="hidden sm:inline font-semibold">Horilla Identity</span>
          </Link>
        </div>

        {/* Right Side: Options & Profile */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mock Mode Alert Toggle */}
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40">
            <Database className={`h-4 w-4 ${mockMode ? 'text-amber-500 animate-pulse' : 'text-slate-400'}`} />
            <span className="hidden md:inline text-xs font-semibold text-amber-800 dark:text-amber-300">
              Mock Database
            </span>
            <button
              onClick={() => toggleMock(!mockMode)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${mockMode ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${mockMode ? 'translate-x-4' : 'translate-x-0'}`}
              />
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors duration-150"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-sky-600" />}
          </button>

          {/* Divider */}
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 focus:outline-none"
            >
              <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-950 flex items-center justify-center text-sky-700 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800 shadow-sm">
                {user?.first_name ? user.first_name[0].toUpperCase() : 'A'}
              </div>
              <div className="hidden lg:flex flex-col items-start text-left">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-none">
                  {user?.first_name || 'Admin'} {user?.last_name || ''}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  {user?.is_superuser ? 'Superuser' : user?.is_staff ? 'Staff' : 'Employee'}
                </span>
              </div>
            </button>

            {/* Dropdown panel */}
            {dropdownOpen && (
              <>
                {/* Backdrop overlay to close */}
                <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 mt-2.5 w-56 origin-top-right rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-xl ring-1 ring-black/5 focus:outline-none z-40 transition-colors duration-200">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 text-left lg:hidden">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {user?.first_name || 'Admin'} {user?.last_name || ''}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors mt-1"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
