
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';
import { Mail, ArrowRight } from 'lucide-react';

const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Email is required');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin
        }
      });

      if (error) throw error;
      toast.success('Check your email for the magic link!', { duration: 6000 });
    } catch (error: any) {
      toast.error(error.message || 'Error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] p-8 rounded-2xl shadow-sm text-center">
        <div className="w-16 h-16 bg-[#F1F5F9] rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Mail className="text-[#475569]" size={32} />
        </div>
        
        <h2 className="text-2xl font-bold text-black mb-2">Welcome Back</h2>
        <p className="text-[#64748B] mb-8">Enter your email to receive a magic link for instant access.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <input
              type="email"
              placeholder="name@example.com"
              className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#475569]/20 transition-all text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#475569] text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-[#334155] transition-all disabled:opacity-50"
          >
            {loading ? 'Sending link...' : 'Send Magic Link'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
        
        <p className="mt-8 text-[10px] text-[#94A3B8] uppercase tracking-widest font-bold">
          No password needed. Simple. Secure.
        </p>
      </div>
    </div>
  );
};

export default Auth;
