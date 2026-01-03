
import React, { useState } from 'react';
import { Search as SearchIcon, Filter } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Shayari } from '../types';
import ShayariCard from '../components/ShayariCard';
import { useAuth } from '../App';

const Search: React.FC = () => {
  const { session } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Shayari[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('shayaris')
        .select(`
          *,
          profiles!shayaris_user_id_fkey (id, username, avatar_url)
        `)
        .ilike('content', `%${query}%`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && session?.user) {
        const { data: userLikes } = await supabase
          .from('likes')
          .select('shayari_id')
          .eq('user_id', session.user.id);

        const likedIds = new Set(userLikes?.map(l => l.shayari_id));
        const enrichedData = data.map(s => ({
          ...s,
          user_has_liked: likedIds.has(s.id)
        }));
        setResults(enrichedData);
      } else {
        setResults(data || []);
      }
    } catch (error: any) {
      console.error('Search error:', error.message || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <header className="py-8">
        <h1 className="text-3xl font-bold text-black mb-6">Explore</h1>
        
        <form onSubmit={handleSearch} className="relative mb-8">
          <input
            type="text"
            placeholder="Search keywords, emotions, themes..."
            className="w-full pl-12 pr-12 py-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#475569]/20 transition-all text-black"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={20} />
          <button 
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]"
          >
            <Filter size={20} />
          </button>
        </form>
      </header>

      {loading ? (
        <div className="text-center py-10 text-[#94A3B8]">Searching for magic...</div>
      ) : results.length > 0 ? (
        <div className="space-y-6">
          <p className="text-xs text-[#94A3B8] uppercase tracking-widest font-bold mb-4">
            Found {results.length} results
          </p>
          {results.map(s => (
            <ShayariCard key={s.id} shayari={s} onUpdate={() => {}} />
          ))}
        </div>
      ) : query && !loading ? (
        <div className="text-center py-20 bg-[#F8FAFC] rounded-lg border border-dashed border-[#CBD5E1]">
          <p className="text-[#94A3B8]">No shayaris found matching "{query}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {['Love', 'Heartbreak', 'Motivation', 'Life', 'Success', 'Dreams'].map(tag => (
            <button
              key={tag}
              onClick={() => {
                setQuery(tag);
                // Trigger search manually for these shortcuts
                const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                setTimeout(() => handleSearch(fakeEvent), 0);
              }}
              className="p-4 bg-white border border-[#E2E8F0] rounded-lg text-[#475569] font-medium hover:bg-[#F1F5F9] transition-all text-sm"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;
