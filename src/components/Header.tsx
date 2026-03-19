import React, { useState } from 'react';
import { Search, Menu, Video, Bell, User, LogIn, LogOut, Play } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { useSidebar } from '../context/SidebarContext';

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const user = auth.currentUser;
  const { toggle } = useSidebar();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-zinc-950 flex items-center justify-between px-4 z-50 border-b border-zinc-800">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggle}
          className="p-2 hover:bg-zinc-800 rounded-full text-white lg:hidden"
        >
          <Menu size={20} />
        </button>
        <Link to="/" className="flex items-center gap-1 text-white font-bold text-xl tracking-tighter">
          <div className="bg-red-600 p-1 rounded-lg">
            <Play size={16} fill="white" />
          </div>
          <span>StreamPulse</span>
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex-1 max-w-[720px] hidden md:flex items-center ml-10">
        <div className="flex flex-1 items-center bg-zinc-900 border border-zinc-800 rounded-l-full px-4 py-1.5 focus-within:border-blue-500">
          <input
            type="text"
            placeholder="Search"
            className="bg-transparent border-none outline-none text-white w-full text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="bg-zinc-800 border border-l-0 border-zinc-800 rounded-r-full px-5 py-1.5 hover:bg-zinc-700 text-zinc-300">
          <Search size={18} />
        </button>
      </form>

      <div className="flex items-center gap-2 sm:gap-4">
        <button 
          onClick={() => navigate('/upload')}
          className="p-2 hover:bg-zinc-800 rounded-full text-white"
          title="Create"
        >
          <Video size={20} />
        </button>
        <button className="p-2 hover:bg-zinc-800 rounded-full text-white hidden sm:block">
          <Bell size={20} />
        </button>
        
        {user ? (
          <div className="flex items-center gap-3">
            <img 
              src={user.photoURL || ''} 
              alt={user.displayName || ''} 
              className="w-8 h-8 rounded-full border border-zinc-700"
            />
            <button 
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 text-zinc-400 hover:text-white text-sm"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <button 
            onClick={handleLogin}
            className="flex items-center gap-2 px-3 py-1.5 border border-zinc-700 rounded-full text-blue-400 hover:bg-blue-400/10 text-sm font-medium"
          >
            <LogIn size={18} />
            <span>Sign in</span>
          </button>
        )}
      </div>
    </header>
  );
}
