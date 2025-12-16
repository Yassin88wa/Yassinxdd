import React, { useEffect, useState, useRef, ReactNode } from 'react';
import { 
  ArrowLeft, Play, Gamepad2, Users, Radio, Cpu, 
  Zap, ShieldCheck, Wallet, Code2, Siren, Skull, Gavel, 
  ChevronDown, Globe, Terminal, Activity, ArrowUpRight, Star,
  TrendingUp, Lock, Server, BarChart3, Database, ChevronRight,
  Crosshair, ShieldAlert, Coins, Layers, Hash, Command, Hexagon, Power,
  Briefcase, BadgeCheck, Target, Swords, Building2, Fingerprint,
  Siren as SirenIcon, Copy, Link as LinkIcon, Box, Smartphone, Plus, Trash2, Edit,
  Settings, Link2, Youtube, Video
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchServerStats, fetchDiscordStats } from '../services/mockApi';
import { ServerStats, DiscordStats } from '../types';
import { Modal, CopyButton } from '../components/Modal';
import { useContent, EditableText } from '../context/ContentContext';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

// --- ICON MAPPER ---
const Icons: any = {
    Zap, ShieldCheck, Coins, Terminal, Activity, Server, Database, Code2, 
    Globe, Lock, Users, Siren, Skull, Box, Smartphone, Crosshair, Building2,
    Briefcase, Gavel, Radio, Cpu, Wallet, ShieldAlert, Layers, Hash, Command, 
    Hexagon, Power, BadgeCheck, Target, Swords, Fingerprint, Star, TrendingUp,
    BarChart3
};

// --- SUB-COMPONENTS ---

// 1. RevealOnScroll
const RevealOnScroll: React.FC<{ children?: ReactNode, className?: string, delay?: number }> = ({ children, className = "", delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div 
            ref={ref} 
            className={`reveal-section ${isVisible ? 'is-visible' : ''} ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
};

// 2. TiltCard
const TiltCard = ({ children, className = "", style = {} }: { children?: ReactNode, className?: string, style?: React.CSSProperties }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [rotation, setRotation] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        ref.current.style.setProperty('--mouse-x', `${x}px`);
        ref.current.style.setProperty('--mouse-y', `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -2;
        const rotateY = ((x - centerX) / centerX) * 2;

        setRotation({ x: rotateX, y: rotateY });
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        setRotation({ x: 0, y: 0 });
    };

    return (
        <div 
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            className={`spotlight-card transform-gpu transition-transform duration-200 ease-out ${className}`}
            style={{
                transform: isHovered 
                    ? `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.01, 1.01, 1.01)` 
                    : `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
                ...style
            }}
        >
            {children}
        </div>
    );
};

// 3. Tech Corners
const TechCorners = ({ color = "border-white/10", activeColor = "border-neutral-500" }) => (
    <div className="absolute inset-0 pointer-events-none z-20">
        <div className={`absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 ${color} group-hover:${activeColor} transition-colors duration-500`}></div>
        <div className={`absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 ${color} group-hover:${activeColor} transition-colors duration-500`}></div>
        <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 ${color} group-hover:${activeColor} transition-colors duration-500`}></div>
        <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 ${color} group-hover:${activeColor} transition-colors duration-500`}></div>
    </div>
);

// 4. Cyber Icon Container
const CyberIcon = ({ iconName, colorClass, shadowColor }: { iconName: string, colorClass: string, shadowColor: string }) => {
    const IconComponent = Icons[iconName] || Box;
    return (
        <div className="relative w-20 h-20 flex items-center justify-center transition-transform duration-500 hover:scale-105">
            <div className={`absolute inset-0 bg-${colorClass}/5 rounded-2xl rotate-45 border border-${colorClass}/20 backdrop-blur-sm group-hover:rotate-90 transition-transform duration-700`}></div>
            <div className={`absolute inset-2 border border-${colorClass}/30 rounded-xl rotate-12 group-hover:-rotate-12 transition-transform duration-700`}></div>
            <div className={`absolute inset-0 bg-${colorClass}/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
            <IconComponent size={32} className={`relative z-10 text-${colorClass} drop-shadow-[0_0_15px_${shadowColor}]`} />
            <div className={`absolute -top-1 -right-1 w-2 h-2 bg-${colorClass} rounded-full`}></div>
            <div className={`absolute -bottom-1 -left-1 w-2 h-2 bg-${colorClass} rounded-full`}></div>
        </div>
    );
};

// --- MAIN PAGE COMPONENT ---

const Home: React.FC = () => {
  const [serverStats, setServerStats] = useState<ServerStats | null>(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  
  // Settings URLs
  const [discordUrl, setDiscordUrl] = useState('https://discord.gg/ncly');
  const [cfxUrl, setCfxUrl] = useState('fivem://connect/cfx.re/join/dmqyj5');
  const [storeUrl, setStoreUrl] = useState('https://newpixel.tebex.io/');

  // Theme & Lang
  const { theme, t, lang } = useThemeLang();
  const isDark = theme === 'DARK';

  // CMS & Editing
  const { 
    content, 
    isEditing, 
    addFaction, 
    removeFaction, 
    updateFaction,
    addFeature,
    removeFeature,
    updateFeature,
    updateContent,
    addCreator,
    removeCreator,
    updateCreator
  } = useContent();

  const [editingFeature, setEditingFeature] = useState<any | null>(null);
  const [editingCreator, setEditingCreator] = useState<any | null>(null);
  const [editingButtonLink, setEditingButtonLink] = useState<{key: string, label: string, current: string} | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      const server = await fetchServerStats();
      setServerStats(server);
      
      const settings = await api.settings.get();
      if (settings) {
          if(settings.discordUrl) setDiscordUrl(settings.discordUrl);
          if(settings.cfxUrl) setCfxUrl(settings.cfxUrl);
          if(settings.storeUrl) setStoreUrl(settings.storeUrl);
      }
    };
    loadStats();
  }, []);

  const handleButtonClick = (e: React.MouseEvent, type: 'primary' | 'secondary', action: () => void) => {
      if (isEditing) {
          e.preventDefault();
          const key = type === 'primary' ? 'home.hero.primaryButtonLink' : 'home.hero.secondaryButtonLink';
          const label = type === 'primary' ? 'Primary Button Link' : 'Secondary Button Link';
          const current = type === 'primary' ? content.home.hero.primaryButtonLink : content.home.hero.secondaryButtonLink;
          setEditingButtonLink({ key, label, current });
      } else {
          action();
      }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-black' : 'bg-slate-50'} font-sans selection:bg-neutral-500 selection:text-white overflow-x-hidden`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      {/* CONNECT MODAL */}
      <Modal 
        isOpen={showConnectModal} 
        onClose={() => setShowConnectModal(false)} 
        title={t("الاتصال بالسيرفر", "Server Connection")}
        variant="connect"
        size="md"
        theme={isDark ? 'dark' : 'light'}
      >
        <div className="flex flex-col gap-6">
            
            {/* Status Card */}
            <div className={`${isDark ? 'bg-[#121217] border-white/5' : 'bg-white border-slate-200'} rounded-xl border p-5 flex items-center justify-between`}>
                 <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full z-10 relative"></div>
                        <div className="absolute inset-0 bg-emerald-500 blur opacity-50"></div>
                    </div>
                    <div>
                        <h4 className={`${isDark ? 'text-white' : 'text-slate-900'} font-bold text-sm`}>NewPixel Roleplay</h4>
                        <span className="text-emerald-500 text-[10px] font-mono uppercase tracking-wider">{t("النظام متصل", "System Online")}</span>
                    </div>
                 </div>
                 <div className="flex items-center gap-6 pr-2">
                     <div className="text-right">
                         <div className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng leading-none`}>{serverStats?.online || 0}</div>
                         <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">{t("لاعبين", "Players")}</div>
                     </div>
                 </div>
            </div>

            {/* Direct Connect Input */}
            <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{t("عنوان الاتصال المباشر", "Direct Connect IP")}</label>
                    <span className="text-[10px] text-emerald-500 font-mono">cfx.re verified</span>
                </div>
                <div className={`flex items-center gap-2 ${isDark ? 'bg-black border-white/10' : 'bg-slate-100 border-slate-300'} border rounded-xl p-1.5 pl-3 group focus-within:border-emerald-500/50 transition-colors`}>
                    <div className="text-gray-500"><Terminal size={16} /></div>
                    <input 
                        readOnly 
                        value={cfxUrl.replace('fivem://', '')} 
                        className={`flex-1 bg-transparent text-sm font-mono ${isDark ? 'text-gray-300' : 'text-slate-700'} focus:outline-none py-2`}
                    />
                    <CopyButton text={cfxUrl.replace('fivem://', '')} />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-2">
                <a 
                   href={cfxUrl} 
                   className="col-span-2 h-12 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl flex items-center justify-center gap-2 font-bold uppercase tracking-wide text-sm transition-all shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 hover:-translate-y-0.5"
                >
                    <Play size={18} className="fill-current" />
                    {t("تشغيل فايف ام الآن", "Launch FiveM Now")}
                </a>
                <a 
                   href={discordUrl}
                   target="_blank" 
                   rel="noreferrer" 
                   className="h-12 bg-[#5865F2]/10 border border-[#5865F2]/30 hover:bg-[#5865F2] text-[#5865F2] hover:text-white rounded-xl flex items-center justify-center gap-2 font-bold uppercase tracking-wide text-xs transition-all"
                >
                    <Gamepad2 size={18} />
                    Discord
                </a>
                <Link
                   to="/support"
                   className={`h-12 ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300 hover:text-white' : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-600 hover:text-slate-900'} border rounded-xl flex items-center justify-center gap-2 font-bold uppercase tracking-wide text-xs transition-all`}
                >
                   <LinkIcon size={16} />
                   {t("الدعم الفني", "Support")}
                </Link>
            </div>
        </div>
      </Modal>

      {/* FEATURE EDITOR MODAL (System Core) */}
      <Modal 
        isOpen={!!editingFeature} 
        onClose={() => setEditingFeature(null)} 
        title="FEATURE EDITOR" 
        size="lg" 
        variant="terminal"
        theme={isDark ? 'dark' : 'light'}
      >
        {editingFeature && (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Icon Selection */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 block">Select Icon</label>
                        <div className={`grid grid-cols-5 gap-2 max-h-48 overflow-y-auto custom-scrollbar p-2 border ${isDark ? 'border-white/10' : 'border-slate-200'} rounded-lg`}>
                            {Object.keys(Icons).map(iconKey => {
                                const IconComp = Icons[iconKey];
                                return (
                                    <button 
                                        key={iconKey}
                                        onClick={() => setEditingFeature({...editingFeature, icon: iconKey})}
                                        className={`p-2 rounded flex items-center justify-center transition-all ${editingFeature.icon === iconKey ? (isDark ? 'bg-white text-black' : 'bg-slate-900 text-white') : (isDark ? 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}`}
                                        title={iconKey}
                                    >
                                        <IconComp size={20} />
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Color Selection */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 block">Theme Color</label>
                        <div className="flex flex-col gap-2">
                             {[
                                 { id: 'cyan', label: 'Cyan' },
                                 { id: 'emerald', label: 'Emerald' },
                                 { id: 'amber', label: 'Amber' },
                                 { id: 'purple', label: 'Purple' },
                                 { id: 'red', label: 'Red' },
                                 { id: 'blue', label: 'Blue' },
                                 { id: 'pink', label: 'Pink' },
                             ].map(c => (
                                 <button 
                                    key={c.id}
                                    onClick={() => setEditingFeature({...editingFeature, color: c.id})}
                                    className={`w-full p-3 rounded-lg border flex items-center justify-between transition-all ${editingFeature.color === c.id ? `bg-${c.id}-500/20 border-${c.id}-500 ${isDark ? 'text-white' : 'text-slate-900'}` : `${isDark ? 'bg-[#121212] border-white/5 text-gray-500' : 'bg-white border-slate-200 text-slate-500'} hover:border-white/20`}`}
                                 >
                                     <span className="font-bold uppercase text-xs">{c.label}</span>
                                     <div className={`w-3 h-3 rounded-full bg-${c.id}-500`}></div>
                                 </button>
                             ))}
                        </div>
                    </div>
                </div>

                {/* Preview & Actions */}
                <div className={`p-4 ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-100 border-slate-200'} rounded-xl border flex items-center justify-center`}>
                    <div className="flex items-center gap-4">
                         <div className={`w-12 h-12 rounded-lg bg-${editingFeature.color}-500/20 flex items-center justify-center border border-${editingFeature.color}-500/50`}>
                             {(() => {
                                 const Ico = Icons[editingFeature.icon] || Box;
                                 return <Ico size={24} className={`text-${editingFeature.color}-500`} />;
                             })()}
                         </div>
                         <div>
                             <h4 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'} uppercase`}>{editingFeature.title || "TITLE"}</h4>
                             <span className={`text-[10px] text-${editingFeature.color}-400 font-mono`}>{editingFeature.subtitle || "SUBTITLE"}</span>
                         </div>
                    </div>
                    <button 
                        onClick={() => {
                            updateFeature(editingFeature.id, 'icon', editingFeature.icon);
                            updateFeature(editingFeature.id, 'color', editingFeature.color);
                            setEditingFeature(null);
                        }}
                        className="ml-auto px-6 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-500 uppercase tracking-wider text-xs"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        )}
      </Modal>
      
      {/* CREATOR EDITOR MODAL */}
      <Modal 
        isOpen={!!editingCreator} 
        onClose={() => setEditingCreator(null)} 
        title="CREATOR EDITOR" 
        size="md" 
        variant="terminal"
        theme={isDark ? 'dark' : 'light'}
      >
          {editingCreator && (
              <div className="space-y-4">
                  <div>
                      <label className="text-xs font-bold text-gray-500 uppercase">Image URL</label>
                      <input 
                        value={editingCreator.image}
                        onChange={e => setEditingCreator({...editingCreator, image: e.target.value})}
                        className={`w-full ${isDark ? 'bg-[#1a1a1a] border-white/10 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'} p-3 rounded-lg border`}
                      />
                  </div>
                   <div>
                      <label className="text-xs font-bold text-gray-500 uppercase">Platform URL</label>
                      <input 
                        value={editingCreator.url}
                        onChange={e => setEditingCreator({...editingCreator, url: e.target.value})}
                        className={`w-full ${isDark ? 'bg-[#1a1a1a] border-white/10 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'} p-3 rounded-lg border`}
                      />
                  </div>
                  <div>
                       <label className="text-xs font-bold text-gray-500 uppercase">Platform</label>
                       <select 
                        value={editingCreator.platform}
                        onChange={e => setEditingCreator({...editingCreator, platform: e.target.value})}
                        className={`w-full ${isDark ? 'bg-[#1a1a1a] border-white/10 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'} p-3 rounded-lg border`}
                       >
                           <option value="youtube">YouTube</option>
                           <option value="kick">Kick</option>
                           <option value="tiktok">TikTok</option>
                       </select>
                  </div>
                  <button 
                    onClick={() => {
                        updateCreator(editingCreator.id, 'image', editingCreator.image);
                        updateCreator(editingCreator.id, 'url', editingCreator.url);
                        updateCreator(editingCreator.id, 'platform', editingCreator.platform);
                        setEditingCreator(null);
                    }}
                    className="w-full py-3 bg-blue-600 text-white rounded font-bold uppercase"
                  >
                      Update Creator
                  </button>
              </div>
          )}
      </Modal>

      {/* BUTTON LINK EDITOR MODAL */}
      <Modal
        isOpen={!!editingButtonLink}
        onClose={() => setEditingButtonLink(null)}
        title="EDIT BUTTON LINK"
        size="sm"
        variant="terminal"
        theme={isDark ? 'dark' : 'light'}
      >
        {editingButtonLink && (
            <div className="space-y-4">
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">{editingButtonLink.label}</label>
                    <div className={`flex items-center gap-2 ${isDark ? 'bg-[#121212] border-white/10' : 'bg-white border-slate-300'} border rounded-lg p-3`}>
                         <Link2 size={16} className="text-gray-500" />
                         <input 
                            value={editingButtonLink.current}
                            onChange={(e) => setEditingButtonLink({...editingButtonLink, current: e.target.value})}
                            className={`flex-1 bg-transparent ${isDark ? 'text-white' : 'text-slate-900'} text-sm focus:outline-none font-mono`}
                            placeholder="https://..."
                         />
                    </div>
                    <p className="text-[10px] text-gray-500 mt-2">Example: https://discord.gg/ncly or fivem://connect/...</p>
                 </div>
                 <button 
                    onClick={() => {
                        updateContent(editingButtonLink.key, editingButtonLink.current);
                        setEditingButtonLink(null);
                    }}
                    className={`w-full py-3 ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'} font-bold uppercase tracking-widest rounded-lg`}
                 >
                     Update Link
                 </button>
            </div>
        )}
      </Modal>

      {/* --- HERO SECTION --- */}
      <section className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">
        
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div className={`absolute inset-0 z-20 ${isDark ? 'bg-gradient-to-b from-black/80 via-[#050505]/70 to-[#050505]' : 'bg-gradient-to-b from-white/80 via-slate-50/70 to-slate-50'}`}></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 z-10 mix-blend-overlay"></div>
          
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            key={content.home.hero.videoUrl} 
            onLoadedData={() => setIsVideoLoaded(true)}
            className={`w-full h-full object-cover transition-opacity duration-1000 scale-105 ${isVideoLoaded ? 'opacity-40' : 'opacity-0'}`}
          >
            <source src={content.home.hero.videoUrl} type="video/mp4" />
          </video>
        </div>

        {/* Hero Content */}
        <div className="relative z-30 text-center px-4 max-w-7xl mx-auto w-full flex flex-col items-center pt-20 perspective-container animate-fade-in-up">
            
            {/* Badge */}
            <div className="mb-8 relative z-20">
               <div className="relative group cursor-default">
                  <div className={`absolute -inset-0.5 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-1000 ${isDark ? 'bg-gradient-to-r from-white/10 via-elite-silver/20 to-white/10' : 'bg-gradient-to-r from-blue-500/10 via-blue-500/20 to-blue-500/10'}`}></div>
                  <div className={`relative flex items-center gap-5 px-6 py-3 backdrop-blur-xl border rounded-xl ring-1 transition-all duration-300 ${isDark ? 'bg-[#0a0a0a]/90 border-white/10 ring-white/5 group-hover:border-elite-silver/30' : 'bg-white/90 border-slate-200 ring-slate-200/50 group-hover:border-blue-400/30'}`}>
                      <div className="relative">
                          <div className={`text-4xl font-black font-eng italic text-transparent bg-clip-text ${isDark ? 'bg-gradient-to-b from-white to-slate-400' : 'bg-gradient-to-b from-slate-900 to-slate-500'}`}>V</div>
                      </div>
                      <div className={`w-px h-8 ${isDark ? 'bg-gradient-to-b from-transparent via-white/20 to-transparent' : 'bg-gradient-to-b from-transparent via-slate-300 to-transparent'}`}></div>
                      <div className="flex flex-col items-start leading-none">
                          <div className="flex items-center gap-2 mb-1.5">
                              <EditableText path="home.hero.season" className={`text-sm font-bold font-eng tracking-widest uppercase ${isDark ? 'text-white' : 'text-slate-900'}`} />
                              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                                  <span className="w-1 h-1 rounded-full bg-white"></span>
                                  <span className="text-[8px] font-bold text-gray-300 uppercase tracking-wide">{t("متصل", "Active")}</span>
                              </div>
                          </div>
                          <EditableText 
                            path="home.hero.badge"
                            className={`text-[10px] font-bold font-eng uppercase tracking-[0.25em] text-transparent bg-clip-text bg-[length:200%_100%] ${isDark ? 'bg-gradient-to-r from-slate-200 via-white to-slate-200' : 'bg-gradient-to-r from-slate-600 via-slate-800 to-slate-600'}`}
                          />
                      </div>
                  </div>
               </div>
            </div>

            {/* Title */}
            <div className="relative flex items-center justify-center py-10 w-full">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none select-none mix-blend-screen">
                    <span 
                        className="text-[18rem] md:text-[30rem] font-black italic font-eng leading-none text-transparent opacity-30"
                        style={{ WebkitTextStroke: `2px rgba(59, 130, 246, 0.4)`, filter: 'drop-shadow(0 0 40px rgba(59, 130, 246, 0.2)) blur(2px)' }}
                    >
                        V
                    </span>
                    <span 
                        className="absolute top-0 left-0 text-[18rem] md:text-[30rem] font-black italic font-eng leading-none text-transparent opacity-10"
                        style={{ WebkitTextStroke: isDark ? '1px rgba(255, 255, 255, 0.5)' : '1px rgba(0, 0, 0, 0.2)' }}
                    >
                        V
                    </span>
                </div>

                <h1 className="relative z-10 text-6xl md:text-9xl lg:text-[10rem] font-black leading-[0.9] tracking-tighter font-eng flex flex-col items-center select-none drop-shadow-2xl">
                    <span className="relative inline-block" style={{ textShadow: isDark ? '0 20px 60px rgba(0,0,0,0.9)' : '0 20px 60px rgba(0,0,0,0.1)' }}>
                        <EditableText path="home.hero.title" className={`${isDark ? 'bg-gradient-to-b from-white via-gray-200 to-gray-400' : 'bg-gradient-to-b from-slate-900 via-slate-700 to-slate-500'} bg-clip-text text-transparent`} />
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent bg-clip-text text-transparent bg-[length:200%_auto] mix-blend-overlay pointer-events-none">
                            {content.home.hero.title}
                        </span>
                    </span>
                </h1>
            </div>

            {/* Subtitle */}
            <div className="relative z-20 -mt-4 md:-mt-8 mb-12">
                 <div className="inline-flex flex-col items-center">
                     <EditableText 
                        path="home.hero.subtitle"
                        className="text-xl md:text-3xl font-black font-eng tracking-[0.8em] text-neutral-400 uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                     />
                     <div className="w-1/2 h-px bg-gradient-to-r from-transparent via-neutral-500 to-transparent mt-4"></div>
                 </div>
            </div>
            
            <div className="relative z-20">
                <EditableText 
                    path="home.hero.description"
                    multiline
                    as="p"
                    className={`relative text-lg md:text-2xl font-light max-w-3xl mx-auto mb-12 leading-relaxed tracking-wide ${isDark ? 'text-gray-300' : 'text-slate-600'}`}
                />
            </div>

            {/* Buttons */}
            <div className="relative z-20 flex flex-col sm:flex-row gap-5 w-full max-w-md">
               {/* Primary Button */}
               <div className="relative flex-1 group">
                   {isEditing && (
                       <div className="absolute -top-3 -right-3 z-50 bg-blue-600 text-white p-1 rounded-full shadow-lg">
                           <Settings size={12} />
                       </div>
                   )}
                   <a 
                     href={content.home.hero.primaryButtonLink}
                     onClick={(e) => handleButtonClick(e, 'primary', () => setShowConnectModal(true))}
                     className={`w-full h-14 md:h-16 ${isDark ? 'bg-white text-black' : 'bg-slate-900 text-white'} rounded-xl md:rounded-2xl flex items-center justify-center font-black uppercase tracking-wider overflow-hidden hover:scale-105 transition-all duration-300 shadow-[0_0_40px_rgba(255,255,255,0.15)] relative ${isEditing ? 'cursor-alias' : ''}`}
                   >
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 z-10"></div>
                     <span className="relative z-20 flex items-center gap-3 text-sm md:text-base pointer-events-none">
                        <Play size={20} className={isDark ? "fill-black" : "fill-white"} /> 
                        <EditableText path="home.hero.primaryButtonText" />
                     </span>
                   </a>
               </div>
               
               {/* Secondary Button */}
               <div className="relative flex-1 group">
                   {isEditing && (
                       <div className="absolute -top-3 -right-3 z-50 bg-blue-600 text-white p-1 rounded-full shadow-lg">
                           <Settings size={12} />
                       </div>
                   )}
                   <a 
                     href={discordUrl}
                     target="_blank" 
                     rel="noreferrer"
                     onClick={(e) => handleButtonClick(e, 'secondary', () => {})}
                     className={`w-full h-14 md:h-16 bg-[#5865F2]/10 border border-[#5865F2]/30 text-[#5865F2] ${isDark ? 'hover:bg-[#5865F2] hover:text-white' : 'hover:bg-[#5865F2] hover:text-white'} rounded-xl md:rounded-2xl flex items-center justify-center font-bold uppercase tracking-wider backdrop-blur-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(88,101,242,0.4)] relative ${isEditing ? 'cursor-alias' : ''}`}
                   >
                     <span className="flex items-center gap-3 text-sm md:text-base pointer-events-none">
                        <Gamepad2 size={20} /> 
                        <EditableText path="home.hero.secondaryButtonText" />
                     </span>
                   </a>
               </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-[-15vh] md:bottom-[-20vh] opacity-50 hover:opacity-100 transition-opacity">
               <div className={`p-2 rounded-full border bg-black/20 backdrop-blur-md animate-bounce ${isDark ? 'border-white/10 text-white' : 'border-black/10 text-black'}`}>
                   <ChevronDown size={24} />
               </div>
            </div>
        </div>
      </section>

      {/* --- FACTIONS: IDENTITY SELECTION --- */}
      <section className={`py-40 relative border-t overflow-hidden ${isDark ? 'bg-gradient-to-b from-black via-[#0a0a0a] to-black border-white/5' : 'bg-slate-50 border-slate-200'}`}>
         
         <div className="max-w-[1400px] mx-auto px-6 relative z-10">
            
            {/* Header */}
            <RevealOnScroll className="relative mb-24 text-center">
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-6 mb-8 opacity-70">
                         <div className="h-px w-20 bg-gradient-to-r from-transparent to-neutral-600"></div>
                         <div className="flex items-center gap-2 font-mono text-xs tracking-[0.4em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-600 font-bold">
                             <Fingerprint size={12} className="text-neutral-500" />
                             <span>{t("اختيار الهوية", "Identity Selection")}</span>
                         </div>
                         <div className="h-px w-20 bg-gradient-to-l from-transparent to-neutral-600"></div>
                    </div>
                    
                    <h3 className={`text-6xl md:text-8xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng tracking-tighter uppercase relative z-10 group cursor-default select-none`}>
                        <span className="absolute -inset-1 text-transparent text-stroke-strong opacity-20 blur-[1px] group-hover:blur-none transition-all duration-500">
                             <EditableText path="home.factionsTitle" />
                        </span>
                        <span className={`relative bg-clip-text text-transparent ${isDark ? 'bg-gradient-to-b from-white via-gray-200 to-gray-500' : 'bg-gradient-to-b from-slate-900 via-slate-700 to-slate-500'} drop-shadow-[0_10px_30px_rgba(0,0,0,1)]`}>
                            <EditableText path="home.factionsTitle" />
                        </span>
                    </h3>

                    <EditableText 
                        path="home.factionsDesc" 
                        as="p"
                        className={`mt-8 ${isDark ? 'text-gray-400 border-white/5' : 'text-slate-500 border-slate-200'} max-w-lg mx-auto text-base md:text-lg leading-relaxed border-t pt-8`}
                    />
                </div>
            </RevealOnScroll>

            {/* CARDS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* ... Cards content remains ... */}
                {content.factions.map((faction, idx) => {
                    const IconComp = Icons[faction.icon] || Box;
                    const delay = (idx + 1) * 100;

                    return (
                        <RevealOnScroll key={faction.id} delay={delay} className="h-[650px]">
                            <TiltCard className={`h-full rounded-[2rem] ${isDark ? `bg-[#0c0d12] border-${faction.color}-900/30` : `bg-white border-slate-200 shadow-xl`} border flex flex-col relative overflow-hidden group hover:border-${faction.color}-500/50 hover:shadow-[0_0_60px_rgba(${faction.color === 'blue' ? '37,99,235' : faction.color === 'red' ? '239,68,68' : '245,158,11'},0.2)] transition-all duration-500`}>
                                <TechCorners color={`border-${faction.color}-900/30`} activeColor={`border-${faction.color}-500`} />
                                
                                {isEditing && (
                                    <div className="absolute top-4 right-4 z-50 flex gap-2">
                                        <button onClick={() => removeFaction(faction.id)} className="p-2 bg-red-600 text-white rounded-full hover:scale-110 transition-transform"><Trash2 size={16} /></button>
                                    </div>
                                )}

                                {/* Image Layer */}
                                <div className="absolute inset-0 z-0">
                                    <img 
                                        src={faction.image} 
                                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 filter grayscale-[0.8] contrast-125 brightness-[0.4] group-hover:grayscale-0 group-hover:brightness-75"
                                        alt={faction.title}
                                    />
                                    <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#0c0d12] via-[#0c0d12]/60' : 'from-white via-white/60'} to-${faction.color}-900/10`}></div>
                                </div>

                                {/* HUD Elements */}
                                <div className="absolute top-6 left-6 z-20 flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-1.5 h-1.5 bg-${faction.color}-500 rounded-full`}></div>
                                        <EditableText value={faction.statusText} onChange={val => updateFaction(faction.id, 'statusText', val)} className={`text-[9px] font-bold text-${faction.color}-400 uppercase tracking-widest font-mono`} />
                                    </div>
                                    <EditableText value={faction.statusValue} onChange={val => updateFaction(faction.id, 'statusValue', val)} className={`text-[9px] text-${faction.color}-500/50 font-mono tracking-wider`} />
                                </div>

                                {/* Center Hologram */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110 z-10 perspective-1000">
                                    <div className="relative w-48 h-48 flex items-center justify-center transform-style-3d">
                                        <IconComp size={72} className={`text-${faction.color}-500 drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]`} />
                                    </div>
                                </div>

                                {/* Bottom Content */}
                                <div className="relative z-20 mt-auto p-8 md:p-10 flex flex-col items-start text-left">
                                    <div className="flex items-center gap-3 mb-3 overflow-hidden">
                                        <span className={`w-8 h-[2px] bg-${faction.color}-500 group-hover:w-16 transition-all duration-500`}></span>
                                        <EditableText value={faction.subtitle} onChange={val => updateFaction(faction.id, 'subtitle', val)} className={`text-${faction.color}-400 font-bold uppercase tracking-[0.2em] text-xs font-mono`} />
                                    </div>
                                    
                                    <EditableText 
                                        value={faction.title} 
                                        onChange={val => updateFaction(faction.id, 'title', val)}
                                        as="h2"
                                        className={`text-5xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng uppercase tracking-tighter mb-4 group-hover:text-${faction.color}-500 transition-colors`} 
                                    />
                                    
                                    <div className={`h-0 group-hover:h-24 overflow-hidden transition-all duration-500 ease-out border-t border-${faction.color}-500/20 w-full`}>
                                        <EditableText 
                                            value={faction.description} 
                                            onChange={val => updateFaction(faction.id, 'description', val)}
                                            as="p"
                                            className={`${isDark ? `text-${faction.color}-100/90` : 'text-slate-600'} text-sm leading-relaxed pt-4 font-medium text-right`} 
                                            dir="rtl"
                                        />
                                    </div>
                                </div>
                            </TiltCard>
                        </RevealOnScroll>
                    )
                })}
                
                {isEditing && (
                     <RevealOnScroll className="h-[650px]">
                        <button onClick={addFaction} className={`w-full h-full rounded-[2rem] border-2 border-dashed ${isDark ? 'border-white/10 text-gray-500 hover:text-white hover:border-white/30 hover:bg-white/5' : 'border-slate-300 text-slate-400 hover:text-blue-500 hover:border-blue-500/30 hover:bg-blue-50'} flex flex-col items-center justify-center transition-all group`}>
                            <Plus size={64} className="mb-4 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-xl uppercase tracking-widest">Add New Faction</span>
                        </button>
                     </RevealOnScroll>
                )}

            </div>
         </div>
      </section>

      {/* --- CONTENT CREATORS: SUCCESS PARTNERS --- */}
      <section className={`py-24 ${isDark ? 'bg-gradient-to-b from-black via-[#050505] to-black' : 'bg-white'} relative overflow-hidden`}>
         <div className="max-w-7xl mx-auto px-6 relative z-10">
            <RevealOnScroll className="mb-16 text-center">
                 <div className="flex items-center justify-center gap-4 mb-4 opacity-70">
                      <div className={`w-12 h-px bg-gradient-to-r from-transparent via-neutral-600 to-transparent`}></div>
                      <span className="text-xs font-bold uppercase tracking-[0.4em] text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-600">{t("شركاء النجاح", "MEDIA PARTNERS")}</span>
                      <div className={`w-12 h-px bg-gradient-to-r from-transparent via-neutral-600 to-transparent`}></div>
                 </div>
                 <EditableText 
                    path="home.creatorsTitle"
                    as="h2"
                    className={`text-4xl md:text-5xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng uppercase tracking-tighter mb-4 block`}
                 />
                 <EditableText 
                    path="home.creatorsDesc"
                    as="p"
                    className={`${isDark ? 'text-gray-400' : 'text-slate-500'} max-w-xl mx-auto text-lg`}
                 />
            </RevealOnScroll>

            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
                {content.contentCreators.map((creator) => {
                    // Determine Platform Colors for Ring
                    const platformRing = creator.platform === 'youtube' ? 'border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.5)]' : 
                                         creator.platform === 'kick' ? 'border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]' : 
                                         'border-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.5)]';

                    return (
                        <RevealOnScroll key={creator.id} className="relative flex flex-col items-center">
                            <div className="group relative flex flex-col items-center">
                                 <div 
                                    onClick={() => !isEditing && creator.url && window.open(creator.url, '_blank')}
                                    className={`
                                        w-28 h-28 md:w-36 md:h-36 rounded-full p-1 border-[3px] ${platformRing} 
                                        cursor-pointer transition-transform duration-300 hover:scale-110 
                                        relative ${isDark ? 'bg-[#0a0a0a]' : 'bg-white'}
                                    `}
                                 >
                                     <img 
                                        src={creator.image} 
                                        alt={creator.name} 
                                        className="w-full h-full rounded-full object-cover"
                                     />
                                     
                                     {isEditing && (
                                         <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center gap-2 z-20 backdrop-blur-sm">
                                             <button onClick={(e) => { e.stopPropagation(); setEditingCreator(creator); }} className="p-1.5 bg-blue-600 text-white rounded-full"><Edit size={14}/></button>
                                             <button onClick={(e) => { e.stopPropagation(); removeCreator(creator.id); }} className="p-1.5 bg-red-600 text-white rounded-full"><Trash2 size={14}/></button>
                                         </div>
                                     )}
                                 </div>

                                 <div className="mt-4 text-center">
                                      <EditableText 
                                        value={creator.name} 
                                        onChange={(v) => updateCreator(creator.id, 'name', v)} 
                                        className={`block text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-wider mb-1 group-hover:text-blue-400 transition-colors`} 
                                      />
                                 </div>
                            </div>
                        </RevealOnScroll>
                    )
                })}

                {isEditing && (
                    <button onClick={addCreator} className={`w-28 h-28 md:w-36 md:h-36 rounded-full border-2 border-dashed ${isDark ? 'border-white/20 text-gray-500 hover:text-white hover:border-white/50' : 'border-slate-300 text-slate-400 hover:text-blue-500 hover:border-blue-400'} flex flex-col items-center justify-center transition-all group`}>
                        <Plus size={32} className="group-hover:scale-110 transition-transform mb-2" />
                        <span className="text-[9px] font-bold uppercase tracking-widest">Add New</span>
                    </button>
                )}
            </div>
         </div>
      </section>

      {/* --- FEATURES: SYSTEM CORE --- */}
      <section className={`py-32 ${isDark ? 'bg-gradient-to-b from-black via-[#0a0a0a] to-black' : 'bg-slate-100'} relative overflow-hidden`}>
          <div className="max-w-7xl mx-auto px-6 relative z-10">
              <RevealOnScroll className="mb-20">
                  <div className="flex flex-col items-center mb-16 opacity-70">
                        <div className="flex items-center gap-6">
                             <div className="h-px w-24 bg-gradient-to-r from-transparent to-neutral-600"></div>
                             <div className="flex flex-col items-center gap-1">
                                 <div className="text-[10px] font-mono tracking-[0.6em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-600 font-bold">{t("النظام يعمل", "SYSTEM ONLINE")}</div>
                                 <div className="w-1 h-1 bg-neutral-400 rounded-full"></div>
                             </div>
                             <div className="h-px w-24 bg-gradient-to-l from-transparent to-neutral-600"></div>
                        </div>
                  </div>

                  <div className="flex flex-col items-center text-center">
                      <h2 className={`text-5xl md:text-8xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng tracking-tighter uppercase mb-6 relative`}>
                          <span className="relative inline-block">
                              <EditableText path="home.featuresTitle" />
                          </span>
                      </h2>
                      <EditableText 
                        path="home.featuresDesc" 
                        as="p"
                        className={`max-w-2xl ${isDark ? 'text-gray-400' : 'text-slate-600'} text-lg leading-relaxed`} 
                        dir="rtl"
                      />
                  </div>
              </RevealOnScroll>

              <div className={`flex flex-col border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                  
                  {content.features.map((feature, idx) => (
                      <RevealOnScroll key={feature.id} delay={idx * 100}>
                          <div className={`group relative border-b ${isDark ? 'border-white/5 hover:bg-white/[0.02]' : 'border-slate-200 hover:bg-white'} py-12 px-4 md:px-8 transition-colors`}>
                              
                              {isEditing && (
                                  <div className="absolute top-4 right-4 z-50 flex gap-2">
                                      <button onClick={() => setEditingFeature(feature)} className="p-2 bg-blue-600 text-white rounded-full hover:scale-110 transition-transform shadow-lg"><Edit size={14} /></button>
                                      <button onClick={() => removeFeature(feature.id)} className="p-2 bg-red-600 text-white rounded-full hover:scale-110 transition-transform shadow-lg"><Trash2 size={14} /></button>
                                  </div>
                              )}

                              <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
                                  <div className="flex items-center gap-8 w-full lg:w-1/3">
                                      <button onClick={() => isEditing && setEditingFeature(feature)} className={`relative ${isEditing ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}>
                                          <CyberIcon iconName={feature.icon} colorClass={`${feature.color}-500`} shadowColor={`rgba(var(--color-${feature.color}-500), 0.8)`} />
                                          {isEditing && <div className="absolute -top-2 -right-2 bg-blue-500 rounded-full p-1"><Edit size={10} className="text-white"/></div>}
                                      </button>
                                      
                                      <div>
                                          <EditableText 
                                            value={feature.title} 
                                            onChange={val => updateFeature(feature.id, 'title', val)}
                                            as="h3"
                                            className={`text-3xl font-black font-eng ${isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-tighter group-hover:translate-x-2 transition-transform duration-300 block`}
                                          />
                                          <div className="flex items-center gap-3 mt-2">
                                             <EditableText 
                                                value={feature.subtitle}
                                                onChange={val => updateFeature(feature.id, 'subtitle', val)}
                                                className={`text-[10px] font-mono text-${feature.color}-500 tracking-widest uppercase`}
                                             />
                                          </div>
                                      </div>
                                  </div>

                                  <div className="hidden lg:flex flex-1 justify-center opacity-20 group-hover:opacity-100 transition-opacity duration-500">
                                       <div className={`flex items-end gap-1 h-10 w-48`}>
                                           {[40, 60, 30, 80, 50, 90, 60, 40, 70, 50].map((h, i) => (
                                               <div key={i} className={`flex-1 bg-${feature.color}-500`} style={{ height: `${h}%`, opacity: (i+1)/10 }}></div>
                                           ))}
                                       </div>
                                  </div>

                                  <div className="w-full lg:w-1/3 text-right">
                                      <EditableText 
                                        value={feature.description}
                                        onChange={val => updateFeature(feature.id, 'description', val)}
                                        as="p"
                                        className={`${isDark ? 'text-gray-400 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'} text-base leading-relaxed font-medium transition-colors`} 
                                        dir="rtl"
                                      />
                                  </div>
                              </div>
                          </div>
                      </RevealOnScroll>
                  ))}
                  
                  {isEditing && (
                      <div className={`py-8 flex justify-center border-t border-dashed ${isDark ? 'border-white/5' : 'border-slate-300'}`}>
                          <button 
                            onClick={addFeature}
                            className={`flex items-center gap-2 px-8 py-4 ${isDark ? 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10' : 'bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-slate-900 border-slate-300'} rounded-xl border transition-all group`}
                          >
                              <Plus size={24} className="group-hover:scale-110 transition-transform" />
                              <span className="font-bold uppercase tracking-widest">Add New System Module</span>
                          </button>
                      </div>
                  )}

              </div>
          </div>
      </section>

      {/* --- CTA: JOIN THE ELITE / RESTRICTED AREA --- */}
      <section className={`relative py-40 ${isDark ? 'bg-gradient-to-b from-black via-[#0a0a0a] to-black' : 'bg-slate-50'} flex items-center justify-center overflow-hidden`}>
         
         <RevealOnScroll className="relative z-10 w-full max-w-[1400px] mx-auto px-4">
             <div className="relative isolate flex flex-col items-center text-center">
                
                {/* HUD Top */}
                <div className="mb-16 opacity-50 flex items-center gap-6">
                    <div className="h-px w-24 bg-gradient-to-r from-transparent to-neutral-600"></div>
                    <div className="flex flex-col items-center gap-1">
                        <div className="text-[10px] font-mono tracking-[0.6em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-600 font-bold">{t("منطقة محظورة", "RESTRICTED ACCESS")}</div>
                        <div className="w-1 h-1 bg-neutral-400 rounded-full"></div>
                    </div>
                    <div className="h-px w-24 bg-gradient-to-l from-transparent to-neutral-600"></div>
                </div>

                {/* Massive Text */}
                <div className="relative mb-24 group cursor-default">
                    <h2 className={`text-[3.5rem] md:text-[6rem] lg:text-[9rem] font-black font-eng leading-[0.8] tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'} flex flex-col items-center`}>
                        <EditableText 
                            path="home.ctaTitle" 
                            className={`text-transparent bg-clip-text ${isDark ? 'bg-gradient-to-b from-gray-400 to-gray-700' : 'bg-gradient-to-b from-slate-600 to-slate-900'} text-[0.4em] mb-4 tracking-normal font-bold`}
                        />
                        <span className={`relative block drop-shadow-[0_0_60px_rgba(255,255,255,0.2)]`}>
                            <EditableText path="home.ctaSubtitle" />
                        </span>
                        <span className={`relative block text-transparent bg-clip-text ${isDark ? 'bg-gradient-to-b from-white via-white to-gray-400' : 'bg-gradient-to-b from-slate-900 via-slate-800 to-slate-500'}`}>
                            ELITE?
                        </span>
                    </h2>
                </div>

                <EditableText 
                    path="home.ctaDesc"
                    as="p"
                    className={`max-w-2xl ${isDark ? 'text-gray-400 border-white/5' : 'text-slate-500 border-slate-300'} text-lg md:text-2xl font-light leading-relaxed mb-20 px-6 border-l-2 border-r-2 py-4`}
                    dir="rtl"
                />

                {/* Buttons */}
                <div className="flex flex-col md:flex-row gap-8 w-full max-w-3xl px-6">
                    <button 
                        onClick={() => setShowConnectModal(true)}
                        className={`group relative flex-1 h-24 ${isDark ? 'bg-[#0a0a0a] border-white/10 hover:border-white/30 text-white' : 'bg-white border-slate-200 hover:border-blue-400 text-slate-900 shadow-xl'} border flex items-center justify-between px-10 overflow-hidden transition-all duration-500 text-left`}
                    >
                        <div className="relative z-10 flex flex-col items-start">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest transition-colors mb-1">Step 01</span>
                            <span className="font-black font-eng text-2xl md:text-3xl uppercase tracking-tighter">{t("اتصال", "CONNECT")}</span>
                        </div>
                        <div className={`relative z-10 w-12 h-12 border ${isDark ? 'border-white/20' : 'border-slate-300'} rounded-full flex items-center justify-center transition-all duration-300`}>
                            <Power className="w-6 h-6" />
                        </div>
                    </button>

                    <a 
                        href={discordUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative flex-1 h-24 bg-[#5865F2] flex items-center justify-between px-10 overflow-hidden transition-all duration-500 hover:shadow-[0_0_80px_rgba(88,101,242,0.4)]"
                    >
                        <div className="relative z-10 flex flex-col items-start">
                            <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest group-hover:text-white transition-colors mb-1">{t("مجتمع", "Community")}</span>
                            <span className="text-white font-black font-eng text-2xl md:text-3xl uppercase tracking-tighter">DISCORD</span>
                        </div>
                        <div className="relative z-10 w-12 h-12 bg-black/20 rounded-full flex items-center justify-center group-hover:bg-white group-hover:text-[#5865F2] transition-all duration-300">
                            <Gamepad2 size={24} />
                        </div>
                    </a>
                </div>
             </div>
         </RevealOnScroll>
      </section>

    </div>
  );
};

export default Home;