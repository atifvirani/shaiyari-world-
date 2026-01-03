
import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../App';
import { Shayari, Profile } from '../types';
import ShayariCard from '../components/ShayariCard';
import EditProfileModal from '../components/EditProfileModal';
import { LogOut, Settings, PenLine } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProfilePage: React.FC = () => {
  const { session } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userShayaris, setUserShayaris] = useState<Shayari[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    if (!session?.user) return;

    try {
      // Fetch Profile
      let { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      if (!profileData) {
        // Create initial profile if doesn't exist
        const newProfile = { id: session.user.id, username: session.user.email?.split('@')[0], avatar_url: null };
        const { data: insertedProfile, error: insertError } = await supabase.from('profiles').upsert(newProfile).select().single();
        if (insertError) throw insertError;
        profileData = insertedProfile;
      }
      setProfile(profileData);

      // Fetch User's Shayaris
      const { data: shayarisData, error: shayarisError } = await supabase
        .from('shayaris')
        .select(`
          *,
          profiles!shayaris_user_id_fkey (id, username, avatar_url)
        `)
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (shayarisError) throw shayarisError;

      if (shayarisData) {
        // Fetch user's likes
        const { data: userLikes } = await supabase
          .from('likes')
          .select('shayari_id')
          .eq('user_id', session.user.id);

        const likedIds = new Set(userLikes?.map(l => l.shayari_id));
        const enrichedData = shayarisData.map(s => ({
          ...s,
          user_has_liked: likedIds.has(s.id)
        }));
        setUserShayaris(enrichedData);
      }
    } catch (error: any) {
      console.error('Error fetching profile data:', error.message || error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Logged out successfully');
  };

  if (loading) return <div className="text-center py-20">Loading profile...</div>;

  return (
    <div className="w-full">
      <header className="mb-10 bg-[#F8FAFC] border border-[#E2E8F0] p-8 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 flex gap-2">
          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="p-2 bg-white rounded-full border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] transition-colors"
            title="Edit Profile"
          >
            <Settings size={18} />
          </button>
          <button 
            onClick={handleLogout}
            className="p-2 bg-white rounded-full border border-[#E2E8F0] text-red-500 hover:bg-red-50 transition-colors"
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>

        <div className="flex flex-col items-center text-center">
          {profile?.avatar_url ? (
            <img 
              src={profile.avatar_url} 
              alt={profile.username || 'Avatar'} 
              className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover mb-4"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${profile.username || 'U'}&background=F1F5F9&color=475569`;
              }}
            />
          ) : (
            <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-md flex items-center justify-center text-4xl font-bold text-[#475569] mb-4">
              {profile?.username?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <h2 className="text-2xl font-bold text-black mb-1">{profile?.username || 'Writer'}</h2>
          <p className="text-[#64748B] text-sm mb-6">{session?.user.email}</p>
          
          <div className="flex gap-8 border-t border-[#E2E8F0] pt-6 w-full justify-center">
            <div className="text-center">
              <span className="block text-xl font-bold text-black">{userShayaris.length}</span>
              <span className="text-[10px] text-[#94A3B8] uppercase tracking-widest font-bold">Shayaris</span>
            </div>
          </div>
        </div>
      </header>

      <section>
        <div className="flex items-center gap-2 mb-6 text-[#475569]">
          <PenLine size={20} />
          <h3 className="text-lg font-bold">My Creations</h3>
        </div>

        {userShayaris.length > 0 ? (
          userShayaris.map(s => (
            <ShayariCard key={s.id} shayari={s} onUpdate={fetchData} />
          ))
        ) : (
          <div className="text-center py-12 bg-white border border-[#E2E8F0] rounded-lg">
            <p className="text-[#94A3B8]">You haven't written any shayaris yet.</p>
          </div>
        )}
      </section>

      <EditProfileModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        profile={profile}
        onUpdate={fetchData}
      />
    </div>
  );
};

export default ProfilePage;
