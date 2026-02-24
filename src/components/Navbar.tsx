import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Vote, LogOut, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Navbar = () => {
  const { user, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 px-6 py-4">
      <div className="max-w-7xl mx-auto bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3 flex items-center justify-between shadow-lg">
        <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Vote size={20} />
          </div>
          <span>VoteSmart</span>
        </Link>

        <div className="flex items-center gap-6">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                {isAdmin ? <ShieldCheck size={16} className="text-blue-400" /> : <User size={16} />}
                <span>{user.email?.split('@')[0]}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-medium"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex gap-4">
              <Link to="/login" className="text-white/80 hover:text-white text-sm font-medium">Login</Link>
              <Link to="/register" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
