'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { useApi } from '../../lib/api';
import { useAuthContext } from '../../context/AuthContext';
import { ShieldCheck, Users, Vote, CheckCircle, XCircle, Clock, AlertTriangle, RefreshCw, ChevronDown, ChevronUp, Eye, FileText, User, Calendar, Award } from 'lucide-react';

export default function AdminConsolePage() {
  const api = useApi();
  const { role, isLoadingDbUser } = useAuthContext();

  const [activeTab, setActiveTab] = useState('elections'); // 'elections' | 'users'
  const [elections, setElections] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  // Rejection reason state
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [electionsRes, usersRes] = await Promise.all([
        api.get('/api/admin/elections'),
        api.get('/api/admin/users'),
      ]);
      setElections(electionsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoadingDbUser && role === 'admin') {
      fetchAdminData();
    }
  }, [isLoadingDbUser, role]);

  if (!isLoadingDbUser && role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-20 text-center">
          <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm max-w-md mx-auto">
            <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-slate-900">Administrator Access Required</h1>
            <p className="mt-2 text-sm text-slate-600">
              Only verified university system administrators can access governance and moderation controls.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const handleApproveElection = async (id) => {
    try {
      await api.post(`/api/admin/elections/${id}/approve`);
      setActionMessage(`Election #${id} successfully approved and scheduled.`);
      fetchAdminData();
    } catch (err) {
      alert("Failed to approve election.");
    }
  };

  const handleRejectElection = async (id) => {
    try {
      await api.post(`/api/admin/elections/${id}/reject`, { reason: rejectReason });
      setActionMessage(`Election #${id} rejected.`);
      setRejectingId(null);
      setRejectReason('');
      fetchAdminData();
    } catch (err) {
      alert("Failed to reject election.");
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await api.patch(`/api/admin/users/${userId}/role`, { role: newRole });
      setActionMessage(`User role updated to ${newRole.toUpperCase()}.`);
      fetchAdminData();
    } catch (err) {
      alert("Failed to update user role.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> Institutional Governance Console
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">System Administration</h1>
            <p className="mt-1 text-slate-600">Moderate proposed elections and manage campus user access privileges.</p>
          </div>

          <button
            onClick={fetchAdminData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
          </button>
        </div>

        {actionMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800 flex items-center justify-between">
            <span>{actionMessage}</span>
            <button onClick={() => setActionMessage(null)} className="text-xs underline text-emerald-700">Dismiss</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 mb-8">
          <button
            onClick={() => setActiveTab('elections')}
            className={`flex items-center gap-2 px-6 py-3.5 font-bold text-sm border-b-2 transition-all ${
              activeTab === 'elections'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Vote className="w-4 h-4" /> Election Moderation Queue
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-6 py-3.5 font-bold text-sm border-b-2 transition-all ${
              activeTab === 'users'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" /> Campus User Rosters
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : activeTab === 'elections' ? (
          <div className="space-y-4">
            {elections.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
                No elections in the system repository yet.
              </div>
            ) : (
              elections.map((election) => {
                const isExpanded = expandedId === election.id;
                return (
                  <div
                    key={election.id}
                    className={`bg-white rounded-2xl border transition-all shadow-sm overflow-hidden ${
                      isExpanded ? 'border-indigo-500 shadow-md ring-2 ring-indigo-500/10' : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                              election.status === 'pending'
                                ? 'bg-amber-100 text-amber-800 animate-pulse'
                                : election.status === 'approved'
                                ? 'bg-blue-100 text-blue-800'
                                : election.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {election.status}
                          </span>
                          <span className="text-xs font-medium text-slate-400">ID #{election.id}</span>
                          {election.organizer && (
                            <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-500" /> Proposer: {election.organizer.name}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">{election.title}</h3>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" /> Start: {new Date(election.start_time).toLocaleString()}
                          </span>
                          <span>•</span>
                          <span>End: {new Date(election.end_time).toLocaleString()}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : election.id)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                            isExpanded
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Eye className="w-4 h-4" />
                          {isExpanded ? 'Hide Details' : `Inspect Details & Candidates (${election.candidates?.length || 0})`}
                          {isExpanded ? <ChevronUp className="w-4 h-4 ml-0.5" /> : <ChevronDown className="w-4 h-4 ml-0.5" />}
                        </button>

                        {election.status === 'pending' && (
                          <>
                            {rejectingId === election.id ? (
                              <div className="flex items-center gap-2 bg-rose-50 p-1.5 rounded-xl border border-rose-200">
                                <input
                                  type="text"
                                  placeholder="Reason for rejection..."
                                  value={rejectReason}
                                  onChange={(e) => setRejectReason(e.target.value)}
                                  className="px-3 py-1.5 rounded-lg border border-rose-300 text-xs outline-none bg-white w-48"
                                />
                                <button
                                  onClick={() => handleRejectElection(election.id)}
                                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setRejectingId(null)}
                                  className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-800"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  onClick={() => setRejectingId(election.id)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors"
                                >
                                  <XCircle className="w-4 h-4" /> Reject
                                </button>
                                <button
                                  onClick={() => handleApproveElection(election.id)}
                                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
                                >
                                  <CheckCircle className="w-4 h-4" /> Approve & Schedule
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Expanded Inspection Section */}
                    {isExpanded && (
                      <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-6">
                        {/* Overview & Description */}
                        <div>
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-indigo-600" /> Proposal & Election Description
                          </h4>
                          <div className="bg-white p-4 rounded-xl border border-slate-200/80 text-sm text-slate-700 leading-relaxed">
                            {election.description || <span className="italic text-slate-400">No general description provided for this ballot.</span>}
                          </div>
                        </div>

                        {/* Proposer Info */}
                        {election.organizer && (
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                                {election.organizer.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase">Proposer / Organizer</span>
                                <p className="text-sm font-bold text-slate-900">{election.organizer.name}</p>
                                <p className="text-xs text-slate-500">{election.organizer.email}</p>
                              </div>
                            </div>

                            {election.rejection_reason && (
                              <div className="bg-rose-50 p-4 rounded-xl border border-rose-200/80">
                                <span className="text-[11px] font-bold text-rose-700 uppercase">Previous Rejection Reason</span>
                                <p className="text-sm font-medium text-rose-900 mt-0.5">{election.rejection_reason}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Candidates Section */}
                        <div>
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-indigo-600" /> Registered Candidate Rosters & Manifestos
                            </span>
                            <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 rounded-full text-[11px] font-bold">
                              {election.candidates?.length || 0} Candidates
                            </span>
                          </h4>

                          {!election.candidates || election.candidates.length === 0 ? (
                            <div className="bg-white p-6 rounded-xl border border-slate-200/80 text-center text-sm text-slate-500 italic">
                              No candidates registered for this ballot yet.
                            </div>
                          ) : (
                            <div className="grid md:grid-cols-2 gap-4">
                              {election.candidates.map((cand, idx) => (
                                <div key={cand.id || idx} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                                  <div>
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-black">
                                        #{idx + 1}
                                      </span>
                                      {cand.vote_count > 0 && (
                                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                          {cand.vote_count} Votes Cast
                                        </span>
                                      )}
                                    </div>
                                    <h5 className="text-base font-extrabold text-slate-900">{cand.name}</h5>
                                    {cand.bio && (
                                      <p className="text-xs text-slate-500 mt-1 italic line-clamp-2">
                                        "{cand.bio}"
                                      </p>
                                    )}
                                    <div className="mt-3 pt-3 border-t border-slate-100">
                                      <span className="text-[10px] font-bold uppercase text-indigo-600 tracking-wider">Candidate Platform & Manifesto</span>
                                      <p className="text-xs text-slate-700 mt-1 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                                        {cand.manifesto || "No detailed manifesto provided."}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* Users Tab */
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="p-4 pl-6">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">College Email</th>
                    <th className="p-4">Current Role</th>
                    <th className="p-4 pr-6">Change Access Privilege</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6 font-semibold text-slate-400">#{u.id}</td>
                      <td className="p-4 font-bold text-slate-900">{u.name}</td>
                      <td className="p-4 text-slate-600">{u.email}</td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                            u.role === 'admin'
                              ? 'bg-rose-100 text-rose-800'
                              : u.role === 'organizer'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 pr-6">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="student">Student Voter</option>
                          <option value="organizer">Election Organizer</option>
                          <option value="admin">System Administrator</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
