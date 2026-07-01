'use client';

import React from 'react';
import Link from 'next/link';
import { Vote, ShieldCheck, Lock, Award, Heart, Github, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                <Vote className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                UniVote
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Official institutional online voting portal. Powered by cryptographic verification and strict one-student-one-vote database constraints to guarantee democratic campus integrity.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" /> 256-Bit SSL & Clerk Identity Protected
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Campus Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-400 transition-colors">
                  Elections Dashboard
                </Link>
              </li>
              <li>
                <Link href="/organize" className="hover:text-blue-400 transition-colors">
                  Organize New Election
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blue-400 transition-colors">
                  Governance Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Guidelines */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Ballot Guidelines</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-blue-500" /> Strictly Anonymous Ballots
              </li>
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-indigo-500" /> Verified Student ID Required
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Immutable Audit Records
              </li>
            </ul>
          </div>

          {/* Institutional Compliance */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Support & Ethics</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              If you experience login issues or suspect election irregularities, please report directly to the University Student Conduct & Elections Board.
            </p>
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-slate-300">
              <span className="font-semibold text-white block">Elections Board Hotline</span>
              elections.board@university.edu
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} UniVote College Platform. All institutional rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Campus Ballot</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Protocol</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
