
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { authService } from '../services/auth';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const user = authService.getUser();

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      {/* Mobile Header */}
      <header className="md:hidden bg-white px-4 py-3 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white">
            <i className="fas fa-water"></i>
          </div>
          <span className="font-bold text-slate-800">BlueFarm</span>
        </div>
        {!isOnline && (
          <div className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded uppercase tracking-wider border border-rose-100">
            Offline
          </div>
        )}
      </header>

      {/* Sidebar Navigation */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col sticky top-0 h-screen">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-500/30">
              <i className="fas fa-water text-lg"></i>
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-none">BlueFarm</h1>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Smart Monitor</span>
            </div>
          </div>

          <nav className="space-y-1">
            <NavItem to="/" icon="chart-line" label="Dashboard" />
            <NavItem to="/market" icon="shop" label="Market Intelligence" />
            <NavItem to="/diagnosis" icon="microscope" label="Health Scan" />
            <NavItem to="/advisor" icon="robot" label="AI Advisor" />
            <NavItem to="/generator" icon="wand-magic-sparkles" label="Pond Planner" />
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          {!isOnline && (
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-center gap-3 text-rose-600">
              <i className="fas fa-wifi-slash"></i>
              <div>
                <p className="text-xs font-bold uppercase">Offline Mode</p>
                <p className="text-[10px] opacity-80">Syncing when back...</p>
              </div>
            </div>
          )}
          <div className="group relative bg-slate-50 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-100 transition-colors cursor-pointer overflow-hidden">
            <img src={`https://ui-avatars.com/api/?name=${user?.name || 'Farmer'}&background=14b8a6&color=fff`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="User" />
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-bold text-slate-800 truncate">{user?.name || 'Farmer'}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Premium Account</p>
            </div>
            <button 
              onClick={() => authService.logout()}
              className="absolute right-2 opacity-0 group-hover:opacity-100 bg-white p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition-all shadow-sm"
              title="Logout"
            >
              <i className="fas fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden bg-white border-t border-slate-200 flex justify-around p-2 sticky bottom-0 z-50">
          <MobileNavItem to="/" icon="chart-line" />
          <MobileNavItem to="/market" icon="shop" />
          <MobileNavItem to="/diagnosis" icon="microscope" />
          <MobileNavItem to="/advisor" icon="robot" />
          <MobileNavItem to="/generator" icon="wand-magic-sparkles" />
        </nav>
      </main>
    </div>
  );
};

const NavItem = ({ to, icon, label }: { to: string; icon: string; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `
      flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
      ${isActive 
        ? 'bg-teal-50 text-teal-600 font-semibold shadow-sm shadow-teal-100' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}
    `}
  >
    <i className={`fas fa-${icon} w-5`}></i>
    <span className="text-sm">{label}</span>
  </NavLink>
);

const MobileNavItem = ({ to, icon }: { to: string; icon: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `
      p-3 rounded-xl transition-all
      ${isActive ? 'text-teal-500 bg-teal-50' : 'text-slate-400'}
    `}
  >
    <i className={`fas fa-${icon} text-xl`}></i>
  </NavLink>
);

export default Layout;
