import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const getInitials = (username) => {
    if (!username) return 'AI';
    return username.substring(0, 2).toUpperCase();
  };

  return (
    <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-rose-500 fill-rose-500/20" />
          <span className="font-display font-bold text-lg md:text-xl tracking-tight text-white">
            PromptAI
          </span>
        </NavLink>

        {/* Links */}
        <div className="flex items-center space-x-4 md:space-x-8">
          {user ? (
            <>
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                    isActive
                      ? 'text-white border-b-2 border-rose-500'
                      : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) =>
                  `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                    isActive
                      ? 'text-white border-b-2 border-rose-500'
                      : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                History
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                    isActive
                      ? 'text-white border-b-2 border-rose-500'
                      : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                Log In
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                    isActive
                      ? 'text-white border-b-2 border-rose-500'
                      : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                Register
              </NavLink>
            </>
          )}
          <NavLink
            to="/pricing"
            className={({ isActive }) =>
              `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                isActive
                  ? 'text-white border-b-2 border-rose-500'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            Pricing
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                isActive
                  ? 'text-white border-b-2 border-rose-500'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `text-xs md:text-sm font-semibold tracking-wide pb-1 transition-all duration-200 ${
                isActive
                  ? 'text-white border-b-2 border-rose-500'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            Contact
          </NavLink>
        </div>

        {/* Right Actions */}
        {user && (
          <div className="flex items-center space-x-3">
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
              user.plan === 'enterprise' 
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                : user.plan === 'pro'
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/30'
            }`}>
              {user.plan || 'free'}
            </span>
            <span className="hidden md:inline text-xs text-slate-400 font-semibold">
              {user.username}
            </span>
            <div className="h-7 w-7 md:h-8 md:w-8 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold text-[10px] md:text-xs flex items-center justify-center border border-rose-500/30 shadow-md shadow-rose-500/10">
              {getInitials(user.username)}
            </div>
            <button
              onClick={logout}
              title="Log Out"
              className="text-slate-400 hover:text-red-400 transition-colors p-1"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
