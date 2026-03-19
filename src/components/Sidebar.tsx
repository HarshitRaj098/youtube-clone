import React from 'react';
import { Home, Compass, PlaySquare, Clock, ThumbsUp, History, Film, Flame, Music2, Gamepad2, Trophy, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useSidebar } from '../context/SidebarContext';
import { motion, AnimatePresence } from 'motion/react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const sidebarItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Compass, label: 'Explore', path: '/explore' },
  { icon: PlaySquare, label: 'Subscriptions', path: '/subscriptions' },
];

const libraryItems = [
  { icon: History, label: 'History', path: '/history' },
  { icon: Clock, label: 'Watch later', path: '/watch-later' },
  { icon: ThumbsUp, label: 'Liked videos', path: '/liked' },
];

const categories = [
  { icon: Flame, label: 'Trending', path: '/trending' },
  { icon: Music2, label: 'Music', path: '/music' },
  { icon: Gamepad2, label: 'Gaming', path: '/gaming' },
  { icon: Trophy, label: 'Sports', path: '/sports' },
];

interface NavItemProps {
  icon: any;
  label: string;
  path: string;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, path, isActive, onClick }) => {
  return (
    <Link
      to={path}
      onClick={onClick}
      className={cn(
        "flex items-center gap-5 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium",
        isActive 
          ? "bg-zinc-800 text-white" 
          : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
      )}
    >
      <Icon size={20} className={isActive ? "text-white" : "text-zinc-400"} />
      <span>{label}</span>
    </Link>
  );
};

export function Sidebar() {
  const location = useLocation();
  const { isOpen, close } = useSidebar();

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed left-0 top-0 bottom-0 w-64 bg-zinc-950 p-3 flex flex-col gap-6 overflow-y-auto border-r border-zinc-900 z-50 transition-transform duration-300 lg:top-14 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center gap-4 px-3 mb-2 lg:hidden h-14 border-b border-zinc-900 -mx-3 px-6">
          <button onClick={close} className="p-2 hover:bg-zinc-800 rounded-full text-white">
            <X size={20} />
          </button>
          <span className="font-bold text-xl tracking-tighter">StreamPulse</span>
        </div>

        <div className="flex flex-col gap-1">
          {sidebarItems.map((item) => (
            <NavItem 
              key={item.label} 
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
              isActive={location.pathname === item.path}
              onClick={close}
            />
          ))}
        </div>

        <div className="h-px bg-zinc-900 mx-2" />

        <div className="flex flex-col gap-1">
          <h3 className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Library</h3>
          {libraryItems.map((item) => (
            <NavItem 
              key={item.label} 
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
              isActive={location.pathname === item.path}
              onClick={close}
            />
          ))}
        </div>

        <div className="h-px bg-zinc-900 mx-2" />

        <div className="flex flex-col gap-1">
          <h3 className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Explore</h3>
          {categories.map((item) => (
            <NavItem 
              key={item.label} 
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
              isActive={location.pathname === item.path}
              onClick={close}
            />
          ))}
        </div>

        <div className="mt-auto p-4 text-[11px] text-zinc-600 font-medium">
          <p>© 2026 StreamPulse LLC</p>
          <p className="mt-2">About Press Copyright Contact us Creators Advertise Developers</p>
        </div>
      </aside>
    </>
  );
}
