import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { GlassCard, Input, Button, Spinner } from '../components/UI';
import { supabase } from '../lib/supabase';
import { UserPlus, CheckCircle, Camera, Smartphone } from 'lucide-react';

export const StudentRegister = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    regNo: '',
    fullName: '',
    department: 'CSE',
    year: 'I',
    phone: '',
    dob: '', // Used as password
    otp: ''
  });

  const handleNext = () => {
    if (step === 1) {
      if (formData.regNo.length !== 12) {
        setError('Registration Number must be 12 digits');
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
      startCamera();
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Could not access camera');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setCapturedImage(dataUrl);
    
    // Stop camera stream
    const stream = video.srcObject as MediaStream;
    stream.getTracks().forEach(track => track.stop());
  };

  const handleRegister = async () => {
    setLoading(true);
    setError('');

    try {
      const email = `${formData.regNo}@ckcet.edu.in`;
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password: formData.dob,
        options: {
          data: {
            full_name: formData.fullName,
            reg_no: formData.regNo,
            department: formData.department,
            year: formData.year,
            phone: formData.phone,
            role: 'student',
            face_data: capturedImage
          }
        }
      });

      if (authError) throw authError;

      // Create profile in profiles table
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user?.id,
        full_name: formData.fullName,
        reg_no: formData.regNo,
        department: formData.department,
        year: formData.year,
        phone: formData.phone,
        role: 'student'
      });

      if (profileError) throw profileError;

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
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

      <GlassCard className="w-full max-w-xl relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <UserPlus size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Student Sign Up</h2>
              <p className="text-white/40 text-sm">Step {step} of 3</p>
            </div>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${step >= i ? 'bg-blue-500' : 'bg-white/10'}`} />
            ))}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Registration Number"
                  placeholder="12-digit ID"
                  value={formData.regNo}
                  onChange={(e) => setFormData({ ...formData, regNo: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                />
                <Input
                  label="Full Name"
                  placeholder="As per college records"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/70 ml-1">Department</label>
                  <select
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    {['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'].map(dept => (
                      <option key={dept} value={dept} className="bg-slate-900">{dept}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/70 ml-1">Year</label>
                  <select
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  >
                    {['I', 'II', 'III', 'IV'].map(year => (
                      <option key={year} value={year} className="bg-slate-900">{year}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  placeholder="10-digit mobile"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                />
              </div>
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
                <h3 className="text-xl font-bold text-white">OTP Verification</h3>
                <p className="text-white/40 text-sm">We've sent a 6-digit code to {formData.phone}</p>
              </div>
              <div className="flex justify-center gap-2">
                <Input
                  label=""
                  placeholder="Enter 6-digit OTP"
                  className="text-center text-2xl tracking-[1em]"
                  value={formData.otp}
                  onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                />
              </div>
              <div className="space-y-4">
                <Button onClick={handleNext}>Verify OTP</Button>
                <button className="text-blue-400 text-sm hover:underline">Resend Code</button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold text-white">Biometric Face Capture</h3>
                <p className="text-white/40 text-sm">Position your face within the frame for identity verification</p>
              </div>

              <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-white/10">
                {!capturedImage ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <div className="absolute inset-0 border-2 border-blue-500/50 rounded-full m-8 pointer-events-none" />
                    <button
                      onClick={capturePhoto}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white p-4 rounded-full text-slate-900 hover:bg-blue-500 hover:text-white transition-all"
                    >
                      <Camera size={24} />
                    </button>
                  </>
                ) : (
                  <div className="relative w-full h-full">
                    <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                    <div className="absolute top-4 right-4 bg-green-500 p-2 rounded-full text-white">
                      <CheckCircle size={20} />
                    </div>
                    <button
                      onClick={() => { setCapturedImage(null); startCamera(); }}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg text-white text-sm hover:bg-white/30 transition-all"
                    >
                      Retake Photo
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Button onClick={handleRegister} disabled={!capturedImage || loading}>
                  {loading ? <Spinner /> : 'Complete Registration'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && <p className="text-red-400 text-sm text-center mt-4">{error}</p>}

        <p className="mt-8 text-center text-white/40 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
            Login
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};
