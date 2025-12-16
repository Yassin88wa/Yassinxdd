import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, Settings, Shield, X, LifeBuoy, Save, Plus, Trash2, Edit2, Briefcase, 
  User as UserIcon, Home as HomeIcon, FileText, Key, Type, List, Menu, Eye, LogOut, Moon, Sun, 
  Globe, Search, Bell, CheckCircle2, AlertTriangle, ChevronDown, BookOpen, HelpCircle, Gavel, 
  ToggleLeft, ToggleRight, MousePointer2, GraduationCap, Video, Star, ExternalLink, Trophy, 
  DollarSign, Mail, Camera, Activity, Calendar, Upload, Clock, MessageSquare, Award, MonitorPlay,
  FileCheck, UserCheck, Layers, Type as TypeIcon, Edit, Languages, Monitor, LayoutTemplate,
  ChevronLeft, ChevronRight, MoreHorizontal, ArrowUpRight, Link as LinkIcon, PenTool, Lock,
  PanelLeftClose, PanelLeftOpen, LogIn, Fingerprint, ShieldCheck, Database, Zap, Hash, Filter,
  Ban, Lock as LockIcon, Check, XCircle, Play, Server, Cpu, HardDrive, TrendingUp, BarChart3,
  MousePointerClick, Eye as EyeIcon, ShoppingCart, Smartphone, Gamepad2, Command, PieChart, Sparkles,
  Hourglass, Image as ImageIcon, Disc, Inbox, UserCog, Wifi, PlusCircle, MinusCircle, Link2
} from 'lucide-react';
import { Ticket, NewsPost, Job, User, Role, JobApplication, CMSContent, Tutorial, Rule, QuizQuestion, RolePermissions, Permission, DashboardStat, QuizResult, ContentCreator } from '../types';
import { useNotification } from '../context/NotificationContext';
import { Modal } from '../components/Modal';
import { DEFAULT_ROLES, APP_NAME, DEFAULT_LOGO } from '../constants';
import { Link, useNavigate, useThemeLang } from '../context/ThemeLanguageContext';
import { useContent, EditableText } from '../context/ContentContext';
import { api } from '../services/api';

// Helper to get default permission object
const defaultPerm = { view: false, create: false, edit: false, delete: false, action: false };

const PERMISSION_MODULES = [
    { key: 'users', label: 'المستخدمين', icon: Users },
    { key: 'roles', label: 'الرتب والصلاحيات', icon: UserCog },
    { key: 'news', label: 'الأخبار', icon: FileText },
    { key: 'rules', label: 'القوانين', icon: Gavel },
    { key: 'jobs', label: 'الوظائف', icon: Briefcase },
    { key: 'jobApplications', label: 'طلبات التوظيف', icon: FileCheck },
    { key: 'tutorials', label: 'الشروحات', icon: BookOpen },
    { key: 'quiz', label: 'الاختبارات', icon: HelpCircle },
    { key: 'support', label: 'الدعم الفني', icon: LifeBuoy },
    { key: 'settings', label: 'الإعدادات', icon: Settings },
];

const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  const [discordStats, setDiscordStats] = useState({ online: 0, members: 0 });
  const [fivemStats, setFivemStats] = useState({ online: 0, max: 128 });

  const { theme, lang, toggleTheme, toggleLang, t } = useThemeLang();
  const isDark = theme === 'DARK';
  
  const navigate = useNavigate();
  const { toggleEditing, enableEditing, content, isEditing } = useContent();
  
  const [news, setNews] = useState<NewsPost[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [quizTimeLimit, setQuizTimeLimit] = useState<number>(10);
  const [creators, setCreators] = useState<ContentCreator[]>([]);
  
  // Initialize settings with empty strings to ensure inputs are controlled
  const [siteSettings, setSiteSettings] = useState<any>({ 
      maintenance: false, 
      serverName: APP_NAME, 
      logo: DEFAULT_LOGO, 
      dashboardLogo: '',
      quizLogo: '',
      discordUrl: '', 
      cfxUrl: '',
      storeUrl: ''
  });

  const [editItem, setEditItem] = useState<any | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteType, setDeleteType] = useState<string>('');
  
  // Review Modals
  const [selectedQuizResult, setSelectedQuizResult] = useState<QuizResult | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);

  const { addNotification } = useNotification();

  useEffect(() => {
    const fetchData = async () => {
        setUsers(await api.users.getAll());
        setNews(await api.news.getAll());
        setJobs(await api.jobs.getAll());
        setApplications(await api.applications.getAll());
        setRules(await api.rules.getAll());
        setTutorials(await api.tutorials.getAll());
        setQuizQuestions(await api.quiz.getQuestions());
        setQuizResults(await api.quiz.getResults());
        setRoles(await api.roles.getAll());
        
        const qConfig = await api.quiz.getConfig();
        setQuizTimeLimit(qConfig.timeLimitMinutes);

        const cmsData = await api.content.get();
        if(cmsData && cmsData.contentCreators) {
            setCreators(cmsData.contentCreators);
        }

        const _settings = await api.settings.get();
        if (_settings) {
            setSiteSettings(prev => ({
                ...prev, 
                ..._settings,
                serverName: _settings.serverName || '',
                discordUrl: _settings.discordUrl || '',
                cfxUrl: _settings.cfxUrl || '',
                storeUrl: _settings.storeUrl || ''
            }));
            if (_settings.dashboardLogo) setLogo(_settings.dashboardLogo);
            else if (_settings.logo) setLogo(_settings.logo);
        }

        setFivemStats({ online: 0, max: 128 });
        
        const discord = await api.system.getDiscordStats('ncly');
        setDiscordStats(discord);
    };
    fetchData();

    const storedUser = localStorage.getItem('newpixel_current_user');
    if (storedUser) setCurrentUser(JSON.parse(storedUser));

  }, []);

  // SCROLL BEHAVIOR REMOVED as requested (keep me below)

  const saveQuizConfig = async () => {
      await api.quiz.saveConfig({ timeLimitMinutes: quizTimeLimit });
      addNotification(t("تم تحديث إعدادات الاختبار", "Quiz settings updated"), "success");
  };

  const filteredUsers = users.filter(user => {
      const matchesSearch = user.username.toLowerCase().includes(userSearch.toLowerCase()) || 
                            user.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchesRole = userRoleFilter === 'all' || user.roleId === userRoleFilter;
      return matchesSearch && matchesRole;
  });

  const styles = {
      bg: theme === 'DARK' ? 'bg-[#030304]' : 'bg-[#f8fafc]',
      text: theme === 'DARK' ? 'text-gray-400' : 'text-slate-600',
      textMain: theme === 'DARK' ? 'text-gray-100' : 'text-slate-900',
      heading: theme === 'DARK' ? 'text-white' : 'text-slate-900',
      card: theme === 'DARK' ? 'bg-[#0a0a0a] border border-white/5 shadow-2xl' : 'bg-white border border-slate-200 shadow-xl shadow-slate-200/50',
      input: theme === 'DARK' 
        ? 'bg-[#18181b] border border-white/20 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-gray-500' 
        : 'bg-white border border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all',
      button: theme === 'DARK' ? 'bg-white text-black hover:bg-gray-200 shadow-lg shadow-white/5' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20',
      dashedButton: theme === 'DARK' 
        ? 'border-white/10 text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-500/5' 
        : 'border-slate-300 text-slate-400 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50',
      divider: theme === 'DARK' ? 'border-white/10' : 'border-slate-200',
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: string = 'logo') => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              setSiteSettings({...siteSettings, [field]: base64String});
              if (field === 'dashboardLogo') setLogo(base64String);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleLaunchEditor = () => {
      enableEditing();
      navigate('/');
  };

  const executeDelete = async () => {
    if (!deleteConfirmId) return;

    if (deleteType === 'users') {
        await api.users.delete(deleteConfirmId);
        setUsers(users.filter(u => u.id !== deleteConfirmId));
    } else if (deleteType === 'news') {
        await api.news.delete(deleteConfirmId);
        setNews(news.filter(n => n.id !== deleteConfirmId));
    } else if (deleteType === 'jobs') {
        await api.jobs.delete(deleteConfirmId);
        setJobs(jobs.filter(j => j.id !== deleteConfirmId));
    } else if (deleteType === 'rules') {
        await api.rules.delete(deleteConfirmId);
        setRules(rules.filter(r => r.id !== deleteConfirmId));
    } else if (deleteType === 'tutorials') {
        await api.tutorials.delete(deleteConfirmId);
        setTutorials(tutorials.filter(t => t.id !== deleteConfirmId));
    } else if (deleteType === 'quizQuestions') {
        await api.quiz.deleteQuestion(deleteConfirmId);
        setQuizQuestions(quizQuestions.filter(q => q.id !== deleteConfirmId));
    } else if (deleteType === 'creators') {
        const newCreators = creators.filter(c => c.id !== deleteConfirmId);
        setCreators(newCreators);
        const currentContent = await api.content.get();
        await api.content.save({...currentContent, contentCreators: newCreators});
        window.dispatchEvent(new Event('content-updated'));
    } else if (deleteType === 'roles') {
        await api.roles.delete(deleteConfirmId);
        setRoles(roles.filter(r => r.id !== deleteConfirmId));
    }

    addNotification(t('تم الحذف بنجاح', 'Deleted successfully'), 'success');
    setDeleteConfirmId(null);
  };

  const handleSaveEdit = async (item: any) => {
      if (!item) return;

      if (item.recordType === 'news') {
          const newItem = item.id ? item : { ...item, id: Date.now().toString(), date: new Date().toISOString().split('T')[0] };
          await api.news.save(newItem);
          setNews(prev => {
              const exists = prev.find(n => n.id === newItem.id);
              return exists ? prev.map(n => n.id === newItem.id ? newItem : n) : [newItem, ...prev];
          });
      } else if (item.recordType === 'job') {
          const newItem = item.id ? item : { ...item, id: `job-${Date.now()}` };
          await api.jobs.save(newItem);
          setJobs(prev => {
              const exists = prev.find(j => j.id === newItem.id);
              return exists ? prev.map(j => j.id === newItem.id ? newItem : j) : [newItem, ...prev];
          });
      } else if (item.recordType === 'user') {
          const newItem = item.id ? item : { 
              ...item, 
              id: `usr-${Date.now()}`,
              joinedAt: new Date().toISOString(),
              avatar: item.avatar || 'https://via.placeholder.com/150' 
          };
          
          await api.users.save(newItem);
          
          setUsers(prev => {
              const exists = prev.find(u => u.id === newItem.id);
              return exists ? prev.map(u => u.id === newItem.id ? newItem : u) : [newItem, ...prev];
          });
      } else if (item.recordType === 'role') {
          const newItem = item.id ? item : { ...item, id: `role-${Date.now()}` };
          await api.roles.save(newItem);
          setRoles(prev => {
              const exists = prev.find(r => r.id === newItem.id);
              return exists ? prev.map(r => r.id === newItem.id ? newItem : r) : [newItem, ...prev];
          });
      } else if (item.recordType === 'rule') {
          const newItem = item.id ? item : { ...item, id: `rule-${Date.now()}` };
          await api.rules.save(newItem);
          setRules(prev => {
              const exists = prev.find(r => r.id === newItem.id);
              return exists ? prev.map(r => r.id === newItem.id ? newItem : r) : [newItem, ...prev];
          });
      } else if (item.recordType === 'tutorial') {
           const newItem = item.id ? item : { ...item, id: `tut-${Date.now()}` };
           await api.tutorials.save(newItem);
           setTutorials(prev => {
              const exists = prev.find(t => t.id === newItem.id);
              return exists ? prev.map(t => t.id === newItem.id ? newItem : t) : [newItem, ...prev];
           });
      } else if (item.recordType === 'creator') {
           const newItem = item.id ? item : { ...item, id: `creator-${Date.now()}` };
           const updatedCreators = creators.some(c => c.id === newItem.id) 
                ? creators.map(c => c.id === newItem.id ? newItem : c) 
                : [...creators, newItem];
           setCreators(updatedCreators);
           const currentContent = await api.content.get();
           await api.content.save({...currentContent, contentCreators: updatedCreators});
      } else if (item.recordType === 'quizQuestion') {
           const newItem = item.id ? item : { ...item, id: `q-${Date.now()}` };
           await api.quiz.saveQuestion(newItem);
           setQuizQuestions(prev => {
               const exists = prev.find(q => q.id === newItem.id);
               return exists ? prev.map(q => q.id === newItem.id ? newItem : q) : [...prev, newItem];
           });
      }
      
      addNotification(t('تم حفظ التغييرات', 'Changes saved successfully'), 'success');
      setEditItem(null);
  };

  const handleLogout = async () => {
      await api.auth.logout();
      localStorage.removeItem('newpixel_current_user');
      navigate('/');
  };

  // Reusable UI Components
  const AddButton: React.FC<{ onClick: () => void; label: string }> = ({ onClick, label }) => (
      <button 
        onClick={onClick} 
        className={`group border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center p-8 transition-all min-h-[250px] ${styles.dashedButton}`}
      >
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <Plus size={32} />
          </div>
          <span className="font-black text-lg uppercase tracking-widest">{label}</span>
      </button>
  );

  const GridContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {children}
      </div>
  );

  const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
      <div className={`${styles.card} p-6 rounded-[2rem] relative group flex flex-col transition-all duration-300 hover:-translate-y-1 ${className}`}>
          {children}
      </div>
  );

  const EmptyState: React.FC<{ label: string }> = ({ label }) => (
      <div className={`w-full py-24 flex flex-col items-center justify-center border-2 border-dashed rounded-[2rem] ${isDark ? 'border-white/5 bg-white/[0.01]' : 'border-slate-300 bg-slate-50'}`}>
          <div className="w-16 h-16 bg-gray-500/10 rounded-full flex items-center justify-center mb-4 text-gray-500">
              <Inbox size={32} />
          </div>
          <span className="text-gray-500 font-bold uppercase tracking-widest text-sm">{label}</span>
      </div>
  );

  const StatCard = ({ label, value, icon: Icon, color }: any) => (
      <div className={`${styles.card} p-6 rounded-[2rem] flex items-center gap-4 hover:-translate-y-1 transition-transform`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-slate-100'} ${color}`}>
              <Icon size={28} />
          </div>
          <div>
              <div className="text-3xl font-black font-mono leading-none mb-1">{value}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{label}</div>
          </div>
      </div>
  );

  const NavItem: React.FC<{ id: string; icon: any; label: string; path: string }> = ({ id, icon: Icon, label, path }) => {
      const isActive = activeTab === id;
      return (
        <button 
            onClick={() => setActiveTab(id)}
            className={`
                group relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 w-full overflow-hidden
                ${isActive 
                    ? 'bg-gradient-to-r from-blue-600/10 to-transparent text-blue-500' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }
            `}
            title={!isSidebarOpen ? label : ''}
        >
            {isActive && (
                <div className={`absolute ${lang === 'AR' ? 'right-0' : 'left-0'} top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 ${lang === 'AR' ? 'rounded-l-full' : 'rounded-r-full'} shadow-[0_0_10px_rgba(59,130,246,0.5)]`}></div>
            )}
            
            <div className={`relative z-10 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-blue-500' : 'text-current'} ${!isSidebarOpen ? 'mx-auto' : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
            </div>

            <div className={`flex-1 ${lang === 'AR' ? 'text-right' : 'text-left'} whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto translate-x-0' : 'opacity-0 w-0 hidden'}`}>
                <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-white' : ''}`}>
                    {label}
                </span>
            </div>
            
            {isActive && isSidebarOpen && (
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse"></div>
            )}
        </button>
      );
  };

  const SidebarSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
      <div className="mb-6">
          <div className={`px-4 mb-2 text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] transition-all duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              {title}
          </div>
          <div className="space-y-1">
              {children}
          </div>
      </div>
  );

  return (
    <div className={`min-h-screen ${styles.bg} ${styles.text} flex font-sans transition-colors duration-300`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      {/* SIDEBAR */}
      <aside 
        className={`fixed ${lang === 'AR' ? 'right-0 border-l' : 'left-0 border-r'} top-0 bottom-0 z-50 flex flex-col transition-[width] duration-500 cubic-bezier(0.25, 1, 0.5, 1) ${isSidebarOpen ? 'w-72' : 'w-20'} bg-[#09090b]/90 backdrop-blur-2xl border-white/5 shadow-2xl`}
      >
          {/* Logo Area */}
          <div className="h-[90px] flex items-center justify-center relative">
              <div className={`flex items-center gap-3 transition-all duration-500 ${isSidebarOpen ? 'px-6 w-full' : 'px-0 justify-center'}`}>
                  <div className="relative group cursor-pointer">
                      <div className="absolute -inset-2 bg-blue-500/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <img src={logo} className="w-8 h-8 object-contain relative z-10 transition-transform duration-500 group-hover:rotate-12" />
                  </div>
                  
                  <div className={`flex flex-col overflow-hidden transition-all duration-500 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
                      <span className="text-lg font-black text-white tracking-tight leading-none whitespace-nowrap">NEWPIXEL</span>
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-[0.2em] whitespace-nowrap">Admin Console</span>
                  </div>
              </div>
              
              {/* Collapse Toggle */}
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`absolute top-1/2 -translate-y-1/2 ${lang === 'AR' ? '-left-3' : '-right-3'} w-6 h-6 bg-[#1a1a1a] border border-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg z-50 hover:scale-110 ${!isSidebarOpen ? 'rotate-180' : ''}`}
              >
                  <ChevronLeft size={12} />
              </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto custom-scrollbar py-6 px-3">
              <SidebarSection title={t('نظرة عامة', 'Overview')}>
                  <NavItem id="home" icon={PieChart} label={t('الإحصائيات', 'Statistics')} path="admin.sidebar.dashboard" />
                  <NavItem id="users" icon={Users} label={t('قاعدة المستخدمين', 'User Base')} path="admin.sidebar.users" />
                  <NavItem id="roles" icon={UserCog} label={t('الصلاحيات والرتب', 'Roles & Permissions')} path="admin.sidebar.roles" />
              </SidebarSection>

              <SidebarSection title={t('المحتوى', 'Content')}>
                  <NavItem id="news" icon={FileText} label={t('الأخبار والمدونة', 'News & Blog')} path="admin.sidebar.news" />
                  <NavItem id="rules" icon={Gavel} label={t('السياسات', 'Policies')} path="admin.sidebar.rules" />
                  <NavItem id="creators" icon={Video} label={t('صناع المحتوى', 'Content Creators')} path="admin.sidebar.creators" />
              </SidebarSection>

              <SidebarSection title={t('التوظيف', 'Recruitment')}>
                  <NavItem id="jobs" icon={Briefcase} label={t('التوظيف', 'Jobs')} path="admin.sidebar.jobs" />
                  <NavItem id="applications" icon={FileCheck} label={t('الطلبات', 'Applications')} path="admin.sidebar.applications" />
                  <NavItem id="tutorials" icon={BookOpen} label={t('الشروحات', 'Descriptions')} path="admin.sidebar.tutorials" />
              </SidebarSection>

              <SidebarSection title={t('الاختبارات', 'Quizzes')}>
                  <NavItem id="quiz" icon={HelpCircle} label={t('الاختبارات', 'Quizzes')} path="admin.sidebar.quiz" />
                  <NavItem id="quizResults" icon={CheckCircle2} label={t('النتائج', 'Results')} path="admin.sidebar.quizResults" />
              </SidebarSection>

              <SidebarSection title={t('النظام', 'System')}>
                  <NavItem id="texts" icon={PenTool} label={t('مدير الموقع', 'Site Editor')} path="admin.sidebar.texts" />
                  <NavItem id="settings" icon={Settings} label={t('إعدادات الموقع', 'Site Settings')} path="admin.sidebar.config" />
              </SidebarSection>
          </div>

          {/* Footer Controls */}
          <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-md">
              {currentUser && (
                  <Link to="/profile" className={`flex items-center gap-3 p-2 rounded-xl transition-all hover:bg-white/5 group mb-4 ${!isSidebarOpen ? 'justify-center' : ''}`}>
                      <div className="relative">
                          <img src={currentUser.avatar || "https://via.placeholder.com/40"} className="w-8 h-8 rounded-lg object-cover ring-2 ring-white/5 group-hover:ring-white/20 transition-all" />
                          <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#09090b]"></div>
                      </div>
                      <div className={`overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'w-auto opacity-100' : 'w-0 opacity-0 hidden'}`}>
                          <div className="text-xs font-bold text-white truncate">{currentUser.username}</div>
                          <div className="text-[9px] text-gray-500 uppercase">Administrator</div>
                      </div>
                  </Link>
              )}

              <div className={`grid ${isSidebarOpen ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                  <button onClick={toggleTheme} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all flex items-center justify-center" title="Toggle Theme">
                      {theme === 'DARK' ? <Moon size={16} /> : <Sun size={16} />}
                  </button>
                  <button onClick={toggleLang} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all flex items-center justify-center" title="Change Language">
                      <Languages size={16} />
                  </button>
                  <Link to="/" className={`col-span-full p-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 hover:text-white text-blue-500 transition-all flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wide group ${!isSidebarOpen ? 'aspect-square' : ''}`}>
                      <ExternalLink size={16} />
                      {isSidebarOpen && <span>{t('عرض الموقع', 'View Site')}</span>}
                  </Link>
                  <button onClick={handleLogout} className={`col-span-full p-2.5 rounded-xl bg-red-500/10 hover:bg-red-600 hover:text-white text-red-500 transition-all flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wide group ${!isSidebarOpen ? 'aspect-square' : ''}`}>
                      <LogOut size={16} />
                      {isSidebarOpen && <span>{t('تسجيل الخروج', 'Logout')}</span>}
                  </button>
              </div>
          </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 p-8 md:p-10 transition-[margin] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${isSidebarOpen ? (lang === 'AR' ? 'mr-72' : 'ml-72') : (lang === 'AR' ? 'mr-20' : 'ml-20')} overflow-x-hidden relative`}>
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 animate-fade-in-up">
              <div>
                  <h2 className={`text-4xl font-black ${styles.heading} uppercase tracking-tighter`}>
                      {activeTab === 'texts' ? t('المحرر المرئي', 'Visual Editor') : (t(activeTab, activeTab.toUpperCase()) || activeTab)}
                  </h2>
                  <div className="flex items-center gap-2 mt-2 text-sm font-medium text-gray-500">
                      <span>{t('مرحباً بك', 'Welcome')},</span>
                      <span className="text-blue-500 font-bold bg-blue-500/10 px-2 py-0.5 rounded">{currentUser?.username || 'Administrator'}</span>
                  </div>
              </div>
              
              <div className="flex items-center gap-3">
                  <div className={`px-5 py-2.5 rounded-xl border ${styles.divider} flex items-center gap-3 text-xs font-bold uppercase tracking-wider ${styles.card}`}>
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></div>
                      {t('النظام يعمل', 'System Online')}
                  </div>
              </div>
          </div>

          <div className="animate-fade-in-up">
             {/* DASHBOARD HOME */}
             {activeTab === 'home' && (
                <div className="space-y-8">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard label={t('المستخدمين', 'Users')} value={users.length} icon={Users} color="text-blue-500" />
                        <StatCard label={t('الطلبات', 'Applications')} value={applications.length} icon={FileCheck} color="text-purple-500" />
                        <StatCard label={t('نتائج الاختبار', 'Quiz Results')} value={quizResults.length} icon={CheckCircle2} color="text-emerald-500" />
                        <StatCard label={t('المتواجدون', 'Online')} value={fivemStats.online} icon={Wifi} color="text-green-500" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Server Stats Card */}
                        <div className={`${styles.card} p-8 rounded-[2rem] relative overflow-hidden group`}>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] group-hover:bg-emerald-500/10 transition-colors"></div>
                            <div className="relative z-10 flex items-center justify-between mb-8">
                                <div>
                                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">{t('خادم اللعبة', 'Game Server')}</div>
                                    <h3 className={`text-3xl font-black ${styles.heading}`}>FiveM Server</h3>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                    <Server size={24} />
                                </div>
                            </div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-4xl font-black text-white font-mono">{fivemStats.online} <span className="text-lg text-gray-500">/ {fivemStats.max}</span></span>
                                    <span className="px-2 py-1 rounded bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wide">Online</span>
                                </div>
                                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${(fivemStats.online / fivemStats.max) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>

                        {/* Discord Stats Card */}
                        <div className={`${styles.card} p-8 rounded-[2rem] relative overflow-hidden group`}>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-[#5865F2]/5 rounded-full blur-[100px] group-hover:bg-[#5865F2]/10 transition-colors"></div>
                            <div className="relative z-10 flex items-center justify-between mb-8">
                                <div>
                                    <div className="text-xs font-bold text-[#5865F2] uppercase tracking-widest mb-1">{t('المجتمع', 'Community')}</div>
                                    <h3 className={`text-3xl font-black ${styles.heading}`}>Discord Server</h3>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-[#5865F2]/10 flex items-center justify-center text-[#5865F2] border border-[#5865F2]/20">
                                    <Disc size={24} />
                                </div>
                            </div>
                            <div className="relative z-10 grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">{t('متصل الآن', 'Online Now')}</div>
                                    <div className="text-2xl font-black text-white">{discordStats.online}</div>
                                </div>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">{t('الأعضاء', 'Total Members')}</div>
                                    <div className="text-2xl font-black text-gray-400">{discordStats.members}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
             )}
             
             {/* ROLES TAB */}
             {activeTab === 'roles' && (
                 <div className="space-y-6">
                     <div className="flex justify-end">
                         <AddButton onClick={() => setEditItem({ recordType: 'role', name: '', color: '#3b82f6', priority: 10, permissions: { dashboard: false } })} label={t('أضف رتبة', 'ADD ROLE')} />
                     </div>
                     {roles.length === 0 ? <EmptyState label={t("لا توجد رتب", "No Roles Found")} /> : (
                     <GridContainer>
                         {roles.map(role => (
                             <Card key={role.id}>
                                 <div className="flex items-center justify-between mb-4">
                                     <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-lg shadow-lg" style={{ backgroundColor: role.color }}>
                                         {role.name.charAt(0)}
                                     </div>
                                     <span className="text-xs font-mono text-gray-500">ID: {role.id}</span>
                                 </div>
                                 <h3 className={`text-xl font-bold ${styles.heading} mb-1`}>{role.name}</h3>
                                 <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
                                     <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">Prio: {role.priority}</span>
                                     <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">{role.isSystem ? 'System' : 'Custom'}</span>
                                 </div>
                                 <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                                     <button onClick={() => setEditItem({...role, recordType: 'role'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300 transition-colors">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     {!role.isSystem && (
                                         <button onClick={() => { setDeleteConfirmId(role.id); setDeleteType('roles'); }} className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-colors">
                                             <Trash2 size={16} />
                                         </button>
                                     )}
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* USERS TAB */}
             {activeTab === 'users' && (
                 <div>
                     <div className="flex gap-4 mb-8">
                         <div className="relative flex-1">
                             <input 
                                 type="text" 
                                 placeholder={t("ابحث عن مستخدم...", "Search users...")}
                                 value={userSearch}
                                 onChange={(e) => setUserSearch(e.target.value)}
                                 className={`w-full py-4 px-6 pl-12 rounded-2xl text-sm font-bold shadow-lg ${styles.input}`}
                             />
                             <Search size={20} className={`absolute ${lang === 'AR' ? 'right-4' : 'left-4'} top-4 text-gray-500`} />
                         </div>
                         <select 
                            value={userRoleFilter}
                            onChange={(e) => setUserRoleFilter(e.target.value)}
                            className={`px-6 rounded-2xl text-sm font-bold border-r-[16px] border-transparent ${styles.input} cursor-pointer`}
                         >
                             <option value="all">All Roles</option>
                             {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                         </select>
                     </div>

                     {filteredUsers.length === 0 ? <EmptyState label={t("لا يوجد مستخدمين", "No Users Found")} /> : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'user', username: '', email: '', roleId: 'user', status: 'active' })} label={t('إضافة مستخدم', 'Add User')} />
                         
                         {filteredUsers.map((u) => (
                             <Card key={u.id}>
                                 <div className="flex items-start justify-between mb-4">
                                     <img src={u.avatar || "https://via.placeholder.com/150"} className="w-16 h-16 rounded-2xl object-cover border-2 border-white/10" />
                                     <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                         u.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'
                                     }`}>
                                         {u.status}
                                     </div>
                                 </div>
                                 <h3 className={`text-lg font-bold ${styles.heading} mb-1`}>{u.username}</h3>
                                 <p className="text-xs text-gray-500 font-mono mb-4">{u.email}</p>
                                 <span className="inline-block px-3 py-1 rounded bg-blue-500/10 text-blue-500 text-xs font-bold uppercase tracking-wide border border-blue-500/20 mb-6">
                                     {roles.find(r => r.id === u.roleId)?.name || u.roleId}
                                 </span>
                                 <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                                     <button onClick={() => setEditItem({...u, recordType: 'user'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300 transition-colors">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     <button onClick={() => { setDeleteConfirmId(u.id); setDeleteType('users'); }} className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-colors">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* CREATORS TAB (RENAMED FROM PARTNERS) */}
             {activeTab === 'creators' && (
                 <div>
                 {creators.length === 0 ? (
                     <div className="flex flex-col gap-6">
                         <AddButton onClick={() => setEditItem({ recordType: 'creator', name: '', platform: 'youtube', url: '' })} label={t('إضافة صانع محتوى', 'Add Creator')} />
                         <EmptyState label={t("لا يوجد صناع محتوى", "No Content Creators")} />
                     </div>
                 ) : (
                 <GridContainer>
                     <AddButton onClick={() => setEditItem({ recordType: 'creator', name: '', platform: 'youtube', url: '' })} label={t('إضافة صانع محتوى', 'Add Creator')} />
                     {creators.map(creator => (
                         <Card key={creator.id} className="items-center text-center">
                             <div className="relative mb-4">
                                 <img src={creator.image} className="w-24 h-24 rounded-full object-cover border-4 border-white/5" />
                                 <div className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white border-2 border-[#0a0a0a]">
                                     <Video size={14}/>
                                 </div>
                             </div>
                             <h4 className={`font-bold text-lg ${styles.heading} mb-1`}>{creator.name}</h4>
                             <span className="text-xs text-gray-500 uppercase tracking-widest mb-6">{creator.platform}</span>
                             <div className="w-full flex gap-2 mt-auto">
                                 <button onClick={() => setEditItem({...creator, recordType: 'creator'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300">
                                     {t('تعديل', 'Edit')}
                                 </button>
                                 <button onClick={() => { setDeleteConfirmId(creator.id); setDeleteType('creators'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg">
                                     <Trash2 size={16} />
                                 </button>
                             </div>
                         </Card>
                     ))}
                 </GridContainer>
                 )}
                 </div>
             )}

             {/* JOBS TAB */}
             {activeTab === 'jobs' && (
                 <div>
                     {jobs.length === 0 ? (
                         <div className="flex flex-col gap-6">
                             <AddButton onClick={() => setEditItem({ recordType: 'job', title: '', department: '', type: 'Public', salary: 1000, description: '' })} label={t('إضافة وظيفة', 'Add Job')} />
                             <EmptyState label={t("لا توجد وظائف", "No Jobs Found")} />
                         </div>
                     ) : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'job', title: '', department: '', type: 'Public', salary: 1000, description: '' })} label={t('إضافة وظيفة', 'Add Job')} />
                         {jobs.map(job => (
                             <Card key={job.id}>
                                 <div className="flex justify-between items-start mb-4">
                                     <div className={`p-3 rounded-xl bg-blue-500/10 text-blue-500`}>
                                         <Briefcase size={24} />
                                     </div>
                                     <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded bg-white/5`}>{job.type}</span>
                                 </div>
                                 <h4 className={`font-bold text-lg mb-1 ${styles.heading}`}>{job.title}</h4>
                                 <div className="text-xs text-gray-500 font-mono mb-4">{job.department}</div>
                                 <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                                     <button onClick={() => setEditItem({...job, recordType: 'job'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     <button onClick={() => { setDeleteConfirmId(job.id); setDeleteType('jobs'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* APPLICATIONS TAB */}
             {activeTab === 'applications' && (
                 <div className="space-y-6">
                     {applications.length === 0 ? (
                         <EmptyState label={t("لا توجد طلبات توظيف", "No Job Applications")} />
                     ) : (
                         <div className="grid gap-4">
                             {applications.map(app => (
                                 <div key={app.id} className={`${styles.card} p-6 rounded-2xl flex items-center justify-between`}>
                                     <div className="flex items-center gap-4">
                                         <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-lg">
                                             {app.username.charAt(0)}
                                         </div>
                                         <div>
                                             <h4 className={`font-bold ${styles.heading}`}>{app.username}</h4>
                                             <div className="text-xs text-gray-500 font-mono">Applied for: {app.jobTitle}</div>
                                         </div>
                                     </div>
                                     <div className="flex items-center gap-4">
                                         <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                             app.status === 'Accepted' ? 'border-green-500/30 text-green-500 bg-green-500/10' : 
                                             app.status === 'Rejected' ? 'border-red-500/30 text-red-500 bg-red-500/10' : 'border-yellow-500/30 text-yellow-500 bg-yellow-500/10'
                                         }`}>
                                             {app.status}
                                         </div>
                                         <button onClick={() => setSelectedApplication(app)} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                                             <Eye size={18} />
                                         </button>
                                     </div>
                                 </div>
                             ))}
                         </div>
                     )}
                 </div>
             )}

             {/* TUTORIALS TAB */}
             {activeTab === 'tutorials' && (
                 <div>
                     {tutorials.length === 0 ? (
                         <div className="flex flex-col gap-6">
                             <AddButton onClick={() => setEditItem({ recordType: 'tutorial', title: '', content: '', category: 'General', difficulty: 'Easy' })} label={t('إضافة شرح', 'Add Description')} />
                             <EmptyState label={t("لا توجد شروحات", "No Descriptions Found")} />
                         </div>
                     ) : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'tutorial', title: '', content: '', category: 'General', difficulty: 'Easy' })} label={t('إضافة شرح', 'Add Description')} />
                         {tutorials.map(tut => (
                             <Card key={tut.id}>
                                 <div className="flex justify-between items-start mb-4">
                                     <div className={`p-3 rounded-xl bg-purple-500/10 text-purple-500`}>
                                         <BookOpen size={24} />
                                     </div>
                                     <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded bg-white/5`}>{tut.difficulty}</span>
                                 </div>
                                 <h4 className={`font-bold text-lg mb-1 ${styles.heading}`}>{tut.title}</h4>
                                 <div className="text-xs text-gray-500 font-mono mb-4">{tut.category}</div>
                                 <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                                     <button onClick={() => setEditItem({...tut, recordType: 'tutorial'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     <button onClick={() => { setDeleteConfirmId(tut.id); setDeleteType('tutorials'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* QUIZ QUESTIONS TAB */}
             {activeTab === 'quiz' && (
                 <div>
                     <div className="flex justify-between items-center mb-6">
                         <h3 className={`text-xl font-bold ${styles.heading}`}>{t('بنك الأسئلة', 'Question Bank')}</h3>
                         <div className="flex items-center gap-4">
                             <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                                 <span className="text-xs font-bold text-gray-500 uppercase">{t('وقت الاختبار (دقيقة)', 'Time Limit (Min)')}</span>
                                 <input 
                                    type="number" 
                                    value={quizTimeLimit} 
                                    onChange={(e) => setQuizTimeLimit(parseInt(e.target.value) || 0)} 
                                    className={`w-16 bg-transparent text-center font-bold ${styles.heading} focus:outline-none border-b border-white/20 focus:border-blue-500`}
                                 />
                             </div>
                             <button onClick={saveQuizConfig} className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg"><Save size={18}/></button>
                         </div>
                     </div>

                     {quizQuestions.length === 0 ? (
                         <div className="flex flex-col gap-6">
                             <AddButton onClick={() => setEditItem({ recordType: 'quizQuestion', question: '', type: 'options', options: ['', '', '', ''], correctAnswer: '0' })} label={t('إضافة سؤال', 'Add Question')} />
                             <EmptyState label={t("لا توجد أسئلة", "No Questions Found")} />
                         </div>
                     ) : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'quizQuestion', question: '', type: 'options', options: ['', '', '', ''], correctAnswer: '0' })} label={t('إضافة سؤال', 'Add Question')} />
                         {quizQuestions.map((q, idx) => (
                             <Card key={q.id}>
                                 <div className="flex justify-between items-start mb-4">
                                     <div className={`p-3 rounded-xl bg-orange-500/10 text-orange-500`}>
                                         <HelpCircle size={24} />
                                     </div>
                                     <span className="text-xs font-mono text-gray-500">Q{idx+1}</span>
                                 </div>
                                 <h4 className={`font-bold text-sm mb-4 line-clamp-3 ${styles.heading}`}>{q.question}</h4>
                                 <div className="mt-auto flex gap-2 pt-4 border-t border-white/5">
                                     <button onClick={() => setEditItem({...q, recordType: 'quizQuestion'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     <button onClick={() => { setDeleteConfirmId(q.id); setDeleteType('quizQuestions'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* QUIZ RESULTS TAB */}
             {activeTab === 'quizResults' && (
                 <div className="space-y-6">
                     {quizResults.length === 0 ? (
                         <EmptyState label={t("لا توجد نتائج", "No Quiz Results")} />
                     ) : (
                         <div className="grid gap-4">
                             {quizResults.map(res => (
                                 <div key={res.id} className={`${styles.card} p-6 rounded-2xl flex items-center justify-between`}>
                                     <div className="flex items-center gap-4">
                                         <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${res.passed ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                             {res.score}
                                         </div>
                                         <div>
                                             <h4 className={`font-bold ${styles.heading}`}>{res.username}</h4>
                                             <div className="text-xs text-gray-500 font-mono">{new Date(res.date).toLocaleDateString()}</div>
                                         </div>
                                     </div>
                                     <div className="flex items-center gap-4">
                                         <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                             res.status === 'Passed' ? 'border-green-500/30 text-green-500 bg-green-500/10' : 
                                             res.status === 'Failed' ? 'border-red-500/30 text-red-500 bg-red-500/10' : 'border-yellow-500/30 text-yellow-500 bg-yellow-500/10'
                                         }`}>
                                             {res.status}
                                         </div>
                                         <button onClick={() => setSelectedQuizResult(res)} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                                             <Eye size={18} />
                                         </button>
                                     </div>
                                 </div>
                             ))}
                         </div>
                     )}
                 </div>
             )}

             {/* SETTINGS TAB */}
             {activeTab === 'settings' && (
                 <div className="max-w-4xl mx-auto space-y-8">
                     
                     {/* General Settings */}
                     <div className={`${styles.card} p-8 rounded-[2rem]`}>
                         <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-6">
                             <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                                 <Settings size={24} />
                             </div>
                             <div>
                                 <h3 className={`text-xl font-bold ${styles.heading}`}>{t('إعدادات عامة', 'General Settings')}</h3>
                                 <p className="text-xs text-gray-500">{t('المعلومات الأساسية للسيرفر والموقع', 'Basic server and site information')}</p>
                             </div>
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div>
                                 <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">{t('اسم السيرفر', 'Server Name')}</label>
                                 <div className="relative">
                                     <input 
                                        type="text" 
                                        value={siteSettings.serverName || ''}
                                        onChange={(e) => setSiteSettings({...siteSettings, serverName: e.target.value})}
                                        className={`w-full p-4 pl-12 rounded-xl border font-bold ${styles.input}`}
                                        placeholder="NewPixel Roleplay"
                                     />
                                     <Server size={18} className={`absolute ${lang === 'AR' ? 'right-4' : 'left-4'} top-4.5 text-gray-500`} />
                                 </div>
                             </div>
                             
                             <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                 {[
                                     { label: 'شعار الموقع (Website Logo)', field: 'logo' },
                                     { label: 'شعار لوحة التحكم (Dashboard Logo)', field: 'dashboardLogo' },
                                     { label: 'شعار الاختبارات (Quiz Logo)', field: 'quizLogo' },
                                     { label: 'أيقونة الموقع (Favicon)', field: 'favicon' },
                                 ].map((item: any) => (
                                     <div key={item.field}>
                                         <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">{t(item.label, item.label)}</label>
                                         <div className="flex items-center gap-4">
                                             <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center p-2">
                                                 <img src={siteSettings[item.field] || DEFAULT_LOGO} className="w-full h-full object-contain" />
                                             </div>
                                             <label className={`flex-1 p-4 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:bg-white/5 transition-colors ${styles.divider}`}>
                                                 <Upload size={16} className="text-gray-500" />
                                                 <span className="text-xs font-bold text-gray-500">Upload New</span>
                                                 <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, item.field)} />
                                             </label>
                                         </div>
                                     </div>
                                 ))}
                             </div>

                             <div className="col-span-1 md:col-span-2 border-t border-white/5 pt-6">
                                 <h4 className={`text-sm font-bold uppercase text-blue-500 mb-6 flex items-center gap-2`}><Link2 size={16} /> {t('الروابط الاجتماعية والبنية التحتية', 'Social & Infrastructure Links')}</h4>
                                 <div className="space-y-4">
                                     <div>
                                         <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">{t('رابط الديسكورد', 'Discord URL')}</label>
                                         <input 
                                            type="text" 
                                            value={siteSettings.discordUrl || ''}
                                            onChange={(e) => setSiteSettings({...siteSettings, discordUrl: e.target.value})}
                                            className={`w-full p-4 rounded-xl border font-bold ${styles.input}`}
                                            placeholder="https://discord.gg/..."
                                         />
                                     </div>
                                     <div>
                                         <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">{t('رابط الاتصال المباشر (FiveM)', 'FiveM Connection URL')}</label>
                                         <input 
                                            type="text" 
                                            value={siteSettings.cfxUrl || ''}
                                            onChange={(e) => setSiteSettings({...siteSettings, cfxUrl: e.target.value})}
                                            className={`w-full p-4 rounded-xl border font-bold ${styles.input}`}
                                            placeholder="fivem://connect/cfx.re/join/..."
                                         />
                                     </div>
                                     <div>
                                         <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">{t('رابط المتجر (Tebex)', 'Store URL (Tebex)')}</label>
                                         <input 
                                            type="text" 
                                            value={siteSettings.storeUrl || ''}
                                            onChange={(e) => setSiteSettings({...siteSettings, storeUrl: e.target.value})}
                                            className={`w-full p-4 rounded-xl border font-bold ${styles.input}`}
                                            placeholder="https://store.tebex.io/..."
                                         />
                                     </div>
                                 </div>
                             </div>
                         </div>
                     </div>

                     {/* Danger Zone */}
                     <div className={`${styles.card} p-8 rounded-[2rem] border-l-4 border-l-red-500`}>
                         <div className="flex items-center gap-4 mb-6">
                             <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
                                 <ShieldCheck size={24} />
                             </div>
                             <div>
                                 <h3 className={`text-xl font-bold text-red-500`}>{t('منطقة الخطر', 'Danger Zone')}</h3>
                                 <p className="text-xs text-gray-500">{t('الإجراءات هنا قد تؤثر على توفر الموقع', 'Actions here may affect site availability')}</p>
                             </div>
                         </div>
                         
                         <div className="flex items-center justify-between p-6 bg-red-500/5 rounded-2xl border border-red-500/10">
                             <div>
                                 <div className="font-bold text-red-400 mb-1">{t('وضع الصيانة', 'Maintenance Mode')}</div>
                                 <div className="text-xs text-red-400/60">{t('إيقاف الوصول العام للموقع مؤقتاً', 'Disable public access temporarily')}</div>
                             </div>
                             <button 
                                onClick={() => setSiteSettings({...siteSettings, maintenance: !siteSettings.maintenance})}
                                className={`w-14 h-8 rounded-full p-1 transition-colors ${siteSettings.maintenance ? 'bg-red-500' : 'bg-gray-700'}`}
                             >
                                 <div className={`w-6 h-6 rounded-full bg-white transition-transform ${siteSettings.maintenance ? 'translate-x-6' : 'translate-x-0'}`}></div>
                             </button>
                         </div>
                     </div>

                     <button onClick={() => {
                         // Save settings as they are, do not force maintenance off
                         api.settings.save(siteSettings);
                         addNotification(t('تم حفظ الإعدادات', 'Settings Saved'), 'success');
                         window.dispatchEvent(new Event('storage'));
                     }} className="w-full py-5 bg-blue-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-500 transition-colors shadow-xl flex items-center justify-center gap-2">
                         <Save size={20} /> {t('حفظ جميع الإعدادات', 'Save All Settings')}
                     </button>
                 </div>
             )}

             {/* TEXT EDITOR TAB */}
             {activeTab === 'texts' && (
                 <div className={`${styles.card} p-12 rounded-[2rem] text-center border-2 border-dashed ${isDark ? 'border-white/10' : 'border-slate-300'}`}>
                     <Edit size={64} className="mx-auto mb-6 text-blue-500 opacity-80" />
                     <h2 className={`text-3xl font-black mb-4 ${styles.heading}`}>{t('المحرر المرئي للموقع', 'Visual Site Editor')}</h2>
                     <p className={`max-w-md mx-auto mb-8 ${styles.text}`}>
                         {t('يمكنك تعديل نصوص الموقع، الألوان، الصور، والروابط مباشرة من واجهة الموقع الرئيسية باستخدام المحرر المرئي.', 'You can edit site texts, colors, images, and links directly from the main interface using the visual editor.')}
                     </p>
                     <button 
                        onClick={handleLaunchEditor}
                        className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 transition-transform flex items-center justify-center gap-3 mx-auto"
                     >
                         <Zap size={20} /> {t('تشغيل المحرر', 'Launch Editor')}
                     </button>
                 </div>
             )}

             {/* Other Tabs handled via previous code structure */}
             {activeTab === 'news' && (
                 <div>
                     {news.length === 0 ? (
                         <div className="flex flex-col gap-6">
                             <AddButton onClick={() => setEditItem({ recordType: 'news', title: '', content: '', image: '', tags: [] })} label={t('إضافة خبر', 'Add News')} />
                             <EmptyState label={t("لا توجد أخبار", "No News Found")} />
                         </div>
                     ) : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'news', title: '', content: '', image: '', tags: [] })} label={t('إضافة خبر', 'Add News')} />
                         {news.map(post => (
                             <Card key={post.id} className="overflow-hidden p-0">
                                 <div className="h-48 relative">
                                     <img src={post.image} className="w-full h-full object-cover" />
                                     <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg text-white text-[10px] font-bold">{post.date}</div>
                                 </div>
                                 <div className="p-6 flex-1 flex flex-col">
                                     <h4 className={`text-lg font-bold mb-2 line-clamp-1 ${styles.heading}`}>{post.title}</h4>
                                     <p className={`text-sm mb-4 line-clamp-2 text-gray-500`}>{post.excerpt}</p>
                                     <div className="mt-auto flex gap-2">
                                         <button onClick={() => setEditItem({...post, recordType: 'news'})} className="flex-1 py-2 bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg text-xs font-bold transition-colors">{t('تعديل', 'Edit')}</button>
                                         <button onClick={() => { setDeleteConfirmId(post.id); setDeleteType('news'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors"><Trash2 size={16} /></button>
                                     </div>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}

             {/* Rules Tab (Reused) */}
             {activeTab === 'rules' && (
                 <div>
                     {rules.length === 0 ? (
                         <div className="flex flex-col gap-6">
                             <AddButton onClick={() => setEditItem({ recordType: 'rule', title: '', description: '', category: 'general' })} label={t('إضافة قانون', 'Add Rule')} />
                             <EmptyState label={t("لا توجد قوانين", "No Rules Found")} />
                         </div>
                     ) : (
                     <GridContainer>
                         <AddButton onClick={() => setEditItem({ recordType: 'rule', title: '', description: '', category: 'general' })} label={t('إضافة قانون', 'Add Rule')} />
                         {rules.map(rule => (
                             <Card key={rule.id}>
                                 <div className="flex justify-between items-start mb-4">
                                     <div className={`p-3 rounded-xl ${rule.dangerous ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                         <Gavel size={24} />
                                     </div>
                                     {rule.dangerous && <AlertTriangle size={20} className="text-red-500" />}
                                 </div>
                                 <h4 className={`font-bold text-lg mb-2 ${rule.dangerous ? 'text-red-500' : styles.heading}`}>{rule.title}</h4>
                                 <p className="text-sm text-gray-500 line-clamp-3 mb-4">{rule.description}</p>
                                 <div className="mt-auto flex gap-2">
                                     <button onClick={() => setEditItem({...rule, recordType: 'rule'})} className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-gray-300">
                                         {t('تعديل', 'Edit')}
                                     </button>
                                     <button onClick={() => { setDeleteConfirmId(rule.id); setDeleteType('rules'); }} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                             </Card>
                         ))}
                     </GridContainer>
                     )}
                 </div>
             )}
          </div>
      </main>

      {/* EDIT MODAL - DYNAMIC FORM */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title={t('تعديل / إضافة', 'Edit / Add')} size="lg" theme={theme === 'DARK' ? 'dark' : 'light'} variant="default">
          {editItem && (
            <div className="space-y-6" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
               
               {/* ADVANCED ROLE FORM */}
               {editItem.recordType === 'role' && (
                   <div className="space-y-8">
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('اسم الرتبة', 'Role Name')}</label>
                               <input value={editItem.name || ''} onChange={e => setEditItem({...editItem, name: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('لون الرتبة', 'Role Color')}</label>
                               <input type="color" value={editItem.color || '#000000'} onChange={e => setEditItem({...editItem, color: e.target.value})} className={`w-full h-[50px] p-1 rounded-xl border ${styles.input} cursor-pointer`} />
                           </div>
                       </div>
                       
                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الأولوية (1 هو الأعلى)', 'Priority')}</label>
                           <input type="number" value={editItem.priority || 10} onChange={e => setEditItem({...editItem, priority: parseInt(e.target.value)})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>

                       <div className="border-t border-white/10 pt-6">
                           <h4 className={`font-bold mb-6 ${styles.heading}`}>{t('الصلاحيات المتقدمة', 'Advanced Permissions')}</h4>
                           
                           {/* Global Access */}
                           <div className="mb-6 p-4 rounded-xl border border-white/10 bg-white/5 flex items-center justify-between">
                               <div>
                                   <div className={`font-bold ${styles.heading}`}>{t('دخول لوحة التحكم', 'Dashboard Access')}</div>
                                   <div className="text-xs text-gray-500">{t('السماح بالوصول إلى لوحة الإدارة', 'Allow login to admin panel')}</div>
                               </div>
                               <label className="relative inline-flex items-center cursor-pointer">
                                   <input 
                                        type="checkbox" 
                                        checked={editItem.permissions?.dashboard || false} 
                                        onChange={e => setEditItem({...editItem, permissions: {...editItem.permissions, dashboard: e.target.checked}})} 
                                        className="sr-only peer"
                                   />
                                   <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                               </label>
                           </div>

                           {/* Permissions Grid */}
                           <div className="space-y-2">
                               {PERMISSION_MODULES.map(module => {
                                   const Icon = module.icon;
                                   const currentPerm = editItem.permissions?.[module.key] || defaultPerm;
                                   
                                   const togglePerm = (type: 'view' | 'create' | 'edit' | 'delete') => {
                                       setEditItem(prev => ({
                                           ...prev,
                                           permissions: {
                                               ...prev.permissions,
                                               [module.key]: {
                                                   ...currentPerm,
                                                   [type]: !currentPerm[type]
                                               }
                                           }
                                       }));
                                   };

                                   return (
                                       <div key={module.key} className={`group p-4 rounded-xl border transition-all ${isDark ? 'bg-white/[0.02] border-white/5 hover:border-white/10' : 'bg-white border-slate-200 hover:border-blue-200'}`}>
                                           <div className="flex flex-col md:flex-row items-center gap-4">
                                               <div className="flex items-center gap-3 w-full md:w-1/3">
                                                   <div className={`p-2 rounded-lg ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                                                       <Icon size={18} className={isDark ? 'text-gray-300' : 'text-slate-600'} />
                                                   </div>
                                                   <span className={`font-bold text-sm ${styles.heading}`}>{t(module.label, module.label)}</span>
                                               </div>
                                               
                                               <div className="flex flex-1 justify-between gap-2 w-full md:w-auto">
                                                   {[
                                                       { id: 'view', label: 'View', icon: Eye },
                                                       { id: 'create', label: 'Add', icon: PlusCircle },
                                                       { id: 'edit', label: 'Edit', icon: Edit2 },
                                                       { id: 'delete', label: 'Delete', icon: MinusCircle },
                                                   ].map(action => {
                                                       const isActive = currentPerm[action.id];
                                                       return (
                                                           <button
                                                                key={action.id}
                                                                onClick={() => togglePerm(action.id as any)}
                                                                className={`flex-1 flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                                                                    isActive 
                                                                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                                                                    : (isDark ? 'bg-black/20 border-white/5 text-gray-500 hover:bg-white/5' : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-white')
                                                                }`}
                                                           >
                                                               <action.icon size={14} className="mb-1" />
                                                               <span className="text-[9px] font-bold uppercase tracking-wider">{action.label}</span>
                                                           </button>
                                                       )
                                                   })}
                                               </div>
                                           </div>
                                       </div>
                                   )
                               })}
                           </div>
                       </div>
                   </div>
               )}

               {/* JOB FORM */}
               {editItem.recordType === 'job' && (
                   <div className="space-y-4">
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('اسم الوظيفة', 'Job Title')}</label>
                               <input value={editItem.title || ''} onChange={e => setEditItem({...editItem, title: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('القسم', 'Department')}</label>
                               <input value={editItem.department || ''} onChange={e => setEditItem({...editItem, department: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الراتب', 'Salary')}</label>
                               <input type="number" value={editItem.salary || 0} onChange={e => setEditItem({...editItem, salary: parseInt(e.target.value) || 0})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('النوع', 'Type')}</label>
                               <select value={editItem.type || 'Public'} onChange={e => setEditItem({...editItem, type: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                                   <option value="Public">Public</option>
                                   <option value="Whitelisted">Whitelisted</option>
                                   <option value="Illegal">Illegal</option>
                               </select>
                           </div>
                       </div>

                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الحالة', 'Status')}</label>
                           <select value={editItem.status || 'Hiring'} onChange={e => setEditItem({...editItem, status: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                               <option value="Hiring">Hiring (متاح)</option>
                               <option value="Closed">Closed (مغلق)</option>
                               <option value="Limited">Limited (محدود)</option>
                           </select>
                       </div>

                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الوصف', 'Description')}</label>
                           <textarea rows={4} value={editItem.description || ''} onChange={e => setEditItem({...editItem, description: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>
                   </div>
               )}

               {/* TUTORIAL FORM (Descriptions) */}
               {editItem.recordType === 'tutorial' && (
                   <div className="space-y-4">
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('العنوان', 'Title')}</label>
                               <input value={editItem.title || ''} onChange={e => setEditItem({...editItem, title: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('التصنيف', 'Category')}</label>
                               <input value={editItem.category || ''} onChange={e => setEditItem({...editItem, category: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                           </div>
                       </div>

                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('المحتوى', 'Content')}</label>
                           <textarea rows={6} value={editItem.content || ''} onChange={e => setEditItem({...editItem, content: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الصعوبة', 'Difficulty')}</label>
                               <select value={editItem.difficulty || 'Easy'} onChange={e => setEditItem({...editItem, difficulty: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                                   <option value="Easy">Easy</option>
                                   <option value="Medium">Medium</option>
                                   <option value="Hard">Hard</option>
                               </select>
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('رابط فيديو', 'Video URL (Optional)')}</label>
                               <input value={editItem.videoUrl || ''} onChange={e => setEditItem({...editItem, videoUrl: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="YouTube link..." />
                           </div>
                       </div>
                   </div>
               )}

               {/* QUIZ QUESTION FORM */}
               {editItem.recordType === 'quizQuestion' && (
                   <div className="space-y-4">
                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('السؤال', 'Question')}</label>
                           <textarea rows={2} value={editItem.question || ''} onChange={e => setEditItem({...editItem, question: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>

                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('نوع السؤال', 'Question Type')}</label>
                           <select value={editItem.type || 'options'} onChange={e => setEditItem({...editItem, type: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                               <option value="options">Multiple Choice (خيارات)</option>
                               <option value="text">Text Input (كتابي)</option>
                           </select>
                       </div>

                       {editItem.type === 'options' ? (
                           <div className="space-y-2">
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الخيارات (اختر الإجابة الصحيحة)', 'Options (Select Correct Answer)')}</label>
                               {(editItem.options || ['', '', '', '']).map((opt: string, idx: number) => (
                                   <div key={idx} className="flex items-center gap-2">
                                       <input 
                                            type="radio" 
                                            name="correctAnswer" 
                                            checked={editItem.correctAnswer === String(idx)} 
                                            onChange={() => setEditItem({...editItem, correctAnswer: String(idx)})}
                                            className="w-4 h-4 accent-blue-500"
                                       />
                                       <input 
                                            value={opt} 
                                            onChange={e => {
                                                const newOptions = [...(editItem.options || ['', '', '', ''])];
                                                newOptions[idx] = e.target.value;
                                                setEditItem({...editItem, options: newOptions});
                                            }}
                                            className={`flex-1 p-2 rounded-lg border ${styles.input}`} 
                                            placeholder={`Option ${idx + 1}`}
                                       />
                                   </div>
                               ))}
                           </div>
                       ) : (
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الإجابة الصحيحة (نص)', 'Correct Answer (Text)')}</label>
                               <input value={editItem.correctAnswer || ''} onChange={e => setEditItem({...editItem, correctAnswer: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="Exact answer..." />
                           </div>
                       )}
                   </div>
               )}

               {/* CREATOR FORM */}
               {editItem.recordType === 'creator' && (
                   <div className="flex flex-col md:flex-row gap-6">
                       <div className="w-full md:w-1/3 flex flex-col gap-4 order-last md:order-first">
                           <div className="aspect-square rounded-2xl bg-black/20 border border-white/5 overflow-hidden relative group shadow-inner">
                               {editItem.image ? (
                                   <img src={editItem.image} className="w-full h-full object-cover" />
                               ) : (
                                   <div className="w-full h-full flex items-center justify-center text-gray-600">
                                       <UserIcon size={48} />
                                   </div>
                               )}
                               <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-center text-[10px] text-white backdrop-blur-sm">IMAGE PREVIEW</div>
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('رابط الصورة', 'Image URL')}</label>
                               <input value={editItem.image || ''} onChange={e => setEditItem({...editItem, image: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="https://..." />
                           </div>
                       </div>

                       <div className="flex-1 flex flex-col gap-4">
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('اسم صانع المحتوى', 'Creator Name')}</label>
                               <input value={editItem.name || ''} onChange={e => setEditItem({...editItem, name: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="Creator Name" />
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('المنصة', 'Platform')}</label>
                               <select value={editItem.platform || 'youtube'} onChange={e => setEditItem({...editItem, platform: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                                   <option value="youtube">YouTube</option>
                                   <option value="kick">Kick</option>
                                   <option value="tiktok">TikTok</option>
                               </select>
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('رابط القناة', 'Channel Link')}</label>
                               <input value={editItem.url || ''} onChange={e => setEditItem({...editItem, url: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="https://youtube.com/..." />
                           </div>
                       </div>
                   </div>
               )}

               {/* USER FORM */}
               {editItem.recordType === 'user' && (
                   <div className="flex flex-col md:flex-row gap-6">
                       {/* Profile Preview (Left in LTR, Right in RTL) */}
                       <div className="w-full md:w-1/3 flex flex-col gap-4 order-last md:order-first">
                           <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200'} text-center shadow-lg`}>
                               <div className="w-24 h-24 mx-auto rounded-xl overflow-hidden mb-3 border-2 border-white/10">
                                   <img src={editItem.avatar || "https://via.placeholder.com/150"} className="w-full h-full object-cover" />
                               </div>
                               <h3 className={`font-black text-lg ${styles.heading}`}>{editItem.username || 'Username'}</h3>
                               <div className="inline-block px-3 py-1 rounded bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-wide mt-1">
                                   {roles.find(r => r.id === editItem.roleId)?.name || editItem.roleId}
                               </div>
                               <div className="mt-4 pt-4 border-t border-white/5">
                                   <Link to="/profile" className="block w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-colors">
                                       {t('عرض الملف الشخصي', 'View Full Profile')}
                                   </Link>
                               </div>
                           </div>
                           <div>
                               <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('رابط الصورة الرمزية', 'Avatar URL')}</label>
                               <input value={editItem.avatar || ''} onChange={e => setEditItem({...editItem, avatar: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="https://..." />
                           </div>
                       </div>

                       <div className="flex-1 space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <div>
                                   <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('اسم المستخدم', 'Username')}</label>
                                   <input value={editItem.username || ''} onChange={e => setEditItem({...editItem, username: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="Username" />
                               </div>
                               <div>
                                   <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('البريد الإلكتروني', 'Email')}</label>
                                   <input value={editItem.email || ''} onChange={e => setEditItem({...editItem, email: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} placeholder="user@example.com" />
                               </div>
                           </div>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <div>
                                   <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الرتبة', 'Role')}</label>
                                   <select value={editItem.roleId || 'user'} onChange={e => setEditItem({...editItem, roleId: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                                       {roles.map(role => (
                                           <option key={role.id} value={role.id}>{role.name}</option>
                                       ))}
                                   </select>
                               </div>
                               <div>
                                   <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('الحالة', 'Status')}</label>
                                   <select value={editItem.status || 'active'} onChange={e => setEditItem({...editItem, status: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                                       <option value="active">Active</option>
                                       <option value="pending">Pending</option>
                                       <option value="suspended">Suspended</option>
                                       <option value="banned">Banned</option>
                                   </select>
                               </div>
                           </div>
                       </div>
                   </div>
               )}

               {/* RULE FORM (Visible Inputs) */}
               {editItem.recordType === 'rule' && (
                   <div className="space-y-4">
                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('عنوان القانون', 'Rule Title')}</label>
                           <input value={editItem.title || ''} onChange={e => setEditItem({...editItem, title: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>
                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('وصف القانون', 'Description')}</label>
                           <textarea rows={3} value={editItem.description || ''} onChange={e => setEditItem({...editItem, description: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                       </div>
                       <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('التصنيف', 'Category')}</label>
                           <select value={editItem.category || 'general'} onChange={e => setEditItem({...editItem, category: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`}>
                               <option value="general">General</option>
                               <option value="roleplay">Roleplay</option>
                               <option value="illegal">Illegal/Criminal</option>
                           </select>
                       </div>
                   </div>
               )}

               {/* NEWS FORM (Visible Inputs) */}
               {editItem.recordType === 'news' && (
                   <div className="space-y-4">
                        <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('العنوان', 'Title')}</label>
                           <input value={editItem.title || ''} onChange={e => setEditItem({...editItem, title: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                        </div>
                        <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('المحتوى', 'Content')}</label>
                           <textarea rows={5} value={editItem.content || ''} onChange={e => setEditItem({...editItem, content: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                        </div>
                        <div>
                           <label className="text-xs font-bold uppercase text-gray-500 block mb-2">{t('رابط الصورة', 'Image URL')}</label>
                           <input value={editItem.image || ''} onChange={e => setEditItem({...editItem, image: e.target.value})} className={`w-full p-3 rounded-xl border ${styles.input}`} />
                        </div>
                   </div>
               )}

               <div className="pt-4 border-t border-white/10">
                   <button onClick={() => handleSaveEdit(editItem)} className="w-full py-4 bg-blue-600 text-white font-bold uppercase tracking-widest rounded-xl hover:bg-blue-500 shadow-lg hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2">
                       <Save size={18} /> {t('حفظ التغييرات', 'Save Changes')}
                   </button>
               </div>
            </div>
          )}
      </Modal>
    </div>
  );
};

export default Admin;