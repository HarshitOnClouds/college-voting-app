'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { useApi } from '../../lib/api';
import { useAuthContext } from '../../context/AuthContext';
import { PlusCircle, Trash2, Calendar, Clock, Sparkles, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';

export default function OrganizeElectionPage() {
  const router = useRouter();
  const api = useApi();
  const { role, isLoadingDbUser } = useAuthContext();

  // Election form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Candidates list state
  const [candidates, setCandidates] = useState([]);
  const [candName, setCandName] = useState('');
  const [candBio, setCandBio] = useState('');
  const [candManifesto, setCandManifesto] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);



  const handleAddCandidate = (e) => {
    e.preventDefault();
    if (!candName.trim()) return;

    setCandidates([
      ...candidates,
      {
        id: Date.now(),
        name: candName.trim(),
        bio: candBio.trim(),
        manifesto: candManifesto.trim(),
      },
    ]);

    setCandName('');
    setCandBio('');
    setCandManifesto('');
  };

  const handleRemoveCandidate = (id) => {
    setCandidates(candidates.filter((c) => c.id !== id));
  };

  const handleSubmitElection = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title || !startTime || !endTime) {
      setErrorMsg("Please fill out all required election scheduling fields.");
      return;
    }

    if (new Date(endTime) <= new Date(startTime)) {
      setErrorMsg("Voting close time must be strictly after the start time.");
      return;
    }

    if (candidates.length < 2) {
      setErrorMsg("An official election requires at least 2 candidates on the ballot.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/api/elections/request', {
        title,
        description,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        candidates: candidates.map((c) => ({
          name: c.name,
          bio: c.bio,
          manifesto: c.manifesto,
        })),
      });

      setSuccessMsg(`Election proposal #${res.data.id} submitted successfully! It is now pending administrative verification.`);
    } catch (err) {
      console.error("Error submitting election proposal:", err);
      setErrorMsg(err.response?.data?.error || "Failed to submit election proposal.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Institutional Balloting Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Propose New Campus Election</h1>
          <p className="mt-2 text-slate-600 text-base">
            Configure election parameters, voting windows, and official candidate rosters for university review.
          </p>
        </div>

        {successMsg ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-8 text-center shadow-lg my-8 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Proposal Submitted!</h2>
            <p className="mt-2 text-slate-600 max-w-lg mx-auto">{successMsg}</p>
            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitElection} className="space-y-8">
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Section 1: Election Metadata */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" /> 1. Election Parameters & Scheduling
              </h2>

              <div className="grid gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Election Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Student Senate Presidential Election 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-900 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Description & Guidelines</label>
                  <textarea
                    rows={3}
                    placeholder="Provide voter eligibility criteria or academic platform description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-900 bg-slate-50/50"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-blue-600" /> Voting Start Date & Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 bg-slate-50/50 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-600" /> Voting Close Date & Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 bg-slate-50/50 font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Candidate Builder */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                <span>2. Candidate Roster Configuration</span>
                <span className="text-xs font-semibold px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                  {candidates.length} Added
                </span>
              </h2>

              {/* Added Candidates List */}
              {candidates.length > 0 && (
                <div className="mb-8 grid sm:grid-cols-2 gap-4">
                  {candidates.map((cand, idx) => (
                    <div
                      key={cand.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <h4 className="font-bold text-slate-900">{cand.name}</h4>
                        </div>
                        {cand.bio && <p className="text-xs text-slate-600 mt-1 italic">&ldquo;{cand.bio}&rdquo;</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCandidate(cand.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Candidate Sub-form */}
              <div className="p-6 rounded-2xl bg-blue-50/40 border border-blue-100 space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Add Candidate to Ballot</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Candidate Name *"
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Short Academic Bio / Major"
                    value={candBio}
                    onChange={(e) => setCandBio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Official Platform & Campaign Manifesto..."
                  value={candManifesto}
                  onChange={(e) => setCandManifesto(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleAddCandidate}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" /> Add Candidate
                </button>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="px-6 py-3.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all flex items-center gap-2"
              >
                {submitting ? 'Submitting Proposal...' : 'Submit Proposal for Verification'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
