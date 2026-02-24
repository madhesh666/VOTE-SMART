import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Vote } from 'lucide-react';
import { Spinner } from '../components/UI';

export const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1541339907198-e08756eaa589?auto=format&fit=crop&q=80&w=2000")' }}
      >
        <div className="absolute inset-0 bg-slate-950/60 backdrop-brightness-[0.6]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center"
      >
        <div className="flex flex-col items-center gap-6">
          <motion.div
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="bg-blue-600 p-6 rounded-[2.5rem] shadow-2xl shadow-blue-600/40"
          >
            <Vote size={80} className="text-white" />
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-6xl font-black text-white tracking-tighter">VoteSmart</h1>
            <div className="h-1 w-24 bg-blue-500 mx-auto rounded-full" />
            <p className="text-blue-200/80 font-medium tracking-widest uppercase text-sm">
              CKCET Autonomous — Student Election System
            </p>
          </div>

          <div className="mt-12">
            <Spinner />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
