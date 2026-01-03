
import React, { useState } from 'react';
import { Heart, Share2, MoreHorizontal } from 'lucide-react';
import { Shayari } from '../types';
import { useAuth } from '../App';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

interface ShayariCardProps {
  shayari: Shayari;
  onUpdate: () => void;
}

const ShayariCard: React.FC<ShayariCardProps> = ({ shayari, onUpdate }) => {
  const { session } = useAuth();
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!session) {
      toast.error('Log in to like this shayari');
      return;
    }

    setIsLiking(true);
    try {
      if (shayari.user_has_liked) {
        // Unlike
        await supabase
          .from('likes')
          .delete()
          .match({ user_id: session.user.id, shayari_id: shayari.id });
        
        await supabase.rpc('decrement_likes', { shayari_id: shayari.id });
      } else {
        // Like
        await supabase
          .from('likes')
          .insert({ user_id: session.user.id, shayari_id: shayari.id });
          
        await supabase.rpc('increment_likes', { shayari_id: shayari.id });
      }
      onUpdate();
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Shayari World',
        text: shayari.content,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shayari.content);
      toast.success('Copied to clipboard!');
    }
  };

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-lg p-6 mb-6 shadow-sm hover:shadow-md transition-shadow relative group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-[#E2E8F0] text-xs font-bold text-[#475569]">
            {shayari.profiles?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-black">
              {shayari.profiles?.username || 'Anonymous User'}
            </h4>
            <p className="text-[10px] text-[#94A3B8]">
              {formatDistanceToNow(new Date(shayari.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <button className="text-[#94A3B8] hover:text-black">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div className="mb-6">
        <p className="font-shayari text-lg leading-relaxed text-black whitespace-pre-wrap italic">
          "{shayari.content}"
        </p>
      </div>

      <div className="flex items-center gap-6 border-t border-[#F1F5F9] pt-4">
        <button 
          onClick={handleLike}
          disabled={isLiking}
          className={`flex items-center gap-2 text-sm transition-colors ${
            shayari.user_has_liked ? 'text-red-500' : 'text-[#475569] hover:text-black'
          }`}
        >
          <Heart size={20} fill={shayari.user_has_liked ? 'currentColor' : 'none'} />
          <span>{shayari.likes_count}</span>
        </button>
        
        <button 
          onClick={handleShare}
          className="flex items-center gap-2 text-sm text-[#475569] hover:text-black transition-colors"
        >
          <Share2 size={20} />
          <span>Share</span>
        </button>
      </div>
    </article>
  );
};

export default ShayariCard;
