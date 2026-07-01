'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import Navbar from '../components/Navbar';
import { useApi } from '../lib/api';
import { useAuthContext } from '../context/AuthContext';
import {
  Vote,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Lock,
  UserCheck,
  HelpCircle,
  ChevronDown,
  Award,
  PlusCircle,
  Zap,
  AlertCircle
} from 'lucide-react';

export default function Home() {
  const { isSignedIn } = useUser();
  const { role, isAcademicEmail } = useAuthContext();
  const api = useApi();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/elections/');
        setElections(res.data || []);
      } catch (err) {
        console.error("Failed to load elections:", err);
        // Fallback for demo or when signed out if server needs auth
        setElections([]);
      } finally {
        setLoading(false);
      }
    };

    fetchElections();
  }, [api]);

  const activeElections = elections.filter((e) => e.status === 'active');
  const upcomingElections = elections.filter((e) => e.status === 'approved');

  const faqItems = [
    {
      q: "How does UniVote ensure my ballot remains completely anonymous?",
      a: "Our backend decouples voter identification credentials from the cryptographic vote tally. While our SQL database records that your student ID participated (preventing duplicate voting), your candidate selection is stored without personal identifiers."
    },
    {
      q: "Can I alter or retract my vote after submitting my ballot?",
      a: "No. To protect election integrity and mirror official institutional balloting standards, all cast votes are permanent once submitted and cryptographically committed."
    },
    {
      q: "Who is eligible to propose and organize new university elections?",
      a: "Verified student council officers, faculty advisors, and designated campus organizers promoted by university administrators can propose elections through the Organize Portal."
    },
    {
      q: "When are official election results published?",
      a: "To prevent voter biasing, live vote counts are strictly locked during active polling. Immediate visual breakdowns and Recharts analytics are unlocked automatically the moment the election window closes."
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-900 text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8 border-b border-indigo-900/50 shadow-inner">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center">
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight max-w-4xl leading-tight">
            Secure Online <br className="hidden sm:inline" />
            <span className="text-blue-400 bg-clip-text ">
              Voting Platform
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-blue-100 max-w-2xl font-medium leading-relaxed drop-shadow">
            Experience secure, transparent, and tamper-proof online voting. Built for academic institutions with strict one-student-one-vote cryptographic verification.
          </p>

          {/* Metric Pills */}
          {/* <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-4xl">
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shadow-lg">
              <span className="text-2xl sm:text-3xl font-extrabold text-white block drop-shadow">100%</span>
              <span className="text-xs text-blue-100 font-semibold uppercase tracking-wide">Voter Anonymity</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shadow-lg">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-300 block drop-shadow">RSA-256</span>
              <span className="text-xs text-blue-100 font-semibold uppercase tracking-wide">Clerk Auth Verified</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shadow-lg">
              <span className="text-2xl sm:text-3xl font-extrabold text-sky-200 block drop-shadow">&lt; 50ms</span>
              <span className="text-xs text-blue-100 font-semibold uppercase tracking-wide">Atomic SQL Queries</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shadow-lg">
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-300 block drop-shadow">Zero</span>
              <span className="text-xs text-blue-100 font-semibold uppercase tracking-wide">Duplicate Ballots</span>
            </div>
          </div> */}

          {!isSignedIn && (
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                href="/sign-in"
                className="px-8 py-4 rounded-2xl font-bold text-blue-950 bg-white hover:bg-blue-50 shadow-xl shadow-blue-500/10 transition-all hover:-translate-y-0.5 flex items-center gap-2"
              >
                Sign In with College Email <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#how-it-works"
                className="px-8 py-4 rounded-2xl font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
              >
                Learn How It Works
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Main Dashboard / Active Roster */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {isSignedIn && !isAcademicEmail && (
          <div className="mb-10 p-5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 flex items-center gap-3.5 shadow-sm">
            <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <h4 className="font-bold text-base text-rose-950">pls login with student email id, you cant vote right now</h4>
              <p className="text-sm mt-0.5 text-rose-800 font-medium">
                Our institutional voting protocol requires an email domain ending in <code className="bg-rose-100 px-1.5 py-0.5 rounded font-mono font-bold text-rose-900">.ac.in</code> or <code className="bg-rose-100 px-1.5 py-0.5 rounded font-mono font-bold text-rose-900">.edu</code>.
              </p>
            </div>
          </div>
        )}

        {/* Role Action Control Center Banner */}
        {role && (
          <div className="mb-14 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-indigo-800/60 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-5 z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/15 shadow-inner">
                {role === 'admin' ? <ShieldCheck className="w-7 h-7 text-rose-400" /> : <Sparkles className="w-7 h-7 text-blue-400" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-indigo-200 border border-white/10">
                    {role === 'admin' ? 'Administrator Action Center' : role === 'organizer' ? 'Organizer Control Panel' : 'Student Voter & Proposer Portal'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1.5 tracking-tight">
                  {role === 'admin' ? 'System Governance & Scheduling Console' : 'Propose & Participate in Campus Elections'}
                </h2>
                <p className="text-xs sm:text-sm text-indigo-200/90 mt-1 max-w-xl leading-relaxed">
                  {role === 'admin'
                    ? 'Manage active rosters, review pending student ballot proposals, and schedule campus voting windows.'
                    : 'Submit new student council or club election proposals for official institutional review and schedule.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end z-10">
              <Link
                href="/organize"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-white text-slate-900 hover:bg-indigo-50 shadow-lg transition-all hover:-translate-y-0.5"
              >
                <PlusCircle className="w-4 h-4 text-indigo-600" />
                {role === 'admin' ? 'Schedule New Ballot' : 'Propose New Election'}
              </Link>
              {role === 'admin' && (
                <Link
                  href="/admin"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all hover:-translate-y-0.5 border border-rose-400/30"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Open Admin Console
                </Link>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-medium">Connecting to campus election repository...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Active Elections Section */}
            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping" />
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-200">Live Campus Voting Booths</h2>
                    <p className="text-sm text-slate-600">Official student elections open for voting today.</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-3.5 py-1.5 bg-emerald-100 text-emerald-800 rounded-full shadow-sm">
                  {activeElections.length} Active Now
                </span>
              </div>

              {activeElections.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Vote className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">No Live Ballots Active Right Now</h3>
                  <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                    Check back during scheduled campus election windows, or preview upcoming student ballots below.
                  </p>
                  <Link
                    href="/organize"
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-md"
                  >
                    <PlusCircle className="w-4 h-4" /> Propose New Election
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                  {activeElections.map((election) => (
                    <div
                      key={election.id}
                      className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" /> Live Polling
                          </span>
                          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-blue-600" /> Closes: {new Date(election.end_time).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {election.title}
                        </h3>
                        <p className="mt-3 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                          {election.description || "Official institutional campus election ballot."}
                        </p>
                      </div>
                      <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Cryptographic Audit Active
                        </span>
                        <Link
                          href={`/elections/${election.id}`}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 transition-all hover:scale-105"
                        >
                          Enter Voting Booth <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming / Approved Elections Section */}
            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-200">Upcoming Campus Elections</h2>
                  <p className="text-sm text-slate-600">Approved student council and faculty elections scheduled soon.</p>
                </div>
                <span className="text-xs font-bold px-3.5 py-1.5 bg-blue-100 text-blue-800 rounded-full">
                  {upcomingElections.length} Scheduled
                </span>
              </div>

              {upcomingElections.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center text-slate-500">
                  No upcoming elections currently scheduled.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                  {upcomingElections.map((election) => (
                    <div
                      key={election.id}
                      className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                            Approved & Scheduled
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" /> Starts: {new Date(election.start_time).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">{election.title}</h3>
                        <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                          {election.description || "Upcoming academic campus ballot."}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400">Preview Platform</span>
                        <Link
                          href={`/elections/${election.id}`}
                          className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          View Candidate Manifestos <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section: How UniVote Works Timeline */}
        <section id="how-it-works" className="mt-24 pt-16 border-t border-slate-200/80">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Transparent Protocol</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-200 mt-2">
              How Campus Elections Work
            </h2>
            <p className="mt-3 text-slate-600 text-base">
              Our 3-step institutional balloting workflow guarantees frictionless student participation and uncompromised cryptographic audit integrity.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-blue-300 transition-all">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <UserCheck className="w-7 h-7" />
              </div>
              <span className="text-xs font-extrabold text-blue-600 tracking-wider">STEP 01</span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Institutional SSO Verification</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Log in securely using your official college email via Clerk. Our automated sync checks student enrollment records to establish voting eligibility.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-all">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <Award className="w-7 h-7" />
              </div>
              <span className="text-xs font-extrabold text-indigo-600 tracking-wider">STEP 02</span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Explore Platforms & Manifestos</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Browse detailed candidate biographies, policy objectives, and campaign platforms before making an informed academic decision.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-all">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <Lock className="w-7 h-7" />
              </div>
              <span className="text-xs font-extrabold text-emerald-600 tracking-wider">STEP 03</span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Cast Encrypted Ballot</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Submit your official ballot. Database constraints strictly enforce one vote per student while keeping candidate choices 100% anonymous.
              </p>
            </div>
          </div>
        </section>

        {/* Section: FAQ Accordion */}
        <section className="mt-24 pt-16 border-t border-slate-200/80 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center justify-center gap-1.5">
              <HelpCircle className="w-4 h-4" /> Common Questions
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-6 text-left font-bold text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-base sm:text-lg">{item.q}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transform transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
