
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../App';
import { toast } from 'react-hot-toast';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose }) => {
  const { session } = useAuth();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error('Write something first!');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('shayaris')
        .insert({
          user_id: session?.user.id,
          content: content.trim(),
          likes_count: 0
        });

      if (error) throw error;

      toast.success('Your shayari has been posted!');
      setContent('');
      onClose();
      // Force refresh data in home page could be handled via state lifting or simple window reload for simplicity here
      window.location.reload(); 
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-[#E2E8F0]">
        <div className="flex items-center justify-between p-4 border-b border-[#F1F5F9]">
          <h3 className="font-bold text-black">Write a Shayari</h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[#F1F5F9] text-[#94A3B8] transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <textarea
            autoFocus
            className="w-full h-48 p-4 font-shayari text-xl italic resize-none bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#475569]/20 transition-all placeholder:text-[#94A3B8]"
            placeholder="Write your beautiful thoughts here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#475569] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#334155] disabled:opacity-50 transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              {isSubmitting ? 'Posting...' : 'Post Shayari'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
