import React, { useEffect, useState } from 'react';
import { User, LayoutDashboard, Clock, Ticket as TicketIcon, Plus, CheckCircle2, Hash, Smartphone, Briefcase, GraduationCap, MessageSquare, History, Calendar, FileText, Send, XCircle, Search, ShieldCheck, Eye, FileQuestion, UserCircle2 } from 'lucide-react';
import { Ticket, ChatMessage, JobApplication, QuizResult } from '../types';
import { Modal } from '../components/Modal';
import { useThemeLang, Link } from '../context/ThemeLanguageContext';
import { api } from '../services/api';
import { EditableText } from '../context/ContentContext';

const Profile: React.FC = () => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'apps' | 'quiz' | 'comments'>('overview');
    
    // Data States
    const [myTickets, setMyTickets] = useState<Ticket[]>([]);
    const [myApps, setMyApps] = useState<JobApplication[]>([]);
    const [myQuizResults, setMyQuizResults] = useState<QuizResult[]>([]);
    
    // Selection States
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);
    
    // Ticket Actions
    const [replyText, setReplyText] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newTicketData, setNewTicketData] = useState({ subject: '', description: '', type: 'General' });

    const { theme, t, lang } = useThemeLang();
    const isDark = theme === 'DARK';

    useEffect(() => {
        const init = async () => {
            const storedUser = localStorage.getItem('newpixel_current_user');
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                
                try {
                    // Load User Tickets from API
                    const allTickets = await api.support.getTickets();
                    if (Array.isArray(allTickets)) {
                        setMyTickets(allTickets.filter((t: Ticket) => t.user.name === parsedUser.username));
                    }

                    // Load Job Applications from API
                    const allApps = await api.applications.getAll();
                    if (Array.isArray(allApps)) {
                        setMyApps(allApps.filter((app: JobApplication) => app.username === parsedUser.username));
                    }

                    // Load Quiz Results from API
                    const allResults = await api.quiz.getResults();
                    if (Array.isArray(allResults)) {
                        setMyQuizResults(allResults.filter((r: QuizResult) => r.username === parsedUser.username));
                    }
                } catch (error) {
                    console.error("Error loading profile data", error);
                }
            }
            setLoading(false);
        };
        init();
    }, []);

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        const newTicket: Ticket = {
            id: `TKT-${Math.floor(Math.random() * 10000)}`,
            type: newTicketData.type as any,
            subject: newTicketData.subject,
            description: newTicketData.description,
            status: 'Open',
            priority: 'Medium',
            user: {
                name: user.username,
                discordId: user.id || 'Unknown',
                avatar: user.avatar
            },
            date: new Date().toISOString().split('T')[0],
            chatHistory: []
        };

        try {
            await api.support.createTicket(newTicket);
            // Update local state optimistically
            const updatedTickets = [newTicket, ...myTickets];
            setMyTickets(updatedTickets);
            
            setIsCreateModalOpen(false);
            setNewTicketData({ subject: '', description: '', type: 'General' });
        } catch (e) {
            alert('Failed to create ticket');
        }
    };

    const handleSendReply = async () => {
        if (!selectedTicket || !replyText.trim()) return;
        
        const newMessage: ChatMessage = {
            sender: 'user',
            text: replyText,
            timestamp: new Date().toISOString()
        };

        const updatedTicket = { ...selectedTicket, chatHistory: [...(selectedTicket.chatHistory || []), newMessage] };

        // Optimistic UI update
        const updatedTickets = myTickets.map(t => {
            if (t.id === selectedTicket.id) {
                return updatedTicket;
            }
            return t;
        });

        setMyTickets(updatedTickets);
        setSelectedTicket(updatedTicket);
        
        setReplyText('');
    };

    if (loading) return null;
    if (!user) return <div className="text-center p-20">Please log in.</div>;

    // Derived Status
    const hasPassedExam = myQuizResults.some(r => r.passed || r.status === 'Passed');

    // Styles
    const cardClass = isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50';
    const textMain = isDark ? 'text-white' : 'text-slate-900';
    const textSub = isDark ? 'text-gray-400' : 'text-slate-500';
    const bgSub = isDark ? 'bg-white/5' : 'bg-slate-100';

    return (
        <div className={`min-h-screen ${isDark ? 'bg-[#050505]' : 'bg-slate-50'} font-sans pb-20 overflow-x-hidden pt-32`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
            
            <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-8 items-start">
                
                {/* --- LEFT: IDENTITY CARD --- */}
                <div className="w-full lg:w-1/3">
                    <div className={`${cardClass} border rounded-[2rem] overflow-hidden relative`}>
                        {/* Header Pattern */}
                        <div className={`h-32 ${isDark ? 'bg-gradient-to-r from-gray-900 to-black' : 'bg-gradient-to-r from-slate-200 to-slate-100'} relative`}>
                             <div className="absolute top-4 right-4 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 backdrop-blur-md flex items-center gap-2 shadow-lg">
                                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                 <EditableText path="profile.online" className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider" />
                             </div>
                        </div>
                        
                        <div className="px-8 pb-8 text-center relative">
                             <div className={`w-32 h-32 mx-auto -mt-16 rounded-3xl p-1 ${isDark ? 'bg-black border-[#0a0a0a]' : 'bg-white border-white'} border-4 overflow-hidden shadow-2xl relative mb-6`}>
                                 <img src={user.avatar} className="w-full h-full object-cover rounded-2xl" />
                             </div>
                             
                             <h1 className={`text-3xl font-black ${textMain} font-eng uppercase tracking-tight mb-1`}>{user.username}</h1>
                             
                             {/* Rank Badge */}
                             <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
                                 <span className={`px-3 py-1 ${bgSub} ${textSub} text-[10px] font-mono rounded-lg border ${isDark ? 'border-white/5' : 'border-slate-200'}`}>ID: {user.id.substring(0,8)}</span>
                                 {user.role === 'admin' && <span className={`px-3 py-1 ${isDark ? 'bg-white text-black' : 'bg-slate-900 text-white'} text-[10px] font-bold uppercase rounded-lg shadow-md`}>Admin</span>}
                                 {hasPassedExam && <span className={`px-3 py-1 bg-emerald-500 text-white text-[10px] font-bold uppercase rounded-lg shadow-md flex items-center gap-1`}><CheckCircle2 size={10} /> {t("مقبول", "ACCEPTED")}</span>}
                             </div>

                             <div className="grid grid-cols-2 gap-3 mb-6">
                                 <div className={`p-4 ${bgSub} rounded-2xl border ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                     <div className={`${textSub} mb-2`}><Hash size={18} className="mx-auto" /></div>
                                     <EditableText path="profile.discordLinked" className={`text-[10px] font-bold ${textMain} uppercase tracking-wider`} />
                                 </div>
                                 <div className={`p-4 ${bgSub} rounded-2xl border ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                     <div className={`${textSub} mb-2`}><Smartphone size={18} className="mx-auto" /></div>
                                     <EditableText path="profile.twoFactor" className={`text-[10px] font-bold ${textMain} uppercase tracking-wider`} />
                                 </div>
                             </div>

                             <div className={`border-t ${isDark ? 'border-white/5' : 'border-slate-200'} pt-6 flex flex-col gap-3`}>
                                 <div className="flex justify-between items-center text-sm">
                                     <EditableText path="profile.memberSince" className={`${textSub} font-medium`} />
                                     <span className={`${textMain} font-bold font-mono`}>{new Date(user.joinedAt).toLocaleDateString()}</span>
                                 </div>
                             </div>

                             {user.role === 'admin' && (
                                <Link to="/admin" className={`w-full mt-6 py-4 font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-xl ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                                    <LayoutDashboard size={18} /> <EditableText path="profile.accessPanel" />
                                </Link>
                             )}
                        </div>
                    </div>
                </div>

                {/* --- RIGHT: TABS & CONTENT --- */}
                <div className="flex-1 w-full space-y-6">
                    
                    {/* STATUS BANNER */}
                    {hasPassedExam && (
                        <div className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white p-5 rounded-2xl flex items-center justify-between shadow-lg shadow-emerald-500/20 animate-fade-in-up">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-none mb-1">{t('تم قبولي مبدئيًا', 'Initially Accepted')}</h3>
                                    <p className="text-emerald-100 text-xs font-medium">{t('في الاختبار الإلكتروني - حسابك مؤهل للمقابلات', 'In Electronic Exam - Account Eligible for Interviews')}</p>
                                </div>
                            </div>
                            <CheckCircle2 size={32} className="opacity-50" />
                        </div>
                    )}

                    {/* Tabs Navigation */}
                    <div className={`flex gap-2 overflow-x-auto pb-2 ${isDark ? 'border-b border-white/10' : 'border-b border-slate-200'}`}>
                        <button 
                            onClick={() => setActiveTab('overview')}
                            className={`px-6 py-3 rounded-t-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'overview' ? (isDark ? 'bg-[#0a0a0a] text-white border-t border-x border-white/10' : 'bg-white text-blue-600 border-t border-x border-slate-200 shadow-sm') : 'text-gray-500 hover:text-gray-400'}`}
                        >
                            <LayoutDashboard size={16} /> {t('نظرة عامة', 'Overview')}
                        </button>
                        <button 
                            onClick={() => setActiveTab('apps')}
                            className={`px-6 py-3 rounded-t-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'apps' ? (isDark ? 'bg-[#0a0a0a] text-white border-t border-x border-white/10' : 'bg-white text-blue-600 border-t border-x border-slate-200 shadow-sm') : 'text-gray-500 hover:text-gray-400'}`}
                        >
                            <Briefcase size={16} /> {t('التقديمات', 'Applications')}
                        </button>
                        <button 
                            onClick={() => setActiveTab('quiz')}
                            className={`px-6 py-3 rounded-t-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'quiz' ? (isDark ? 'bg-[#0a0a0a] text-white border-t border-x border-white/10' : 'bg-white text-blue-600 border-t border-x border-slate-200 shadow-sm') : 'text-gray-500 hover:text-gray-400'}`}
                        >
                            <GraduationCap size={16} /> {t('الاختبارات', 'Quizzes')}
                        </button>
                         <button 
                            onClick={() => setActiveTab('comments')}
                            className={`px-6 py-3 rounded-t-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'comments' ? (isDark ? 'bg-[#0a0a0a] text-white border-t border-x border-white/10' : 'bg-white text-blue-600 border-t border-x border-slate-200 shadow-sm') : 'text-gray-500 hover:text-gray-400'}`}
                        >
                            <MessageSquare size={16} /> {t('التعليقات', 'Comments')}
                        </button>
                    </div>

                    {/* CONTENT AREA */}
                    <div className={`min-h-[500px] ${activeTab !== 'overview' ? `${cardClass} rounded-b-2xl rounded-tr-2xl p-6` : ''}`}>
                        
                        {/* OVERVIEW TAB (Includes Tickets) */}
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                {/* Stats Row */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className={`${cardClass} rounded-2xl p-5 flex items-center gap-4`}>
                                        <div className={`w-12 h-12 rounded-xl ${bgSub} flex items-center justify-center ${textMain}`}><TicketIcon /></div>
                                        <div>
                                            <div className={`text-2xl font-black ${textMain}`}>{myTickets.length}</div>
                                            <div className={`text-[10px] ${textSub} uppercase tracking-wider`}>{t('التذاكر', 'Total Tickets')}</div>
                                        </div>
                                    </div>
                                    <div className={`${cardClass} rounded-2xl p-5 flex items-center gap-4`}>
                                        <div className={`w-12 h-12 rounded-xl ${bgSub} flex items-center justify-center ${textMain}`}><Briefcase /></div>
                                        <div>
                                            <div className={`text-2xl font-black ${textMain}`}>{myApps.length}</div>
                                            <div className={`text-[10px] ${textSub} uppercase tracking-wider`}>{t('التقديمات', 'Applications')}</div>
                                        </div>
                                    </div>
                                    <div className={`${cardClass} rounded-2xl p-5 flex items-center gap-4`}>
                                        <div className={`w-12 h-12 rounded-xl ${bgSub} flex items-center justify-center ${textMain}`}><History /></div>
                                        <div>
                                            <div className={`text-2xl font-black ${textMain}`}>{myQuizResults.length}</div>
                                            <div className={`text-[10px] ${textSub} uppercase tracking-wider`}>{t('الاختبارات', 'Total Exams')}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Support Tickets Section */}
                                <div className={`${cardClass} rounded-[2rem] overflow-hidden`}>
                                    <div className={`p-6 border-b ${isDark ? 'border-white/5' : 'border-slate-200'} flex justify-between items-center`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 ${isDark ? 'bg-white text-black' : 'bg-slate-900 text-white'} rounded-xl flex items-center justify-center font-bold shadow-md`}>
                                                <TicketIcon size={20} />
                                            </div>
                                            <div>
                                                <h2 className={`text-lg font-bold ${textMain} uppercase tracking-wide`}>{t('تذاكر الدعم', 'Support Tickets')}</h2>
                                                <p className={`text-xs ${textSub} font-mono`}>SECURE CHANNEL</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setIsCreateModalOpen(true)} className={`px-5 py-2.5 border ${isDark ? 'border-white/20 text-white hover:bg-white hover:text-black' : 'border-slate-300 text-slate-700 hover:bg-slate-900 hover:text-white'} rounded-xl transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-2`}>
                                            <Plus size={14} /> {t('تذكرة جديدة', 'New Ticket')}
                                        </button>
                                    </div>

                                    <div className="p-6">
                                        {myTickets.length > 0 ? (
                                            <div className="space-y-3">
                                                {myTickets.map(ticket => (
                                                    <div 
                                                        key={ticket.id}
                                                        onClick={() => setSelectedTicket(ticket)}
                                                        className={`group flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${isDark ? 'bg-[#121212] border-white/5 hover:border-white/20' : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white hover:shadow-md'}`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className={`w-2 h-12 rounded-full ${ticket.status === 'Open' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                                            <div>
                                                                <h4 className={`font-bold text-sm transition-colors ${textMain}`}>{ticket.subject}</h4>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <span className={`text-[10px] font-mono ${textSub}`}>#{ticket.id}</span>
                                                                    <span className="w-1 h-1 bg-gray-500 rounded-full"></span>
                                                                    <span className={`text-[10px] ${textSub}`}>{ticket.date}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                                            ticket.type === 'Bug' ? 'border-red-500/30 text-red-500 bg-red-500/10' : 'border-blue-500/30 text-blue-500 bg-blue-500/10'
                                                        }`}>
                                                            {ticket.type}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className={`h-40 flex flex-col items-center justify-center opacity-50 ${textSub}`}>
                                                <TicketIcon size={32} className="mb-2" />
                                                <div className="text-sm font-bold uppercase tracking-widest">{t('لا توجد تذاكر', 'No Active Tickets')}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* APPLICATIONS TAB */}
                        {activeTab === 'apps' && (
                            <div className="space-y-4">
                                <h3 className={`text-lg font-bold ${textMain} mb-4 flex items-center gap-2`}><Briefcase size={20}/> {t('سجل التقديمات', 'Application History')}</h3>
                                <p className={`text-xs ${textSub} mb-4`}>{t('اضغط على الطلب لعرض التفاصيل الكاملة', 'Click on an application to view full details')}</p>
                                {myApps.length > 0 ? (
                                    myApps.map(app => (
                                        <div 
                                            key={app.id} 
                                            onClick={() => setSelectedApplication(app)}
                                            className={`p-5 rounded-2xl border ${isDark ? 'bg-[#121212] border-white/5 hover:border-white/20' : 'bg-slate-50 border-slate-200 hover:border-blue-400'} flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01]`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                                    <FileText size={20} />
                                                </div>
                                                <div>
                                                    <div className={`font-bold ${textMain} text-lg`}>{app.jobTitle}</div>
                                                    <div className={`text-xs ${textSub}`}>{app.department}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className={`text-xs font-mono ${textSub}`}>{app.date}</div>
                                                <span className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase shadow-sm ${
                                                    app.status === 'Accepted' ? 'bg-green-100 text-green-700' : 
                                                    app.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {app.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className={`text-center py-12 ${textSub}`}>
                                        <p>{t('لم تقدم على أي وظيفة بعد.', 'No job applications submitted yet.')}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* QUIZ TAB */}
                        {activeTab === 'quiz' && (
                            <div className="space-y-4">
                                <h3 className={`text-lg font-bold ${textMain} mb-4 flex items-center gap-2`}><History size={20}/> {t('سجل الاختبارات', 'Quiz History')}</h3>
                                {myQuizResults.length > 0 ? (
                                    myQuizResults.map((res, idx) => {
                                        const isFailed = !res.passed && res.status === 'Failed';
                                        return (
                                            <div key={idx} className={`p-5 rounded-2xl border ${isDark ? 'bg-[#121212] border-white/5' : 'bg-slate-50 border-slate-200'} flex items-center justify-between`}>
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-sm ${res.passed || res.status === 'Passed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                        {res.score}
                                                    </div>
                                                    <div>
                                                        <div className={`font-bold ${textMain}`}>Whitelist Exam</div>
                                                        <div className={`text-xs ${textSub}`}>{new Date(res.date).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <span className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase shadow-sm ${
                                                    res.passed || res.status === 'Passed' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                                                }`}>
                                                    {res.passed || res.status === 'Passed' ? 'PASSED' : 'REJECTED'}
                                                </span>
                                            </div>
                                        )
                                    })
                                ) : (
                                    <div className={`text-center py-12 ${textSub}`}>
                                        <p>{t('لم تقم بأي اختبار بعد.', 'No quiz attempts recorded.')}</p>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* COMMENTS TAB (Mock) */}
                        {activeTab === 'comments' && (
                            <div className="text-center py-12">
                                <MessageSquare size={48} className={`mx-auto mb-4 opacity-20 ${textSub}`} />
                                <h3 className={`text-lg font-bold ${textMain}`}>{t('لا توجد تعليقات', 'No Comments Found')}</h3>
                                <p className={`text-sm ${textSub}`}>{t('لم تشارك في أي نقاشات أخبار بعد.', 'You haven\'t commented on any news articles yet.')}</p>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* --- TICKET DETAILS MODAL --- */}
            <Modal isOpen={!!selectedTicket} onClose={() => setSelectedTicket(null)} title="SECURE_TRANSMISSION" size="lg" variant="terminal" theme={theme === 'DARK' ? 'dark' : 'light'}>
                {selectedTicket && (
                    <div className="flex flex-col h-[600px]" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                        {/* ... (Existing Ticket Modal Content) ... */}
                        <div className={`p-4 border-b ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'} flex justify-between items-start rounded-t-lg`}>
                             <div>
                                 <h3 className={`font-bold text-lg ${textMain}`}>{selectedTicket.subject}</h3>
                                 <div className={`flex gap-2 text-xs mt-1 font-mono ${textSub}`}>
                                     <span>ID: {selectedTicket.id}</span>
                                     <span>•</span>
                                     <span>STATUS: <span className={selectedTicket.status === 'Open' ? 'text-green-500' : 'text-red-500'}>{selectedTicket.status}</span></span>
                                 </div>
                             </div>
                             <div className="flex gap-2">
                                 {selectedTicket.status !== 'Closed' && (
                                     <button className="p-2 hover:bg-red-500/10 rounded text-red-400"><XCircle size={18} /></button>
                                 )}
                             </div>
                        </div>
                        
                        <div className={`p-4 border-b ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-white border-slate-100'}`}>
                            <p className={`${isDark ? 'text-gray-300' : 'text-slate-700'} text-sm leading-relaxed font-mono`}>{selectedTicket.description}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                            {selectedTicket.chatHistory?.map((msg, i) => (
                                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-xl border ${
                                        msg.sender === 'user' 
                                        ? 'bg-blue-500/10 border-blue-500/30 text-blue-500 rounded-tr-none' 
                                        : `${isDark ? 'bg-white/10 border-white/20 text-gray-300' : 'bg-slate-100 border-slate-200 text-slate-700'} rounded-tl-none`
                                    }`}>
                                        <div className="text-[10px] font-bold opacity-50 mb-1 uppercase tracking-wider">{msg.sender}</div>
                                        <p className="text-sm">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedTicket.status !== 'Closed' && (
                            <div className={`p-4 border-t ${isDark ? 'border-white/10 bg-[#080808]' : 'border-slate-200 bg-slate-50'}`}>
                                <div className="relative">
                                    <input 
                                        value={replyText}
                                        onChange={e => setReplyText(e.target.value)}
                                        className={`w-full border rounded-xl py-3 pl-12 pr-4 focus:outline-none text-sm ${isDark ? 'bg-[#121212] border-white/10 text-white focus:border-white/30' : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'}`}
                                        placeholder={t('اكتب ردك هنا...', 'Type your reply...')}
                                    />
                                    <button onClick={handleSendReply} className={`absolute ${lang === 'AR' ? 'left-2' : 'right-2'} top-2 p-1.5 rounded-lg hover:scale-105 transition-transform ${isDark ? 'bg-white text-black' : 'bg-slate-900 text-white'}`}>
                                        <Send size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* --- APPLICATION DETAILS MODAL (NEW) --- */}
            <Modal isOpen={!!selectedApplication} onClose={() => setSelectedApplication(null)} title={t("تفاصيل الطلب", "APPLICATION DETAILS")} size="lg" variant="default" theme={theme === 'DARK' ? 'dark' : 'light'}>
                {selectedApplication && (
                    <div className="flex flex-col gap-6" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                        {/* Header Stats */}
                        <div className={`flex items-center justify-between pb-6 border-b ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                            <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${isDark ? 'bg-white/5 border border-white/10' : 'bg-slate-100 border border-slate-200'}`}>
                                    {selectedApplication.username.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className={`text-2xl font-bold ${textMain}`}>{selectedApplication.jobTitle}</h2>
                                    <div className={`text-xs font-mono uppercase tracking-widest ${textSub}`}>{selectedApplication.department}</div>
                                </div>
                            </div>
                            <div className="text-center">
                                <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${
                                    selectedApplication.status === 'Accepted' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                                    selectedApplication.status === 'Rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                }`}>
                                    {selectedApplication.status}
                                </div>
                                <div className={`text-[10px] mt-1 ${textSub}`}>{new Date(selectedApplication.date).toLocaleDateString()}</div>
                            </div>
                        </div>

                        {/* Submission Data Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                                <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-widest ${textSub}`}>
                                    <UserCircle2 size={14} /> {t("الاسم المقدم", "Submitted Name")}
                                </div>
                                <div className={`font-mono text-sm font-bold ${textMain}`}>{selectedApplication.username}</div>
                            </div>
                            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                                <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-widest ${textSub}`}>
                                    <Clock size={14} /> {t("العمر", "Age")}
                                </div>
                                <div className={`font-mono text-sm font-bold ${textMain}`}>{selectedApplication.age}</div>
                            </div>
                            <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                                <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-widest ${textSub}`}>
                                    <Hash size={14} /> Discord ID
                                </div>
                                <div className={`font-mono text-sm font-bold ${textMain}`}>{selectedApplication.discordId}</div>
                            </div>
                        </div>

                        {/* Q&A Section */}
                        <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#080808] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                            <div className={`flex items-center gap-2 mb-4 pb-2 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                <FileQuestion size={16} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                                <span className={`text-xs font-bold uppercase tracking-widest ${textSub}`}>{t("لماذا تريد هذه الوظيفة؟", "Why do you want this job?")}</span>
                            </div>
                            <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
                                {selectedApplication.reason}
                            </p>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button onClick={() => setSelectedApplication(null)} className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-colors ${isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}>
                                {t("إغلاق", "Close")}
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* --- CREATE TICKET MODAL --- */}
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="NEW_TICKET" size="md" variant="default" theme={theme === 'DARK' ? 'dark' : 'light'}>
                <form onSubmit={handleCreateTicket} className="space-y-4" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                    <div>
                        <label className={`text-xs font-bold uppercase tracking-widest mb-2 block ${textSub}`}>Ticket Type</label>
                        <select 
                            value={newTicketData.type}
                            onChange={e => setNewTicketData({...newTicketData, type: e.target.value})}
                            className={`w-full border rounded-lg p-3 focus:outline-none ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                        >
                            <option value="General">General Inquiry</option>
                            <option value="Complaint">Report / Complaint</option>
                            <option value="Bug">Technical Issue</option>
                        </select>
                    </div>
                    <div>
                        <label className={`text-xs font-bold uppercase tracking-widest mb-2 block ${textSub}`}>Subject</label>
                        <input 
                            required
                            value={newTicketData.subject}
                            onChange={e => setNewTicketData({...newTicketData, subject: e.target.value})}
                            className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                            placeholder={t('عنوان المشكلة...', 'Issue subject...')}
                        />
                    </div>
                    <div>
                         <label className={`text-xs font-bold uppercase tracking-widest mb-2 block ${textSub}`}>{t('التفاصيل', 'Description')}</label>
                         <textarea 
                            required
                            rows={5}
                            value={newTicketData.description}
                            onChange={e => setNewTicketData({...newTicketData, description: e.target.value})}
                            className={`w-full border rounded-lg px-4 py-3 focus:outline-none transition-all text-sm resize-none ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                            placeholder={t('اشرح المشكلة بالتفصيل...', 'Explain in detail...')}
                         />
                    </div>
                    <button 
                        type="submit" 
                        className={`w-full py-4 font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                    >
                        {t('إنشاء التذكرة', 'Create Ticket')}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Profile;