import React from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { ShieldAlert, ArrowLeft, Vote } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-white rounded-3xl p-12 border border-slate-200/80 shadow-sm max-w-lg mx-auto">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">Error 404</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Ballot Box Not Found</h1>
          <p className="mt-3 text-slate-600 text-sm leading-relaxed">
            The election or institutional portal page you are looking for does not exist in our cryptographic records or may have expired.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Elections Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
