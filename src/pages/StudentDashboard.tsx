import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { GlassCard, Button, Spinner } from '../components/UI';
import { Vote, User, Calendar, Award, X, CheckCircle2 } from 'lucide-react';

interface Candidate {
  id: string;
  full_name: string;
  department: string;
  year: string;
  manifesto: string;
  photo_url?: string;
}

interface Election {
  id: string;
  title: string;
  description: string;
  end_date: string;
  candidates: Candidate[];
}

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [votedElections, setVotedElections] = useState<string[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [activeElectionId, setActiveElectionId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch elections with candidates
      const { data: electionsData, error: electionsError } = await supabase
        .from('elections')
        .select(`
          *,
          candidates (*)
        `)
        .eq('status', 'active');

      if (electionsError) throw electionsError;
      setElections(electionsData || []);

      // Fetch user's votes
      if (user) {
        const { data: votesData } = await supabase
          .from('votes')
          .select('election_id')
          .eq('student_id', user.id);
        
        setVotedElections(votesData?.map(v => v.election_id) || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (electionId: string, candidateId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase.from('votes').insert({
        election_id: electionId,
        candidate_id: candidateId,
        student_id: user.id
      });

      if (error) throw error;

      setVotedElections([...votedElections, electionId]);
      setSelectedCandidate(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Vote error:', err);
      alert('Failed to cast vote. Please try again.');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Spinner />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-white tracking-tight">
              Welcome, <span className="text-blue-500">{user?.user_metadata?.full_name || 'Student'}</span>
            </h1>
            <p className="text-white/40 font-medium">
              {user?.user_metadata?.department} • Year {user?.user_metadata?.year} • {user?.user_metadata?.reg_no}
            </p>
          </div>
          <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-4">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Award size={24} />
            </div>
            <div>
              <p className="text-white/40 text-xs uppercase font-bold tracking-wider">Active Elections</p>
              <p className="text-white font-bold text-xl">{elections.length}</p>
            </div>
          </div>
        </div>

        {/* Elections List */}
        <div className="space-y-8">
          {elections.length === 0 ? (
            <GlassCard className="text-center py-16">
              <Vote size={48} className="text-white/20 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white">No active elections</h3>
              <p className="text-white/40">Check back later for upcoming student body elections.</p>
            </GlassCard>
          ) : (
            elections.map(election => (
              <div key={election.id} className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-600 w-1 h-8 rounded-full" />
                  <h2 className="text-2xl font-bold text-white">{election.title}</h2>
                  <div className="ml-auto flex items-center gap-2 text-white/40 text-sm">
                    <Calendar size={16} />
                    <span>Ends {new Date(election.end_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {election.candidates.map(candidate => (
                    <motion.div
                      key={candidate.id}
                      whileHover={{ y: -5 }}
                      onClick={() => {
                        if (!votedElections.includes(election.id)) {
                          setSelectedCandidate(candidate);
                          setActiveElectionId(election.id);
                        }
                      }}
                      className={`cursor-pointer group relative ${votedElections.includes(election.id) ? 'opacity-60 grayscale' : ''}`}
                    >
                      <GlassCard className="p-0 overflow-hidden border-white/5 group-hover:border-blue-500/30 transition-colors">
                        <div className="aspect-[4/3] relative">
                          <img 
                            src={candidate.photo_url || `https://picsum.photos/seed/${candidate.id}/400/300`} 
                            alt={candidate.full_name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                          <div className="absolute bottom-4 left-4 right-4">
                            <h4 className="text-xl font-bold text-white">{candidate.full_name}</h4>
                            <p className="text-white/60 text-sm">{candidate.department} • Year {candidate.year}</p>
                          </div>
                        </div>
                        <div className="p-4 flex items-center justify-between bg-slate-900/40">
                          <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">View Manifesto</span>
                          {votedElections.includes(election.id) && (
                            <div className="flex items-center gap-2 text-green-400 font-bold text-sm">
                              <CheckCircle2 size={16} />
                              <span>Voted</span>
                            </div>
                          )}
                        </div>
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Manifesto Modal */}
      <AnimatePresence>
        {selectedCandidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCandidate(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl"
            >
              <GlassCard className="p-0 overflow-hidden max-h-[90vh] flex flex-col">
                <div className="relative h-64">
                  <img 
                    src={selectedCandidate.photo_url || `https://picsum.photos/seed/${selectedCandidate.id}/800/400`} 
                    alt={selectedCandidate.full_name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
                  <button 
                    onClick={() => setSelectedCandidate(null)}
                    className="absolute top-4 right-4 bg-slate-950/40 hover:bg-slate-950/60 p-2 rounded-full text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <div className="absolute bottom-6 left-8">
                    <h3 className="text-3xl font-black text-white">{selectedCandidate.full_name}</h3>
                    <p className="text-blue-400 font-bold">{selectedCandidate.department} • Year {selectedCandidate.year}</p>
                  </div>
                </div>

                <div className="p-8 overflow-y-auto space-y-6">
                  <div className="space-y-4">
                    <h5 className="text-white/40 uppercase text-xs font-black tracking-[0.2em]">Candidate Manifesto</h5>
                    <div className="text-white/80 leading-relaxed whitespace-pre-wrap text-lg italic font-serif">
                      "{selectedCandidate.manifesto}"
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10">
                    <Button 
                      onClick={() => activeElectionId && handleVote(activeElectionId, selectedCandidate.id)}
                      className="h-14 text-lg"
                    >
                      Confirm Vote for {selectedCandidate.full_name.split(' ')[0]}
                    </Button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Animation Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-blue-600/20 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[3rem] p-12 text-center shadow-2xl"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="bg-green-500 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-white"
              >
                <CheckCircle2 size={48} />
              </motion.div>
              <h2 className="text-3xl font-black text-slate-900 mb-2">Vote Cast Successfully!</h2>
              <p className="text-slate-500 font-medium">Your contribution to democracy is recorded.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
