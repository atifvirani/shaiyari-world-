
import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../App';
import { Shayari } from '../types';
import ShayariCard from '../components/ShayariCard';
import Footer from '../components/Footer';

const Home: React.FC = () => {
  const { session } = useAuth();
  const [shayaris, setShayaris] = useState<Shayari[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShayaris = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('shayaris')
        .select(`
          *,
          profiles!shayaris_user_id_fkey (id, username, avatar_url)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase query error:', error.message, error.details);
        throw error;
      }

      if (data && session?.user) {
        // Fetch user's likes to show highlighted heart
        const { data: userLikes, error: likesError } = await supabase
          .from('likes')
          .select('shayari_id')
          .eq('user_id', session.user.id);

        if (likesError) {
          console.warn('Could not fetch user likes:', likesError.message);
        }

        const likedIds = new Set(userLikes?.map(l => l.shayari_id));
        const enrichedData = data.map(s => ({
          ...s,
          user_has_liked: likedIds.has(s.id)
        }));
        setShayaris(enrichedData);
      } else {
        setShayaris(data || []);
      }
    } catch (error: any) {
      console.error('Error fetching shayaris:', error.message || error);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchShayaris();
  }, [fetchShayaris]);

  return (
    <div className="w-full">
      <header className="py-8 mb-6">
        <h1 className="text-3xl font-bold text-black mb-2">The Feed</h1>
        <p className="text-[#64748B] italic">Curated words for the soulful heart.</p>
      </header>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : shayaris.length > 0 ? (
        <div className="flex flex-col">
          {shayaris.map((s) => (
            <ShayariCard key={s.id} shayari={s} onUpdate={fetchShayaris} />
          ))}
          <Footer />
        </div>
      ) : (
        <div className="text-center py-20 bg-[#F8FAFC] rounded-lg border border-dashed border-[#CBD5E1]">
          <p className="text-[#94A3B8]">No shayaris yet. Be the first to write one!</p>
        </div>
      )}
    </div>
  );
};

export default Home;
