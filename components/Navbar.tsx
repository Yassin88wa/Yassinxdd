import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, LayoutDashboard, User, ExternalLink, Sparkles, LogOut, ChevronDown, Save, Disc, XCircle, ArrowUp, ArrowDown, Eye, Sun, Moon, Upload, Link as LinkIcon, Edit } from 'lucide-react';
import { DEFAULT_ROLES, DEFAULT_LOGO } from '../constants';
import { useContent, EditableText } from '../context/ContentContext';
import { useThemeLang, Link, useLocation, useNavigate } from '../context/ThemeLanguageContext';
import { Modal } from './Modal';
import { api } from '../services/api';
import { QuizResult } from '../types';

const DiscordIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/>
  </svg>
);

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showLogoEditor, setShowLogoEditor] = useState(false);
  const [tempLogo, setTempLogo] = useState('');
  const [hasPassedQuiz, setHasPassedQuiz] = useState(false);
  const [discordUrl, setDiscordUrl] = useState('https://discord.gg/ncly');
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { content, isEditing, updateContent, saveChanges, cancelChanges, moveNavLink } = useContent();
  const { theme, toggleTheme, t } = useThemeLang();
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserAndAssets = async () => {
        const storedUser = localStorage.getItem('newpixel_current_user');
        if (storedUser && storedUser !== "undefined") {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                
                // Check if passed quiz to hide link
                const results = await api.quiz.getResults();
                const passed = results.some((r: QuizResult) => r.username === parsedUser.username && r.passed);
                setHasPassedQuiz(passed);

            } catch (e) {
                setUser(null);
            }
        } else {
            setUser(null);
            setHasPassedQuiz(false);
        }

        const settings = JSON.parse(localStorage.getItem('newpixel_settings') || '{}');
        if (settings.logo) {
            setLogo(settings.logo);
            setTempLogo(settings.logo);
        } else {
            const assets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
            if (assets.logo) setLogo(assets.logo);
        }
        
        if (settings.discordUrl) setDiscordUrl(settings.discordUrl);
    };

    window.addEventListener('storage', checkUserAndAssets);
    window.addEventListener('auth-change', checkUserAndAssets);
    checkUserAndAssets();
    
    // Less frequent polling
    const interval = setInterval(checkUserAndAssets, 3000);

    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
        window.removeEventListener('storage', checkUserAndAssets);
        window.removeEventListener('auth-change', checkUserAndAssets);
        document.removeEventListener('mousedown', handleClickOutside);
        clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
      localStorage.removeItem('newpixel_current_user');
      setUser(null);
      setIsDropdownOpen(false);
      navigate('/');
      window.dispatchEvent(new Event('auth-change'));
  };

  const handleLogoClick = (e: React.MouseEvent) => {
      if (isEditing) {
          e.preventDefault();
          e.stopPropagation();
          setTempLogo(logo);
          setShowLogoEditor(true);
      }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setTempLogo(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const saveLogo = async () => {
      const currentSettings = JSON.parse(localStorage.getItem('newpixel_settings') || '{}');
      const newSettings = { ...currentSettings, logo: tempLogo };
      await api.settings.save(newSettings);
      setLogo(tempLogo);
      setShowLogoEditor(false);
      window.dispatchEvent(new Event('storage'));
  };

  // Only hide the Navigation on admin page, BUT keep the editor UI if enabled
  const isAdminPage = location.pathname.startsWith('/admin');

  const getCanAccessDashboard = () => {
      if (!user) return false;
      const storedRoles = JSON.parse(localStorage.getItem('newpixel_roles') || '[]');
      const roles = storedRoles.length > 0 ? storedRoles : DEFAULT_ROLES;
      const roleId = user.roleId || (user.role === 'admin' ? 'owner' : 'user');
      const userRole = roles.find((r: any) => r.id === roleId) || roles.find((r: any) => r.id === 'user');
      return userRole?.permissions?.dashboard || false;
  };

  const updateNavLink = (id: string, newName: string) => {
      const newLinks = content.navLinks.map(l => l.id === id ? { ...l, name: newName } : l);
      updateContent('navLinks', newLinks);
  };

  const navBgClass = theme === 'DARK' 
      ? 'bg-[#09090b]/80 border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]' 
      : 'bg-white/90 border-slate-200 shadow-xl shadow-slate-200/50';

  const textColorClass = theme === 'DARK' ? 'text-gray-300 hover:text-white' : 'text-slate-600 hover:text-blue-600';
  const activeTextClass = theme === 'DARK' ? 'text-white' : 'text-blue-600';

  return (
    <>
        <Modal 
            isOpen={showLogoEditor} 
            onClose={() => setShowLogoEditor(false)} 
            title={t('تغيير الشعار', 'Change Logo')}
            size="md"
            variant="terminal"
            theme={theme === 'DARK' ? 'dark' : 'light'}
        >
            <div className="space-y-6">
                <div className="flex flex-col items-center justify-center p-6 border rounded-xl bg-black/20 border-white/10">
                    <img src={tempLogo} alt="Preview" className="w-24 h-24 object-contain mb-4" />
                    <p className="text-xs text-gray-500 uppercase tracking-widest">Preview</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('رابط الشعار', 'Logo URL')}</label>
                        <div className="flex items-center gap-2 border rounded-lg p-2 bg-black/10 border-white/10">
                            <LinkIcon size={16} className="text-gray-500" />
                            <input 
                                value={tempLogo} 
                                onChange={e => setTempLogo(e.target.value)} 
                                className="flex-1 bg-transparent text-sm focus:outline-none"
                                placeholder="https://..."
                            />
                        </div>
                    </div>
                    
                    <div className="relative">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('أو رفع ملف', 'Or Upload File')}</label>
                        <label className="flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed rounded-xl cursor-pointer hover:bg-white/5 transition-colors border-white/10">
                            <Upload size={16} />
                            <span className="text-xs font-bold">{t('اضغط للرفع', 'Click to Upload')}</span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        </label>
                    </div>
                </div>

                <div className="flex gap-3 pt-4">
                    <button onClick={saveLogo} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-500 transition-colors uppercase tracking-widest text-xs flex items-center justify-center gap-2">
                        <Save size={14} /> {t('حفظ التغييرات', 'Save Changes')}
                    </button>
                    <button onClick={() => setShowLogoEditor(false)} className="px-6 bg-transparent border border-white/10 text-gray-400 py-3 rounded-xl font-bold hover:bg-white/5 transition-colors uppercase tracking-widest text-xs">
                        {t('إلغاء', 'Cancel')}
                    </button>
                </div>
            </div>
        </Modal>

        {/* SITE EDITOR BAR - FIXED BOTTOM */}
        {isEditing && (
            <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-[#1a1a1a] border-t border-blue-500/50 p-4 flex justify-between items-center shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-fade-in-up">
                <div className="flex items-center gap-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="font-bold text-white uppercase tracking-wider font-mono">LIVE EDITOR MODE ACTIVE</span>
                    <span className="text-gray-500 text-xs hidden md:inline">Click any outlined text to edit • Use "eye" icon to navigate</span>
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={cancelChanges} 
                        className="px-6 py-2 bg-gray-800 text-white rounded font-bold hover:bg-gray-700 transition-colors flex items-center gap-2"
                    >
                        <XCircle size={16} /> Discard
                    </button>
                    <button 
                        onClick={saveChanges} 
                        className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500 transition-colors flex items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.3)]"
                    >
                        <Save size={16} /> Save Changes
                    </button>
                </div>
            </div>
        )}

        {/* NAVIGATION BAR - Hidden on Admin Page */}
        {!isAdminPage && (
            <div className={`fixed top-0 left-0 right-0 z-50 flex justify-center pt-6 pointer-events-none ${isEditing ? 'translate-y-4' : ''} transition-transform`}>
              <nav 
                className={`pointer-events-auto w-[95%] md:w-[90%] lg:w-[1200px] backdrop-blur-xl border rounded-full px-4 md:px-6 py-3 transition-all duration-300 ${navBgClass}`}
              >
                <div className="flex justify-between items-center">
                  
                  <Link 
                    to="/" 
                    onClick={handleLogoClick}
                    className={`flex items-center gap-3 group relative ${isEditing ? 'cursor-pointer hover:opacity-80' : ''}`}
                    title={isEditing ? "Click to Edit Logo" : "Home"}
                  >
                     <div className="relative">
                        <div className={`absolute -inset-2 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${theme === 'DARK' ? 'bg-elite-silver/20' : 'bg-blue-500/20'}`}></div>
                        <img src={logo} alt="NEWPIXEL" className="w-10 h-10 md:w-12 md:h-12 object-contain transform group-hover:scale-110 transition-transform duration-300 relative z-10" />
                        
                        {isEditing && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center z-20 shadow-md border border-white">
                                <Edit size={10} className="text-white" />
                            </div>
                        )}
                     </div>
                     <div className="flex flex-col hidden sm:flex">
                        <EditableText path="general.siteName" className={`text-lg md:text-xl font-black tracking-widest leading-none transition-colors duration-300 ${theme === 'DARK' ? 'text-white group-hover:text-elite-silver' : 'text-slate-900 group-hover:text-blue-600'}`} />
                        <EditableText path="general.siteSlogan" className={`text-[8px] md:text-[9px] tracking-[0.4em] font-bold uppercase transition-colors ${theme === 'DARK' ? 'text-gray-400 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-800'}`} />
                     </div>
                  </Link>

                  <div className="hidden lg:flex items-center gap-1">
                    {content.navLinks.filter(link => !hasPassedQuiz || !link.path.includes('quiz')).map((link) => {
                      const isExternal = link.path.startsWith('http');
                      const isActive = location.pathname === link.path;

                      if (isEditing) {
                          return (
                              <div key={link.id} className="px-2 py-2 flex flex-col items-center group/edit">
                                  <EditableText 
                                    value={link.name} 
                                    onChange={(val) => updateNavLink(link.id, val)}
                                    className="text-xs font-bold text-blue-400 mb-1"
                                  />
                                  <div className="flex gap-1 opacity-50 group-hover/edit:opacity-100">
                                      <button onClick={() => isExternal ? window.open(link.path, '_blank') : navigate(link.path)} className="p-0.5 bg-blue-600 rounded text-white" title="Visit Page"><Eye size={10} /></button>
                                      <button onClick={() => moveNavLink(link.id, 'up')} className="p-0.5 bg-gray-800 rounded hover:bg-white hover:text-black"><ArrowUp size={8} /></button>
                                      <button onClick={() => moveNavLink(link.id, 'down')} className="p-0.5 bg-gray-800 rounded hover:bg-white hover:text-black"><ArrowDown size={8} /></button>
                                  </div>
                              </div>
                          );
                      }

                      if (isExternal) {
                          return (
                            <a
                                key={link.id}
                                href={link.path}
                                target="_blank"
                                rel="noreferrer"
                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-1 group/link ${textColorClass} hover:bg-white/5`}
                            >
                                {link.name}
                                <ExternalLink size={10} className="opacity-50 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                            </a>
                          )
                      }

                      return (
                        <Link
                          key={link.id}
                          to={link.path}
                          className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 relative overflow-hidden group/link
                            ${isActive ? activeTextClass : textColorClass}
                          `}
                        >
                          <span className="relative z-10">{link.name}</span>
                          {isActive && (
                              <span className={`absolute inset-0 rounded-full -z-0 ${theme === 'DARK' ? 'bg-white/5' : 'bg-blue-50'}`}></span>
                          )}
                          <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] transition-all duration-300 group-hover/link:w-1/2 opacity-0 group-hover/link:opacity-100 ${theme === 'DARK' ? 'bg-elite-silver' : 'bg-blue-600'}`}></span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="hidden md:flex items-center gap-3">
                     <div className={`flex items-center gap-1 p-1 rounded-full border ${theme === 'DARK' ? 'bg-[#121212] border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                        <button 
                            onClick={toggleTheme} 
                            className={`p-1.5 rounded-full transition-all ${theme === 'DARK' ? 'text-yellow-400 bg-white/10' : 'text-slate-400 hover:text-slate-900'}`}
                            title="Dark Mode"
                        >
                            {theme === 'DARK' ? <Moon size={14} /> : <Sun size={14} />}
                        </button>
                     </div>
                     
                     <a 
                       href={discordUrl}
                       target="_blank" 
                       rel="noreferrer"
                       className="relative group bg-[#5865F2]/10 hover:bg-[#5865F2] text-[#5865F2] hover:text-white p-2.5 rounded-full transition-all border border-[#5865F2]/20 hover:border-[#5865F2] overflow-hidden"
                       title="Join Discord"
                     >
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <DiscordIcon className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
                     </a>
                     
                     {user ? (
                         <div className="relative" ref={dropdownRef}>
                            <button 
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className={`pl-1 pr-4 py-1.5 border rounded-full flex items-center gap-3 transition-all group shadow-lg ${
                                    theme === 'DARK' 
                                    ? 'bg-[#121217] hover:bg-[#1a1a20] border-white/10 hover:border-elite-silver/30 shadow-black/20' 
                                    : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-blue-200 shadow-slate-200/50'
                                }`}
                            >
                                <div className="relative">
                                    <img src={user.avatar || "https://via.placeholder.com/100"} className={`w-9 h-9 rounded-full object-cover border-2 transition-colors ${theme === 'DARK' ? 'border-[#121217] group-hover:border-elite-silver' : 'border-white group-hover:border-blue-400'}`} />
                                    <div className={`absolute inset-0 rounded-full transition-all ${theme === 'DARK' ? 'shadow-[0_0_10px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]' : ''}`}></div>
                                    <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 ${theme === 'DARK' ? 'border-[#121217]' : 'border-white'}`}></div>
                                </div>
                                <div className="flex flex-col items-start leading-none mr-1">
                                    <EditableText path="navbar.welcome" className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${theme === 'DARK' ? 'text-gray-500 group-hover:text-respect-blue' : 'text-slate-400 group-hover:text-blue-500'}`} />
                                    <span className={`text-xs font-black transition-colors max-w-[80px] truncate ${theme === 'DARK' ? 'text-white group-hover:text-elite-silver' : 'text-slate-800 group-hover:text-blue-600'}`}>{user.username}</span>
                                </div>
                                <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''} ${theme === 'DARK' ? 'text-gray-500' : 'text-slate-400'}`} />
                            </button>

                            {isDropdownOpen && (
                                <div className={`absolute top-full right-0 mt-2 w-48 border rounded-xl shadow-2xl overflow-hidden animate-scale-in origin-top-right ${theme === 'DARK' ? 'bg-[#121217] border-white/10' : 'bg-white border-slate-200'}`}>
                                    <div className="p-1">
                                        <Link 
                                            to="/profile" 
                                            onClick={() => setIsDropdownOpen(false)}
                                            className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-lg transition-colors ${theme === 'DARK' ? 'text-gray-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                                        >
                                            <User size={16} /> <EditableText path="navbar.profile" />
                                        </Link>
                                        
                                        {getCanAccessDashboard() && (
                                            <Link 
                                                to="/admin" 
                                                onClick={() => setIsDropdownOpen(false)}
                                                className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-lg transition-colors ${theme === 'DARK' ? 'text-gray-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}
                                            >
                                                <LayoutDashboard size={16} /> <EditableText path="navbar.dashboard" />
                                            </Link>
                                        )}

                                        <div className={`h-px my-1 ${theme === 'DARK' ? 'bg-white/5' : 'bg-slate-100'}`}></div>

                                        <button 
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors text-right"
                                        >
                                            <LogOut size={16} /> <EditableText path="navbar.logout" />
                                        </button>
                                    </div>
                                </div>
                            )}
                         </div>
                     ) : (
                         <Link 
                           to="/login"
                           className="relative overflow-hidden bg-white text-black px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all transform hover:-translate-y-0.5 group"
                         >
                            <div className="absolute inset-0 bg-elite-silver translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                            <span className="relative flex items-center gap-2">
                                 <EditableText path="navbar.login" /> <Sparkles size={14} className="fill-black" />
                            </span>
                         </Link>
                     )}
                  </div>

                  <div className="lg:hidden flex items-center gap-4">
                     <button onClick={() => setIsOpen(!isOpen)} className={`p-2 rounded-full border transition-colors ${theme === 'DARK' ? 'text-white bg-white/5 border-white/10 hover:bg-white/10' : 'text-slate-900 bg-slate-100 border-slate-200 hover:bg-slate-200'}`}>
                       {isOpen ? <X size={20} /> : <Menu size={20} />}
                     </button>
                  </div>
                </div>
              </nav>

              {isOpen && (
                <div className={`fixed inset-0 z-40 pt-32 px-6 flex flex-col items-center animate-fade-in-up pointer-events-auto ${theme === 'DARK' ? 'bg-black/95 backdrop-blur-xl' : 'bg-white/95 backdrop-blur-xl'}`}>
                   <div className="w-full max-w-sm space-y-4">
                       {content.navLinks.filter(link => !hasPassedQuiz || !link.path.includes('quiz')).map((link, idx) => {
                           const isExternal = link.path.startsWith('http');
                           if (isExternal) {
                               return (
                                <a
                                    key={link.id}
                                    href={link.path}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`block text-center text-xl font-bold py-2 border-b flex items-center justify-center gap-2 ${theme === 'DARK' ? 'text-gray-400 hover:text-white border-white/5' : 'text-slate-500 hover:text-blue-600 border-slate-200'}`}
                                    style={{ animationDelay: `${idx * 50}ms` }}
                                >
                                    {link.name} <ExternalLink size={16} />
                                </a>
                               )
                           }
                           return (
                            <Link
                                key={link.id}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={`block text-center text-xl font-bold py-2 border-b transition-all ${theme === 'DARK' ? 'text-gray-400 hover:text-white border-white/5' : 'text-slate-500 hover:text-blue-600 border-slate-200'}`}
                                style={{ animationDelay: `${idx * 50}ms` }}
                            >
                                {link.name}
                            </Link>
                           )
                       })}
                       
                       <div className="flex justify-center gap-4 py-4">
                            <button onClick={toggleTheme} className={`p-3 rounded-full border ${theme === 'DARK' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-100 border-slate-200 text-slate-900'}`}>
                                {theme === 'DARK' ? <Moon size={20} /> : <Sun size={20} />}
                            </button>
                       </div>

                       <div className="pt-4 flex flex-col gap-4">
                            {user ? (
                                <>
                                    <Link to="/profile" onClick={() => setIsOpen(false)} className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 ${theme === 'DARK' ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-900'}`}>
                                        <User size={20} /> {user.username}
                                    </Link>
                                    <button onClick={handleLogout} className="w-full py-4 bg-red-500/10 text-red-400 rounded-2xl font-bold flex items-center justify-center gap-2">
                                        <LogOut size={20} /> <EditableText path="navbar.logout" />
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" onClick={() => setIsOpen(false)} className={`w-full py-4 rounded-2xl font-black text-center uppercase tracking-widest shadow-lg ${theme === 'DARK' ? 'bg-white text-black' : 'bg-slate-900 text-white'}`}>
                                    <EditableText path="navbar.login" />
                                </Link>
                            )}
                       </div>
                   </div>
                </div>
              )}
            </div>
        )}
    </>
  );
};