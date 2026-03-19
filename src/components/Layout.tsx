import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Header />
      <div className="flex pt-14">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 md:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
