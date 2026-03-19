import React from 'react';
import { Home, Compass, PlaySquare, Clock, ThumbsUp, History, Film, Flame, Music2, Gamepad2, Trophy } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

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

export function Sidebar() {
  const location = useLocation();

  const NavItem = ({ icon: Icon, label, path }: { icon: any, label: string, path: string }) => {
    const isActive = location.pathname === path;
    return (
      <Link
        to={path}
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

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-64 bg-zinc-950 p-3 hidden lg:flex flex-col gap-6 overflow-y-auto border-r border-zinc-900">
      <div className="flex flex-col gap-1">
        {sidebarItems.map((item) => (
          <NavItem key={item.label} icon={item.icon} label={item.label} path={item.path} />
        ))}
      </div>

      <div className="h-px bg-zinc-900 mx-2" />

      <div className="flex flex-col gap-1">
        <h3 className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Library</h3>
        {libraryItems.map((item) => (
          <NavItem key={item.label} icon={item.icon} label={item.label} path={item.path} />
        ))}
      </div>

      <div className="h-px bg-zinc-900 mx-2" />

      <div className="flex flex-col gap-1">
        <h3 className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Explore</h3>
        {categories.map((item) => (
          <NavItem key={item.label} icon={item.icon} label={item.label} path={item.path} />
        ))}
      </div>

      <div className="mt-auto p-4 text-[11px] text-zinc-600 font-medium">
        <p>© 2026 StreamPulse LLC</p>
        <p className="mt-2">About Press Copyright Contact us Creators Advertise Developers</p>
      </div>
    </aside>
  );
}
