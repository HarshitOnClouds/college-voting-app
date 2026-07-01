'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import { useApi } from '../../../lib/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { ArrowLeft, Award, Lock, BarChart3, Users, CheckCircle2, Trophy } from 'lucide-react';

const CHART_COLORS = ['#2563eb', '#4f46e5', '#7c3aed', '#db2777', '#ea580c', '#059669'];

export default function ResultsDetailPage() {
  const params = useParams();
  const electionId = params?.id;
  const api = useApi();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!electionId) return;

    const fetchResults = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/api/results/${electionId}`);
        setData(res.data);
      } catch (err) {
        console.error("Error fetching results:", err);
        if (err.response?.status === 403) {
          setError("Official Ballot Tally Locked: Results are strictly withheld until the election voting window concludes.");
        } else {
          setError("Could not load election results from backend audit repository.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [electionId, api]);

  const results = data?.results || [];
  const totalVotes = results.reduce((sum, c) => sum + (c.vote_count || 0), 0);
  const sortedResults = [...results].sort((a, b) => b.vote_count - a.vote_count);
  const winner = sortedResults.length > 0 && sortedResults[0].vote_count > 0 ? sortedResults[0] : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Elections Dashboard
        </Link>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-medium">Verifying cryptographic vote counts...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto shadow-sm">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Ballot Box Locked</h2>
            <p className="mt-3 text-slate-600 text-sm leading-relaxed">{error}</p>
          </div>
        ) : !data ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
            No results found.
          </div>
        ) : (
          <div className="space-y-10">
            {/* Header / Winner Banner */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30 mb-4">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Official Concluded Tally
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold">{data.title}</h1>
                  <p className="mt-2 text-slate-300 text-sm">
                    Verified Campus Turnout: <strong className="text-white">{totalVotes}</strong> total student ballots recorded.
                  </p>
                </div>

                {winner && (
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-extrabold shadow-lg">
                      <Trophy className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider text-amber-300 font-bold">Projected Winner</span>
                      <h3 className="text-2xl font-black text-white">{winner.name}</h3>
                      <span className="text-xs font-semibold text-blue-200">
                        {winner.vote_count} Votes ({totalVotes > 0 ? ((winner.vote_count / totalVotes) * 100).toFixed(1) : 0}%)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chart Section */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" /> Vote Distribution Graph
              </h2>

              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sortedResults} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 600 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                      formatter={(value) => [`${value} Votes`, 'Tally']}
                    />
                    <Bar dataKey="vote_count" radius={[8, 8, 0, 0]} maxBarSize={64}>
                      {sortedResults.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed Tally Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Comprehensive Candidate Audit Table</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <th className="p-4 pl-6">Rank</th>
                      <th className="p-4">Candidate Name</th>
                      <th className="p-4">Total Verified Ballots</th>
                      <th className="p-4 pr-6">Vote Share (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {sortedResults.map((cand, idx) => {
                      const pct = totalVotes > 0 ? ((cand.vote_count / totalVotes) * 100).toFixed(1) : 0;
                      return (
                        <tr key={cand.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 pl-6 font-bold text-slate-400">#{idx + 1}</td>
                          <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                            {cand.name}
                            {idx === 0 && cand.vote_count > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                Winner
                              </span>
                            )}
                          </td>
                          <td className="p-4 font-semibold text-slate-700">{cand.vote_count}</td>
                          <td className="p-4 pr-6">
                            <div className="flex items-center gap-3">
                              <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-blue-600 h-full rounded-full transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-bold text-slate-700 text-xs">{pct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
