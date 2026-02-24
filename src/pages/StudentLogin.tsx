import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { GlassCard, Input, Button } from '../components/UI';
import { supabase } from '../lib/supabase';
import { LogIn } from 'lucide-react';

export const StudentLogin = () => {
  const [regNo, setRegNo] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regNo.length !== 12) {
      setError('Registration Number must be 12 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Students use regNo@ckcet.edu.in as email and DOB as password
      const email = `${regNo}@ckcet.edu.in`;
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: dob,
      });

      if (authError) throw authError;
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-slate-950">
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1541339907198-e08756eaa589?auto=format&fit=crop&q=80&w=2000")' }}
      >
        <div className="absolute inset-0 bg-slate-950/60 backdrop-brightness-[0.6]" />
      </div>

      <GlassCard className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-600/20">
            <LogIn className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white">Student Login</h2>
          <p className="text-white/50 mt-2">Enter your credentials to access the voting portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <Input
            label="Registration Number"
            placeholder="12-digit number"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value.replace(/\D/g, '').slice(0, 12))}
            required
          />
          <Input
            label="Date of Birth"
            type="password"
            placeholder="YYYY-MM-DD"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
          />

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm text-center"
            >
              {error}
            </motion.p>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login to Vote'}
          </Button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-xl text-left">
            <p className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">Demo Credentials</p>
            <p className="text-white/60 text-xs">Reg No: <span className="text-white font-mono">123456789012</span></p>
            <p className="text-white/60 text-xs">DOB: <span className="text-white font-mono">2000-01-01</span></p>
            <p className="text-white/30 text-[10px] mt-2 italic">* Register first with these to enable login</p>
          </div>
          <p className="text-white/40 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
              Sign Up
            </Link>
          </p>
          <div className="pt-4 border-t border-white/5">
            <Link to="/admin-login" className="text-white/30 hover:text-white/60 text-xs transition-colors">
              Admin Access
            </Link>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
