import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Ticket,
  BarChart3,
  LogOut,
  User,
  ShieldCheck,
  Bell,
  Sparkles,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isStaff, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-8">
            <Link to={isStaff ? '/dashboard' : '/tickets'} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-indigo-950/20 ring-1 ring-white/20 group-hover:scale-[1.03] transition-all">
                <Ticket className="w-5 h-5 text-indigo-200 group-hover:text-white transition-colors" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                  {user ? (isStaff ? 'Staff/Admin Dashboard' : 'Customer Dashboard') : 'Customer Dashboard'}
                </span>
                <span className="text-[11px] font-medium text-slate-400 tracking-normal">
                  Enterprise Support Portal
                </span>
              </div>
            </Link>

            {/* Navigation Tabs */}
            {user && (
              <nav className="hidden md:flex items-center gap-1.5 p-1 bg-slate-100/70 rounded-xl border border-slate-200/60">
                {isStaff && (
                  <Link
                    to="/dashboard"
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${isActive('/dashboard')
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Analytics</span>
                  </Link>
                )}
                <Link
                  to="/tickets"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${isActive('/tickets')
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    }`}
                >
                  <Ticket className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{isStaff ? 'Ticket Queue' : 'My Tickets'}</span>
                </Link>
              </nav>
            )}
          </div>

          {/* Right Action Area */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* User Section */}
                <div className="flex items-center gap-3 pl-2 sm:pl-3 border-l border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-slate-100 border border-indigo-200/60 flex items-center justify-center text-indigo-700 font-bold text-xs shadow-xs">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                    </div>

                    <div className="hidden sm:flex flex-col items-start leading-tight">
                      <span className="text-xs font-bold text-slate-800">{user.name}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 capitalize">
                        {isStaff && <ShieldCheck className="w-2.5 h-2.5" />}
                        {user.role}
                      </span>
                    </div>
                  </div>

                  {/* Sign Out Button */}
                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 transition-all border border-transparent hover:border-rose-100"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/70 rounded-xl transition-all"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-all"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
