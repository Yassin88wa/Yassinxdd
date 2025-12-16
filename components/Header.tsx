import React from 'react';
import { useLocation } from '../context/ThemeLanguageContext';
import { Search, Menu } from 'lucide-react';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const pageTitle = pathSegments.length > 1 ? pathSegments[pathSegments.length - 1] : 'Dashboard';
  
  return (
    <div className="flex justify-between items-center py-4 px-6 bg-[#09090b]/80 backdrop-blur-xl border border-white/5 rounded-[2rem] shadow-xl">
        <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <button 
                onClick={onMenuToggle}
                className="lg:hidden p-2 rounded-xl bg-white/5 text-white hover:bg-white/10 border border-white/10 transition-colors"
            >
                <Menu size={24} />
            </button>

            <div>
                <h2 className="text-xl md:text-2xl font-black text-white capitalize tracking-tight">{pageTitle}</h2>
                <div className="hidden md:flex items-center gap-2 text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-widest">
                    <span>Admin</span>
                    <span className="text-respect-blue">/</span>
                    <span>Panel</span>
                    <span className="text-respect-blue">/</span>
                    <span className="text-white">{pageTitle}</span>
                </div>
            </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
            <div className="relative hidden md:block group">
                <input 
                    type="text" 
                    placeholder="بحث سريع..." 
                    className="bg-[#121217] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:border-respect-blue focus:shadow-[0_0_15px_rgba(59,130,246,0.1)] focus:outline-none transition-all w-48 lg:w-64 font-medium"
                />
                <Search size={16} className="absolute left-3 top-3 text-gray-500 group-focus-within:text-respect-blue transition-colors" />
            </div>
        </div>
    </div>
  );
};