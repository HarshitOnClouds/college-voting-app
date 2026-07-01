'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import Navbar from '../../../components/Navbar';
import { useApi } from '../../../lib/api';
import { useAuthContext } from '../../../context/AuthContext';
import { ArrowLeft, CheckCircle2, AlertCircle, Clock, Calendar, ShieldCheck, User, Award, BarChart3 } from 'lucide-react';

export default function ElectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const electionId = params?.id;
  const api = useApi();
  const { isSignedIn } = useUser();
  const { isAcademicEmail } = useAuthContext();

  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Voting modal state
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [voting, setVoting] = useState(false);
  const [voteSuccess, setVoteSuccess] = useState(false);
  const [voteError, setVoteError] = useState(null);

  useEffect(() => {
    if (!electionId) return;

    const fetchElectionDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/api/elections/${electionId}`);
        setElection(res.data);
      } catch (err) {
        console.error("Failed to fetch election details:", err);
        setError("Could not retrieve election ballot from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchElectionDetails();
  }, [electionId, api]);

  const handleCastVote = async () => {
    if (!selectedCandidate || !election) return;

    try {
      setVoting(true);
      setVoteError(null);
      await api.post('/api/votes/cast', {
        election_id: election.id,
        candidate_id: selectedCandidate.id,
      });
      setVoteSuccess(true);
    } catch (err) {
      console.error("Error casting vote:", err);
      if (err.response && err.response.status === 409) {
        setVoteError("Our cryptographic audit records indicate you have already cast your ballot for this election.");
      } else if (err.response && err.response.data && err.response.data.error) {
        setVoteError(err.response.data.error);
      } else {
        setVoteError("Failed to submit ballot. Please ensure voting window is currently active.");
      }
    } finally {
      setVoting(false);
    }
  };

  const now = new Date();
  const isClosed = election && (election.status === 'closed' || new Date(election.end_time) <= now);
  const isUpcoming = election && !isClosed && (election.status === 'approved' || new Date(election.start_time) > now);
  const isActive = election && !isClosed && !isUpcoming;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Elections Dashboard
        </Link>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-medium">Preparing official ballot roster...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-800">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-600" />
            <p className="font-semibold">{error}</p>
          </div>
        ) : !election ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-slate-500">Election not found.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Election Header Box */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : isClosed
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {isActive ? 'Live Voting Booth' : isClosed ? 'CLOSED' : 'UPCOMING'}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-blue-600" /> Institutional Audit Protected
                    </span>
                  </div>
                  <h1 className="text-3xl font-extrabold text-slate-900">{election.title}</h1>
                </div>

                {isClosed && (
                  <Link
                    href={`/results/${election.id}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md transition-all self-start md:self-auto"
                  >
                    <BarChart3 className="w-5 h-5" /> View Official Results
                  </Link>
                )}
              </div>

              <p className="text-slate-700 leading-relaxed text-base max-w-4xl">
                {election.description || "No specific guidelines provided for this ballot."}
              </p>

              <div className="mt-6 flex flex-wrap gap-6 pt-6 border-t border-slate-100 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                  <Calendar className="w-4 h-4 text-blue-600" /> Starts: {new Date(election.start_time).toLocaleString()}
                </span>
                <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                  <Clock className="w-4 h-4 text-indigo-600" /> Ends: {new Date(election.end_time).toLocaleString()}
                </span>
              </div>

              {isClosed && (
                <div className="mt-8 p-6 bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-slate-800">
                  <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <BarChart3 className="w-6 h-6 text-indigo-400" /> Voting Window Concluded
                    </h3>
                    <p className="text-sm text-slate-300 mt-1">
                      This institutional ballot has officially ended. Final audit results and analytics are now available.
                    </p>
                  </div>
                  <Link
                    href={`/results/${election.id}`}
                    className="px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md transition-all flex items-center gap-2 whitespace-nowrap"
                  >
                    View Official Analytics & Results
                  </Link>
                </div>
              )}

              {isUpcoming && (
                <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-2xl text-blue-950 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2 text-blue-900">
                      <Clock className="w-5 h-5 text-blue-600" /> Voting Not Yet Open
                    </h3>
                    <p className="text-sm text-blue-700 mt-1">
                      Ballot voting will begin on <strong className="font-semibold">{new Date(election.start_time).toLocaleString()}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {isSignedIn && !isAcademicEmail && (
                <div className="mt-8 p-6 bg-rose-50 border-2 border-rose-300 rounded-2xl text-rose-900 flex items-center gap-4 shadow-sm">
                  <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
                  <div>
                    <h3 className="text-lg font-bold text-rose-950">pls login with student email id, you cant vote right now</h3>
                    <p className="text-sm text-rose-800 mt-1 font-medium">
                      Cryptographic ballot verification requires an institutional student address ending in <code className="bg-rose-100 px-1.5 py-0.5 rounded font-mono font-bold text-rose-900">.ac.in</code> or <code className="bg-rose-100 px-1.5 py-0.5 rounded font-mono font-bold text-rose-900">.edu</code>.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Candidate Grid */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Award className="w-6 h-6 text-blue-600" /> Official Candidate Roster
              </h2>

              {(!election.candidates || election.candidates.length === 0) ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-500">
                  No candidates listed for this ballot yet.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {election.candidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 font-bold flex items-center justify-center text-xl shadow-inner flex-shrink-0">
                            {cand.photo_url ? (
                              <img src={cand.photo_url} alt={cand.name} className="w-full h-full object-cover rounded-2xl" />
                            ) : (
                              cand.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-slate-900">{cand.name}</h3>
                            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                              Candidate #{cand.id}
                            </span>
                          </div>
                        </div>

                        {cand.bio && (
                          <p className="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                            &ldquo;{cand.bio}&rdquo;
                          </p>
                        )}

                        {cand.manifesto && (
                          <div className="mb-4">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                              Platform & Manifesto
                            </h4>
                            <p className="text-sm text-slate-700 leading-relaxed max-h-32 overflow-y-auto pr-1">
                              {cand.manifesto}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100">
                        {isActive && (!isSignedIn || isAcademicEmail) ? (
                          <button
                            onClick={() => {
                              setSelectedCandidate(cand);
                              setVoteSuccess(false);
                              setVoteError(null);
                            }}
                            className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm transition-all hover:scale-[1.01]"
                          >
                            Vote for {cand.name}
                          </button>
                        ) : (
                          <button
                            disabled
                            className={`w-full py-3 rounded-xl font-semibold cursor-not-allowed border ${
                              isSignedIn && !isAcademicEmail && isActive
                                ? 'text-rose-600 bg-rose-50 border-rose-200'
                                : 'text-slate-400 bg-slate-100 border-slate-200/60'
                            }`}
                          >
                            {isSignedIn && !isAcademicEmail && isActive
                              ? 'Student Email Required (.ac.in/.edu)'
                              : isClosed
                              ? 'Voting Closed'
                              : 'Voting Not Yet Open'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Cast Vote Confirmation Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100">
            {voteSuccess ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">Ballot Confirmed!</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Your vote for <strong className="text-slate-900">{selectedCandidate.name}</strong> has been securely recorded and verified.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => {
                      setSelectedCandidate(null);
                      router.push('/');
                    }}
                    className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-slate-900">Confirm Official Ballot</h3>
                <p className="mt-2 text-sm text-slate-600">
                  You are preparing to cast your one institutional ballot for:
                </p>

                <div className="my-6 p-4 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-lg">
                    {selectedCandidate.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg">{selectedCandidate.name}</h4>
                    <span className="text-xs text-blue-700 font-semibold">{election?.title}</span>
                  </div>
                </div>

                {voteError && (
                  <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <span>{voteError}</span>
                  </div>
                )}

                <p className="text-xs text-slate-500 italic mb-6">
                  Note: Once submitted, cryptographic audit logs prevent duplicate voting. Ballots are final.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedCandidate(null)}
                    disabled={voting}
                    className="flex-1 py-3 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCastVote}
                    disabled={voting}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    {voting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Submitting...
                      </>
                    ) : (
                      'Confirm Vote'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
