import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';
import { GlassCard, Button, Input, Spinner } from '../components/UI';
import { Plus, Trash2, BarChart3, Users, Vote, Calendar, UserPlus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const AdminDashboard = () => {
  const [elections, setElections] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'elections' | 'results'>('elections');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newElection, setNewElection] = useState({
    title: '',
    description: '',
    end_date: ''
  });

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      const { data, error } = await supabase
        .from('elections')
        .select(`
          *,
          candidates (*),
          votes (count)
        `);
      if (error) throw error;
      setElections(data || []);
    } catch (err) {
      console.error('Error fetching elections:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateElection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase.from('elections').insert({
        ...newElection,
        status: 'active'
      }).select();
      if (error) throw error;
      setElections([...elections, { ...data[0], candidates: [], votes: [{ count: 0 }] }]);
      setShowCreateModal(false);
      setNewElection({ title: '', description: '', end_date: '' });
    } catch (err) {
      console.error('Error creating election:', err);
    }
  };

  const deleteElection = async (id: string) => {
    if (!confirm('Are you sure you want to delete this election?')) return;
    try {
      const { error } = await supabase.from('elections').delete().eq('id', id);
      if (error) throw error;
      setElections(elections.filter(e => e.id !== id));
    } catch (err) {
      console.error('Error deleting election:', err);
    }
  };

  const fetchResults = async (electionId: string) => {
    try {
      const { data: candidates } = await supabase
        .from('candidates')
        .select('*')
        .eq('election_id', electionId);
      
      const { data: votes } = await supabase
        .from('votes')
        .select('candidate_id')
        .eq('election_id', electionId);

      const chartData = candidates?.map(c => ({
        name: c.full_name,
        votes: votes?.filter(v => v.candidate_id === c.id).length || 0
      })) || [];

      setResults(chartData);
    } catch (err) {
      console.error('Error fetching results:', err);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Spinner />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-white tracking-tight">Admin Control Center</h1>
            <p className="text-white/40 font-medium">Manage elections, candidates, and monitor live results</p>
          </div>
          <div className="flex bg-slate-900/60 p-1 rounded-2xl border border-white/10">
            <button
              onClick={() => setActiveTab('elections')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'elections' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-white/40 hover:text-white/60'}`}
            >
              Elections
            </button>
            <button
              onClick={() => setActiveTab('results')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'results' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-white/40 hover:text-white/60'}`}
            >
              Live Results
            </button>
          </div>
        </div>

        {activeTab === 'elections' ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Vote size={20} className="text-blue-500" />
                Active Elections
              </h2>
              <Button onClick={() => setShowCreateModal(true)} className="w-auto py-2 px-4 flex items-center gap-2">
                <Plus size={18} />
                Create Election
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {elections.map(election => (
                <GlassCard key={election.id} className="p-6 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-blue-600/10 p-3 rounded-2xl text-blue-500">
                      <Calendar size={24} />
                    </div>
                    <button onClick={() => deleteElection(election.id)} className="text-white/20 hover:text-red-400 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{election.title}</h3>
                  <p className="text-white/40 text-sm mb-6 flex-1">{election.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-white/30 text-[10px] uppercase font-black tracking-widest mb-1">Candidates</p>
                      <p className="text-white font-bold text-lg">{election.candidates?.length || 0}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-white/30 text-[10px] uppercase font-black tracking-widest mb-1">Total Votes</p>
                      <p className="text-white font-bold text-lg">{election.votes?.[0]?.count || 0}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="text-xs py-2">Edit</Button>
                    <Button variant="secondary" className="text-xs py-2 flex items-center gap-2">
                      <UserPlus size={14} />
                      Add Candidate
                    </Button>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1 space-y-4">
                <h3 className="text-lg font-bold text-white">Select Election</h3>
                <div className="space-y-2">
                  {elections.map(e => (
                    <button
                      key={e.id}
                      onClick={() => fetchResults(e.id)}
                      className="w-full text-left p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/80 hover:text-white"
                    >
                      <p className="font-bold text-sm">{e.title}</p>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">{e.votes?.[0]?.count || 0} Votes Cast</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3">
                <GlassCard className="h-[500px] flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <BarChart3 size={20} className="text-blue-500" />
                      Voting Statistics
                    </h3>
                  </div>

                  {results.length > 0 ? (
                    <div className="flex-1 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={results}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            stroke="rgba(255,255,255,0.4)" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis 
                            stroke="rgba(255,255,255,0.4)" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                            {results.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#6366f1'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-white/20">
                      <BarChart3 size={64} className="mb-4" />
                      <p className="font-bold">Select an election to view results</p>
                    </div>
                  )}
                </GlassCard>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Election Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md"
          >
            <GlassCard>
              <h3 className="text-2xl font-bold text-white mb-6">Create New Election</h3>
              <form onSubmit={handleCreateElection} className="space-y-4">
                <Input
                  label="Election Title"
                  placeholder="e.g. Student Council President 2026"
                  value={newElection.title}
                  onChange={(e) => setNewElection({ ...newElection, title: e.target.value })}
                  required
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/70 ml-1">Description</label>
                  <textarea
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    rows={3}
                    value={newElection.description}
                    onChange={(e) => setNewElection({ ...newElection, description: e.target.value })}
                    required
                  />
                </div>
                <Input
                  label="End Date"
                  type="date"
                  value={newElection.end_date}
                  onChange={(e) => setNewElection({ ...newElection, end_date: e.target.value })}
                  required
                />
                <div className="pt-4 flex gap-3">
                  <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                  <Button type="submit">Create Election</Button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </div>
  );
};
