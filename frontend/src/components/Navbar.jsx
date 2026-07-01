'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser, useClerk } from '@clerk/nextjs';
import { useAuthContext } from '../context/AuthContext';
import { Vote, ShieldCheck, PlusCircle, LayoutDashboard, Sparkles, LogOut, AlertTriangle } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const { signOut } = useClerk();
  const { role, isLoadingDbUser } = useAuthContext();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const getRoleBadge = () => {
    if (isLoadingDbUser) {
      return <span className="animate-pulse bg-slate-200 h-6 w-16 rounded-full inline-block"></span>;
    }
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-rose-600" /> Admin
          </span>
        );
      case 'organizer':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Organizer
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-sm">
            Student Voter
          </span>
        );
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 border-b border-slate-200/80 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-0 md:h-16 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="w-full md:w-auto flex items-center justify-between">
            {/* Brand / Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Vote className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-transparent">
                  UniVote
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-blue-600">
                  Academic Elections
                </span>
              </div>
            </Link>

            {/* Right Actions on Mobile */}
            <div className="flex md:hidden items-center gap-2.5">
              {isSignedIn ? (
                <div className="flex items-center gap-2">
                  {getRoleBadge()}
                  <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 shadow-sm"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/sign-in"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          {isSignedIn && (
            <nav className="flex items-center justify-center gap-1 sm:gap-2 w-full md:w-auto overflow-x-auto py-1 border-t md:border-t-0 border-slate-100">
              <Link
                href="/"
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  pathname === '/'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Dashboard</span>
              </Link>

              <Link
                href="/organize"
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  pathname === '/organize'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Propose Election</span>
              </Link>

              {role === 'admin' && (
                <Link
                  href="/admin"
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    pathname === '/admin'
                      ? 'bg-rose-500 text-white shadow-md font-extrabold'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Admin Console</span>
                </Link>
              )}
            </nav>
          )}

          {/* Right Actions & User Profile on Desktop */}
          <div className="hidden md:flex items-center gap-4">
            {isSignedIn ? (
              <div className="flex items-center gap-3">
                {getRoleBadge()}
                <div className="pl-2 border-l border-slate-200 flex items-center">
                  <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200 transition-all shadow-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
              >
                Sign In with College ID
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Popup Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 text-center relative">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 shadow-inner">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Confirm Sign Out</h3>
            <p className="text-sm text-slate-600 mt-2 font-medium leading-relaxed">
              Are you sure you want to log out of your institutional campus voting account?
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 px-4 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  signOut({ redirectUrl: '/sign-in' });
                }}
                className="flex-1 py-2.5 px-4 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors text-sm shadow-md shadow-rose-500/20"
              >
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
