import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  FaHeartbeat,
  FaBell,
  FaUserCircle,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaCalendarCheck,
  FaUserMd,
  FaUserShield,
} from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, unreadNotifsCount } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'doctor') return '/doctor';
    return '/patient';
  };

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <FaHeartbeat className="text-2xl" />
            </div>
            <div>
              <span className="text-2xl font-black bg-gradient-to-r from-teal-700 to-emerald-600 bg-clip-text text-transparent">
                DocCare
              </span>
              <span className="block text-[10px] tracking-widest uppercase font-bold text-slate-500 -mt-1">
                Health Services
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">
              Home
            </Link>
            <Link to="/doctors" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">
              Find Doctors
            </Link>
            <a href="/#specializations" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">
              Specializations
            </a>
            <a href="/#how-it-works" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">
              How It Works
            </a>
            <a href="/#why-us" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">
              Why Choose Us
            </a>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                {/* Notifications Link */}
                <Link
                  to="/notifications"
                  className="relative p-2.5 text-slate-600 hover:text-teal-600 hover:bg-slate-100 rounded-full transition-colors"
                  title="Notifications"
                >
                  <FaBell className="text-lg" />
                  {unreadNotifsCount > 0 && (
                    <span className="absolute top-1 right-1 bg-rose-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
                      {unreadNotifsCount}
                    </span>
                  )}
                </Link>

                {/* Profile menu */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdown(!profileDropdown)}
                    className="flex items-center gap-2.5 p-1.5 pl-3 border border-slate-200 rounded-full hover:border-teal-500 transition-all bg-white"
                  >
                    <span className="text-sm font-semibold text-slate-700 capitalize max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <img
                      src={user.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover border border-teal-500/30"
                    />
                  </button>

                  {/* Dropdown menu */}
                  {profileDropdown && (
                    <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-600 uppercase font-bold tracking-wider">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-100 text-teal-700 capitalize">
                          {user.role}
                        </span>
                      </div>

                      <Link
                        to={getDashboardLink()}
                        onClick={() => setProfileDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      >
                        {user.role === 'admin' ? <FaUserShield /> : user.role === 'doctor' ? <FaUserMd /> : <FaCalendarCheck />}
                        <span>Dashboard</span>
                      </Link>

                      {user.role === 'patient' && (
                        <Link
                          to="/my-appointments"
                          onClick={() => setProfileDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <FaCalendarCheck />
                          <span>My Bookings</span>
                        </Link>
                      )}

                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <FaUserCircle />
                        <span>Profile Settings</span>
                      </Link>

                      <div className="border-t border-slate-100 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                      >
                        <FaSignOutAlt />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-700 hover:text-teal-600 font-semibold px-4 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-teal-600/20 hover:shadow-lg transition-all"
                >
                  Book Appointment
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center space-x-2">
            {user && (
              <Link to="/notifications" className="p-2 relative text-slate-600">
                <FaBell />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    {unreadNotifsCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 font-medium"
          >
            Home
          </Link>
          <Link
            to="/doctors"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 font-medium"
          >
            Find Doctors
          </Link>
          {user ? (
            <>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-teal-600 font-semibold"
              >
                Dashboard ({user.role})
              </Link>
              {user.role === 'patient' && (
                <Link
                  to="/my-appointments"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-slate-700 font-medium"
                >
                  My Appointments
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                My Profile
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="block w-full text-left py-2 text-rose-600 font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="pt-4 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-teal-600 text-white font-semibold shadow-md"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
