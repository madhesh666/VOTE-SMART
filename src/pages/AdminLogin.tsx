import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { GlassCard, Input, Button } from '../components/UI';
import { supabase } from '../lib/supabase';
import { ShieldCheck } from 'lucide-react';

export const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Admins use username@admin.ckcet.edu.in
      const email = `${username}@admin.ckcet.edu.in`;
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Invalid admin credentials');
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

      <GlassCard className="w-full max-w-md relative z-10 border-blue-500/20">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-600/20">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white">Admin Portal</h2>
          <p className="text-white/50 mt-2">Secure access for election administrators</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <Input
            label="Admin Username"
            placeholder="e.g. principal_office"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

          <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500">
            {loading ? 'Authenticating...' : 'Admin Login'}
          </Button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-xl text-left">
            <p className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">Admin Demo Setup</p>
            <p className="text-white/60 text-xs">Username: <span className="text-white font-mono">admin</span></p>
            <p className="text-white/60 text-xs">Password: <span className="text-white font-mono">admin123</span></p>
            <p className="text-white/30 text-[10px] mt-2 italic">* Register via "Register Admin" first</p>
          </div>
          <p className="text-white/40 text-sm">
            Need an admin account?{' '}
            <Link to="/admin-register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
              Register Admin
            </Link>
          </p>
          <div className="pt-4 border-t border-white/5">
            <Link to="/login" className="text-white/30 hover:text-white/60 text-xs transition-colors">
              Back to Student Portal
            </Link>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
