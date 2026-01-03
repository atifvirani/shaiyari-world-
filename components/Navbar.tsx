
import React from 'react';
import { Link } from 'react-router-dom';
import { User, LogIn } from 'lucide-react';
import { useAuth } from '../App';

const Navbar: React.FC = () => {
  const { session } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-[#E2E8F0] z-50 flex items-center justify-between px-6">
      <Link to="/" className="text-xl font-bold tracking-tight text-black hover:opacity-80 transition-opacity">
        Shayari World
      </Link>
      
      <div className="flex items-center gap-4">
        {session ? (
          <Link 
            to="/profile" 
            className="w-10 h-10 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:bg-[#E2E8F0] transition-colors"
          >
            <User size={20} />
          </Link>
        ) : (
          <Link 
            to="/auth" 
            className="flex items-center gap-2 text-sm font-semibold text-[#475569] hover:text-black transition-colors"
          >
            <LogIn size={18} />
            <span>Login</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
