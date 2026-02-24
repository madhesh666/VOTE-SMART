import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { GlassCard, Input, Button, Spinner } from '../components/UI';
import { supabase } from '../lib/supabase';
import { ShieldPlus, Smartphone, Camera, CheckCircle } from 'lucide-react';

export const AdminRegister = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    phone: '',
    password: '',
    otp: ''
  });

  const handleNext = () => {
    if (step === 1) {
      if (!formData.username || !formData.password) {
        setError('Please fill all fields');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (formData.otp.length !== 6) {
        setError('Enter 6-digit OTP');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setError('');

    try {
      const email = `${formData.username}@admin.ckcet.edu.in`;
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            role: 'admin'
          }
        }
      });

      if (authError) throw authError;

      // Create profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user?.id,
        full_name: formData.fullName,
        phone: formData.phone,
        role: 'admin'
      });

      if (profileError) throw profileError;

      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Admin registration failed');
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <ShieldPlus size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Admin Sign Up</h2>
              <p className="text-white/40 text-sm">Step {step} of 3</p>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Input
                label="Full Name"
                placeholder="Administrator Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
              <Input
                label="Admin Username"
                placeholder="e.g. principal_office"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
              <Input
                label="Phone Number"
                placeholder="10-digit mobile"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <Button onClick={handleNext}>Next Step</Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 text-center"
            >
              <div className="flex justify-center">
                <div className="bg-blue-600/20 p-6 rounded-full">
                  <Smartphone size={48} className="text-blue-500" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Security Verification</h3>
                <p className="text-white/40 text-sm">Enter the verification code sent to {formData.phone}</p>
              </div>
              <Input
                label=""
                placeholder="6-digit OTP"
                className="text-center text-2xl"
                value={formData.otp}
                onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
              />
              <Button onClick={handleNext}>Verify Identity</Button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 text-center"
            >
              <div className="flex justify-center">
                <div className="bg-blue-600/20 p-6 rounded-full">
                  <Camera size={48} className="text-blue-500" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Admin Face ID</h3>
                <p className="text-white/40 text-sm">Simulating biometric registration for admin access</p>
              </div>
              <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center border border-white/10">
                <CheckCircle size={48} className="text-green-500" />
              </div>
              <Button onClick={handleRegister} disabled={loading}>
                {loading ? <Spinner /> : 'Complete Admin Setup'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && <p className="text-red-400 text-sm text-center mt-4">{error}</p>}

        <p className="mt-8 text-center text-white/40 text-sm">
          Already have an admin account?{' '}
          <Link to="/admin-login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
            Login
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};
