
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, PlusCircle, User } from 'lucide-react';
import { useAuth } from '../App';
import CreatePostModal from './CreatePostModal';
import { toast } from 'react-hot-toast';

const BottomNav: React.FC = () => {
  const { session } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateClick = (e: React.MouseEvent) => {
    if (!session) {
      e.preventDefault();
      toast.error('Please login to create a shayari');
      return;
    }
    setIsModalOpen(true);
  };

  const activeClass = "text-[#475569] scale-110";
  const inactiveClass = "text-[#94A3B8] hover:text-[#475569]";

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#E2E8F0] z-50 flex items-center justify-around px-2">
        <NavLink 
          to="/" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? activeClass : inactiveClass}`}
        >
          <Home size={22} />
          <span className="text-[10px] font-medium">Home</span>
        </NavLink>

        <NavLink 
          to="/search" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? activeClass : inactiveClass}`}
        >
          <Search size={22} />
          <span className="text-[10px] font-medium">Search</span>
        </NavLink>

        <button 
          onClick={handleCreateClick}
          className="flex flex-col items-center gap-1 transition-all text-[#475569] hover:scale-110"
        >
          <PlusCircle size={28} />
          <span className="text-[10px] font-medium">Create</span>
        </button>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? activeClass : inactiveClass}`}
        >
          <User size={22} />
          <span className="text-[10px] font-medium">Profile</span>
        </NavLink>
      </nav>

      <CreatePostModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default BottomNav;
