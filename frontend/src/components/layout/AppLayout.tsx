import React, { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60 relative overflow-x-hidden selection:bg-indigo-600 selection:text-white">
      {/* Ambient background glow accents */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[350px] bg-gradient-to-b from-indigo-100/50 via-sky-50/30 to-transparent blur-3xl opacity-70"></div>
        <div className="absolute top-[30%] -right-[150px] w-[450px] h-[450px] bg-purple-100/30 blur-3xl rounded-full"></div>
      </div>

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {children}
      </main>

      <footer className="border-t border-slate-200/70 bg-white/70 backdrop-blur-md py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Support Portal</span>
            <span>&bull;</span>
            <span>Enterprise Support Operating System</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              API Online
            </span>
            <span>&bull;</span>
            <span>TLS 1.3 Encrypted</span>
            <span>&bull;</span>
            <span>Automated AI Triage</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
