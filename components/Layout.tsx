import React from 'react';
import { AppView } from '../types';
import { Logo } from './Logo';
import { 
  Box, 
  Layers, 
  MessageSquare, 
  Settings, 
  LogOut,
  Menu,
  Hammer
} from 'lucide-react';

interface LayoutProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  children: React.ReactNode;
}

const NavItem = ({ 
  icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean; 
  onClick: () => void;
}) => (
  <button 
    onClick={onClick}
    className={`
      w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
      ${active 
        ? 'bg-neural-violet/10 text-neural-cyan shadow-[0_0_20px_rgba(139,92,246,0.1)] border border-neural-violet/20 translate-x-1' 
        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:translate-x-1'
      }
    `}
  >
    {active && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-neural-cyan shadow-[0_0_10px_#22d3ee]"></div>
    )}
    <span className={`relative z-10 transition-colors ${active ? 'text-neural-cyan' : 'text-slate-500 group-hover:text-slate-200'}`}>
      {icon}
    </span>
    <span className="relative z-10 font-medium text-sm tracking-wide font-sans">{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  return (
    <div className="flex h-screen bg-[#0F111A] overflow-hidden text-slate-200 font-sans selection:bg-neural-cyan/30">
      
      {/* Background Grid Pattern for Main App - Made slightly more visible on lighter bg */}
      <div className="fixed inset-0 pointer-events-none opacity-30" 
           style={{ 
             backgroundImage: 'linear-gradient(rgba(124, 58, 237, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(124, 58, 237, 0.07) 1px, transparent 1px)', 
             backgroundSize: '50px 50px' 
           }}>
      </div>
      {/* Lighter Radial Gradient */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(15,17,26,0.4)_0%,#0F111A_100%)]"></div>

      {/* Sidebar - Brighter Glass */}
      <div className="w-72 hidden md:flex flex-col z-20 relative m-4 rounded-2xl glass-card border-white/10 overflow-hidden shadow-2xl bg-[#131620]/80">
        {/* Brand */}
        <div className="p-8 pb-6 border-b border-white/5">
          <div 
             className="flex items-center gap-3 cursor-pointer group"
             onClick={() => onChangeView(AppView.LANDING)}
          >
            {/* Updated Logo Container */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neural-violet/20 to-neural-cyan/20 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.1)] group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all duration-500 group-hover:rotate-12 border border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Logo className="w-6 h-6" />
            </div>
            <div>
                <span className="text-xl font-bold tracking-tight text-white block leading-none group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-neural-violet group-hover:to-neural-cyan transition-colors">NEURAL</span>
                <span className="text-[9px] text-slate-400 uppercase tracking-[0.2em] font-mono group-hover:text-neural-cyan transition-colors">Forge v2.1</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-bold text-neural-violet uppercase tracking-widest px-4 mb-3 opacity-90 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-neural-violet"></span> Platform
          </div>
          <NavItem 
            icon={<Box className="w-4 h-4" />} 
            label="Forge Dashboard" 
            active={currentView === AppView.DASHBOARD || currentView === AppView.TRAINING || currentView === AppView.AB_TEST}
            onClick={() => onChangeView(AppView.DASHBOARD)} 
          />
          <NavItem 
            icon={<Layers className="w-4 h-4" />} 
            label="Knowledge Base" 
            active={false}
            onClick={() => {}} 
          />
           <NavItem 
            icon={<Hammer className="w-4 h-4" />} 
            label="Advanced Forge" 
            active={false}
            onClick={() => {}} 
          />
          <NavItem 
            icon={<MessageSquare className="w-4 h-4" />} 
            label="Neural Chat" 
            active={false}
            onClick={() => {}} 
          />
          
          <div className="my-6 border-t border-white/5"></div>
          
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-3 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-slate-500"></span> System
          </div>
          <NavItem 
            icon={<Settings className="w-4 h-4" />} 
            label="Configuration" 
            active={false}
            onClick={() => {}} 
          />
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-white/5 bg-white/5 backdrop-blur-md">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all duration-300 cursor-pointer group border border-transparent hover:border-white/10">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-neural-surface to-[#2D3348] border border-white/10 flex items-center justify-center text-xs font-bold text-white shadow-lg group-hover:border-neural-cyan/50 transition-colors relative overflow-hidden">
              <div className="absolute inset-0 bg-neural-cyan/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="relative">JD</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate group-hover:text-neural-cyan transition-colors">John Developer</div>
              <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wide">Pro Plan • Active</div>
            </div>
            <LogOut className="w-4 h-4 text-slate-500 group-hover:text-neural-violet transition-colors" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Mobile Header */}
        <div className="md:hidden h-16 border-b border-white/10 flex items-center justify-between px-4 bg-[#131620]/90 backdrop-blur-xl sticky top-0 z-30">
             <div className="flex items-center gap-3">
                <Logo className="w-6 h-6" />
                <span className="font-bold text-lg text-white tracking-tight">NEURAL</span>
             </div>
             <button className="text-slate-400 hover:text-white">
                 <Menu className="w-6 h-6" />
             </button>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
            {children}
        </main>
      </div>
    </div>
  );
};