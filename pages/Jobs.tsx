import React, { useState, useEffect } from 'react';
import { Briefcase, Search, ChevronRight, Upload, Zap, Lock, Activity, User as UserIcon, Hash, FileText, Clock, Send, Target, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Modal } from '../components/Modal';
import { Job, JobApplication } from '../types';
import { EditableText, useContent } from '../context/ContentContext';
import { useNotification } from '../context/NotificationContext';
import { useThemeLang, useNavigate } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

const Icons: any = { Briefcase, UserIcon, Activity };

const CircularStat = ({ value, max = 5, label, color }: { value: number, max?: number, label: string, color: string }) => {
    const percentage = (value / max) * 100;
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-16 h-16 mb-2">
                <svg className="transform -rotate-90 w-16 h-16">
                    <circle cx="32" cy="32" r={radius} stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
                    <circle cx="32" cy="32" r={radius} stroke={color} strokeWidth="4" fill="none" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-bold text-white text-sm">{value}</div>
            </div>
            <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">{label}</span>
        </div>
    );
};

const ApplicationForm = ({ job, onBack, onSubmit }: { job: Job, onBack: () => void, onSubmit: () => void }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [formData, setFormData] = useState({ name: '', age: '', discordId: '', reason: '' });
    
    const { addNotification } = useNotification();
    const { t, lang, theme } = useThemeLang();
    const isDark = theme === 'DARK';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        
        // Simulate upload progress
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 90) {
                    clearInterval(interval);
                    return 90;
                }
                return prev + 10;
            });
        }, 50);

        try {
            const currentUserStr = localStorage.getItem('newpixel_current_user');
            const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;

            const newApp: JobApplication = {
                id: `APP-${Date.now()}`,
                jobId: job.id,
                jobTitle: job.title,
                department: job.department,
                userId: currentUser ? currentUser.id : 'guest',
                username: formData.name, // Usually use current user, but allows form override for RP name
                discordId: formData.discordId,
                age: parseInt(formData.age),
                reason: formData.reason,
                status: 'Pending',
                date: new Date().toISOString().split('T')[0]
            };

            await api.applications.submit(newApp);
            
            clearInterval(interval);
            setProgress(100);
            setTimeout(() => {
                addNotification(`Application submitted for ${job.title}`, 'success');
                onSubmit();
            }, 500);

        } catch (error) {
            console.error("Failed to submit application", error);
            setIsLoading(false);
            addNotification('Failed to submit application', 'error');
        }
    };

    return (
        <div className={`flex flex-col h-full relative ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
            <div className={`flex items-center justify-between gap-4 mb-6 pb-4 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                <div>
                    <h3 className={`text-xl font-black font-eng uppercase tracking-wide ${isDark ? 'text-white' : 'text-slate-900'}`}>{t("بروتوكول آمن", "Secure Protocol")}</h3>
                    <div className="flex items-center gap-2 mt-1">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                        <span className="text-[10px] text-emerald-500 font-mono">ENCRYPTED CONNECTION ESTABLISHED</span>
                    </div>
                </div>
                <button onClick={onBack} className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-blue-500 transition-colors">
                    <ChevronRight size={16} className={lang === 'AR' ? '' : 'rotate-180'} /> {t("عودة", "Back")}
                </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5 group">
                        <label className="text-[9px] font-bold uppercase tracking-widest text-gray-500">{t("الاسم الكامل (شخصية)", "Full Name (In-Character)")}</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm font-mono ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                    <div className="space-y-1.5 group">
                        <label className="text-[9px] font-bold uppercase tracking-widest text-gray-500">{t("العمر (الحقيقي)", "Age (OOC)")}</label>
                        <input required type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm font-mono ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                </div>
                <div className="space-y-1.5 group">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-gray-500">Discord ID</label>
                    <input required type="text" value={formData.discordId} onChange={e => setFormData({...formData, discordId: e.target.value})} className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm font-mono ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300'}`} />
                </div>
                <div className="space-y-1.5 group">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-gray-500">{t("لماذا تريد هذه الوظيفة؟", "Why do you want this job?")}</label>
                    <textarea required rows={4} value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm font-mono resize-none ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300'}`} />
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={isLoading} className={`relative w-full h-12 font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-3 disabled:opacity-80 disabled:cursor-not-allowed overflow-hidden ${isDark ? 'bg-white text-black' : 'bg-slate-900 text-white'}`}>
                        {isLoading ? (
                            <span className="text-xs font-mono flex items-center gap-2">UPLOADING... {progress}%</span>
                        ) : (
                            <><Send size={16} /> {t("إرسال التقديم", "TRANSMIT APPLICATION")}</>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

const ApplicationSuccess = ({ onClose, color }: { onClose: () => void, color: string }) => {
    const { t, theme } = useThemeLang();
    const isDark = theme === 'DARK';
    return (
    <div className={`flex flex-col items-center justify-center text-center py-10 h-full rounded-xl relative overflow-hidden ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`}>
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="relative mb-6">
             <div className="absolute inset-0 bg-emerald-500 blur-[50px] opacity-20"></div>
             <div className={`w-24 h-24 rounded-full border-2 border-emerald-500 flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(16,185,129,0.3)] ${isDark ? 'bg-[#0a0a0a]' : 'bg-white'}`}>
                 <CheckCircle2 size={40} className="text-emerald-500" />
             </div>
        </div>
        <h3 className={`text-3xl font-black mb-1 font-eng uppercase tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{t("اكتمل الإرسال", "Transmission Complete")}</h3>
        <button onClick={onClose} className={`mt-6 px-8 py-2.5 font-bold rounded-lg transition-all uppercase tracking-wide text-xs flex items-center gap-2 ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
            <ChevronRight size={14} /> {t("إنهاء الجلسة", "Terminate Session")}
        </button>
    </div>
    )
};

const Jobs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicationStep, setApplicationStep] = useState<'details' | 'form' | 'success'>('details');
  const [searchQuery, setSearchQuery] = useState('');
  const [jobsData, setJobsData] = useState<Job[]>([]);
  const [hasActiveApplication, setHasActiveApplication] = useState(false);
  
  const { theme, t, lang } = useThemeLang();
  const isDark = theme === 'DARK';
  const navigate = useNavigate();

  useEffect(() => {
      const fetchData = async () => {
          try {
            const jobs = await api.jobs.getAll();
            setJobsData(Array.isArray(jobs) ? jobs : []);

            const currentUserStr = localStorage.getItem('newpixel_current_user');
            if (currentUserStr) {
                const user = JSON.parse(currentUserStr);
                const apps = await api.applications.getAll();
                // Check if user has any application that is NOT Rejected (i.e., Pending or Accepted)
                // If Accepted, they usually shouldn't apply again unless they leave job. 
                // For simplicity: Pending apps block new ones.
                const userApp = apps.find((a: JobApplication) => a.username === user.username && a.status === 'Pending');
                if (userApp) setHasActiveApplication(true);
            }
          } catch(e) {
            setJobsData([]);
          }
      };
      fetchData();
  }, []);

  const tabs = [
    { id: 'All', label: t('الكل', 'All') },
    { id: 'Whitelisted', label: t('حكومي', 'Whitelisted') },
    { id: 'Public', label: t('عام', 'Public') },
    { id: 'Illegal', label: t('إجرامي', 'Illegal') }
  ];

  const handleCloseModal = () => {
      setSelectedJob(null);
      setTimeout(() => setApplicationStep('details'), 300);
      // Refresh to check if application status changed (locally optimistic update handled by submit)
      setHasActiveApplication(true); 
  };

  const handleFinishSession = () => {
      handleCloseModal();
      navigate('/'); // Return to Home as requested
  };

  const safeJobsData = Array.isArray(jobsData) ? jobsData : [];

  const filteredJobs = safeJobsData.filter(job => {
    const matchesTab = activeTab === 'All' || job.type === activeTab;
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          job.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#050505]' : 'bg-slate-50'} font-sans pb-20 pt-32`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      <Modal 
        isOpen={!!selectedJob} 
        onClose={handleCloseModal}
        title={selectedJob?.department || "RESTRICTED FILE"}
        size="2xl"
        variant="terminal"
        accentColor={selectedJob?.hex}
        theme="dark"
      >
        {selectedJob && (
            <div className="flex flex-col h-full min-h-[550px]">
                {applicationStep === 'details' && (
                    <div className="flex flex-col md:flex-row h-full rounded-xl overflow-hidden bg-[#050505]">
                        <div className="w-full md:w-5/12 bg-[#080808] border-b md:border-b-0 md:border-r border-white/5 relative p-6 flex flex-col items-center text-center">
                            <div className="relative mb-6 mt-2 group">
                                <div className="absolute inset-0 bg-current blur-[60px] opacity-10 transition-opacity duration-1000 group-hover:opacity-20" style={{ color: selectedJob.hex }}></div>
                                <div className="w-32 h-32 rounded-2xl bg-[#0c0c0c] border border-white/10 flex items-center justify-center relative z-20 shadow-2xl group-hover:scale-105 transition-transform duration-500">
                                     {(() => {
                                         const IconComp = Icons[selectedJob.iconName] || Briefcase;
                                         return <IconComp size={50} style={{ color: selectedJob.hex }} />;
                                     })()}
                                </div>
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase font-eng tracking-tight leading-none mb-1">{selectedJob.title}</h2>
                            <div className="flex justify-center gap-4 w-full mb-8 mt-6">
                                <CircularStat value={selectedJob.salary || 1000} max={5000} label="SALARY" color={selectedJob.hex || '#fff'} />
                                <CircularStat value={selectedJob.difficulty || 1} label="DIFFICULTY" color={selectedJob.hex || '#fff'} />
                            </div>
                        </div>
                        <div className="flex-1 p-6 md:p-8 flex flex-col relative">
                             <div className="relative z-10 mb-6">
                                 <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
                                     <FileText size={14} className="text-white" /> {t("معلومات الوظيفة", "JOB DETAILS")}
                                 </h3>
                                 <p className="text-gray-300 leading-relaxed text-sm">
                                     {selectedJob.description}
                                 </p>
                             </div>
                             <div className="relative z-10 mt-auto">
                                 {selectedJob.status !== 'Closed' ? (
                                    hasActiveApplication ? (
                                        <button disabled className="w-full h-12 bg-orange-500/10 text-orange-500 border border-orange-500/20 font-bold uppercase tracking-widest rounded-lg cursor-not-allowed flex items-center justify-center gap-2">
                                            <ShieldAlert size={16} /> {t("لديك طلب معلق", "APPLICATION PENDING")}
                                        </button>
                                    ) : (
                                        <button onClick={() => setApplicationStep('form')} className="w-full h-12 bg-white text-black font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center gap-3">
                                            {t("بدء التقديم", "START APPLICATION")}
                                        </button>
                                    )
                                 ) : (
                                    <button disabled className="w-full h-12 bg-white/5 text-gray-500 font-bold uppercase tracking-widest rounded-lg cursor-not-allowed border border-white/10 flex items-center justify-center gap-2">
                                        <Lock size={14} /> RECRUITMENT LOCKED
                                    </button>
                                 )}
                             </div>
                        </div>
                    </div>
                )}
                {applicationStep === 'form' && <ApplicationForm job={selectedJob} onBack={() => setApplicationStep('details')} onSubmit={() => setApplicationStep('success')} />}
                {applicationStep === 'success' && <ApplicationSuccess onClose={handleFinishSession} color={selectedJob.hex} />}
            </div>
        )}
      </Modal>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className={`flex flex-col md:flex-row items-end justify-between gap-8 mb-12 pb-8 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
            <div className="flex flex-col gap-2">
                <span className="text-emerald-500 font-bold tracking-widest text-xs uppercase font-eng flex items-center gap-2">
                    <Briefcase size={16} /> <EditableText path="jobs.subtitle" />
                </span>
                <EditableText path="jobs.title" as="h1" className={`text-4xl md:text-6xl font-black font-eng tracking-tight uppercase leading-none ${isDark ? 'text-white' : 'text-slate-900'}`} />
            </div>
            <div className="relative group w-full md:w-auto">
                <div className={`relative flex items-center border rounded-lg overflow-hidden group-focus-within:border-emerald-500/50 transition-colors ${isDark ? 'bg-[#0c0c10] border-white/10' : 'bg-white border-slate-300'}`}>
                    <input 
                        type="text" 
                        placeholder={t("ابحث في الوظائف...", "SEARCH JOBS DATABASE...")} 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full md:w-80 bg-transparent py-3 pl-4 pr-12 text-sm focus:outline-none font-mono uppercase ${isDark ? 'text-white placeholder:text-gray-500' : 'text-slate-900 placeholder:text-slate-400'} ${lang === 'AR' ? 'text-right' : 'text-left'}`}
                    />
                    <div className={`h-full px-4 flex items-center justify-center border-l text-gray-500 ${isDark ? 'border-white/5 bg-white/5' : 'border-slate-200 bg-slate-100'}`}>
                        <Search size={16} />
                    </div>
                </div>
            </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-10 justify-center md:justify-start">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 border ${
                        activeTab === tab.id 
                        ? (isDark ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'bg-slate-900 text-white border-slate-900 shadow-lg') 
                        : (isDark ? 'bg-[#121217] text-gray-500 border-white/5 hover:text-white hover:border-white/20' : 'bg-white text-gray-500 border-slate-200 hover:text-slate-900 hover:border-slate-300')
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job, idx) => {
                const JobIcon = Icons[job.iconName] || Briefcase;
                return (
                    <button 
                        key={job.id}
                        onClick={() => setSelectedJob(job)}
                        className={`group relative h-[400px] w-full rounded-2xl overflow-hidden border transition-all duration-300 text-right flex flex-col ${isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-white/20' : 'bg-white border-slate-200 hover:border-blue-400 shadow-lg'}`}
                    >
                        <div className="relative h-1/2 overflow-hidden w-full">
                            <img src={job.image} alt={job.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:grayscale-0 grayscale-[0.5]" />
                            <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#0a0a0a]' : 'from-white'} to-transparent`}></div>
                            <div className={`absolute bottom-4 left-4 w-12 h-12 rounded-xl backdrop-blur-md border flex items-center justify-center shadow-lg group-hover:-translate-y-2 transition-transform duration-500 ${isDark ? 'bg-black/50 border-white/10' : 'bg-white/80 border-slate-200'}`}>
                                <JobIcon size={24} style={{ color: job.hex }} />
                            </div>
                        </div>
                        <div className="flex-1 p-6 relative">
                            <div className="mb-2">
                                <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{job.department}</span>
                                <h3 className={`text-2xl font-black mt-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-l group-hover:from-blue-500 group-hover:to-purple-500 transition-all ${isDark ? 'text-white' : 'text-slate-900'}`}>{job.title}</h3>
                            </div>
                            <p className={`text-sm leading-relaxed line-clamp-2 pl-4 border-l transition-colors ${isDark ? 'text-gray-400 border-white/10' : 'text-slate-600 border-slate-200'}`}>{job.description}</p>
                            <div className="mt-auto pt-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                     <Activity size={14} className={job.status === 'Hiring' ? 'text-emerald-500' : 'text-red-500'} />
                                     <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{job.status}</span>
                                </div>
                                <div className={`text-[10px] font-mono transition-colors flex items-center gap-1 ${isDark ? 'text-gray-600 group-hover:text-white' : 'text-slate-400 group-hover:text-slate-900'}`}>
                                    {t("تفاصيل", "DETAILS")} <ChevronRight size={12} className={lang === 'AR' ? 'rotate-180' : ''} />
                                </div>
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>

        {filteredJobs.length === 0 && (
            <div className={`py-24 text-center rounded-2xl border border-dashed ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-300 bg-slate-50'}`}>
                <ShieldAlert size={48} className="mx-auto text-gray-500 mb-4" />
                <h3 className={`text-xl font-bold mb-2 font-eng ${isDark ? 'text-white' : 'text-slate-900'}`}>{t("لا توجد وظائف", "NO JOBS FOUND")}</h3>
                <p className="text-gray-500 text-xs uppercase tracking-widest">{t("جرب تغيير الفلتر", "Try adjusting your filters")}</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;