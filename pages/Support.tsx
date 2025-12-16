import React, { useState, useEffect } from 'react';
import { 
  LifeBuoy, 
  Ticket as TicketIcon, 
  FileWarning, 
  Bug, 
  Gamepad2,
  ExternalLink,
  Send,
  UploadCloud,
  Hash,
  CheckCircle2,
  Image as ImageIcon,
  X,
  AlertCircle
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { Ticket } from '../types';
import { EditableText } from '../context/ContentContext';
import { useNotification } from '../context/NotificationContext';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

const Support: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'ticket' | null>(null);
  const [ticketType, setTicketType] = useState<'General' | 'Complaint' | 'Bug'>('General');
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    files: [] as File[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [hasOpenTicket, setHasOpenTicket] = useState(false);

  const { theme, t, lang } = useThemeLang();
  const isDark = theme === 'DARK';

  // Simulated User Data (Auto-detected)
  const [currentUser, setCurrentUser] = useState<any>({
    username: "Guest_Player",
    discordId: "Unknown",
    avatar: "https://via.placeholder.com/150"
  });
  
  const { addNotification } = useNotification();

  useEffect(() => {
    const init = async () => {
        // Load real user if logged in
        const storedUser = localStorage.getItem('newpixel_current_user');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            setCurrentUser({
                username: parsed.username,
                discordId: parsed.id || 'Unknown',
                avatar: parsed.avatar || "https://via.placeholder.com/150"
            });

            // Check for existing open tickets via API
            try {
                const tickets = await api.support.getTickets();
                if (Array.isArray(tickets)) {
                    const userOpenTicket = tickets.find((t: Ticket) => 
                        t.user.name === parsed.username && t.status !== 'Closed'
                    );
                    if (userOpenTicket) {
                        setHasOpenTicket(true);
                    }
                }
            } catch (e) {
                console.error("Failed to check open tickets", e);
            }
        }
    };
    init();
  }, []);

  const handleOpenTicket = (type: 'General' | 'Complaint' | 'Bug') => {
    if (hasOpenTicket) return;
    setTicketType(type);
    setActiveModal('ticket');
    setShowSuccess(false);
    setFormData({ subject: '', description: '', files: [] });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData(prev => ({
        ...prev,
        files: [...prev.files, ...Array.from(e.target.files || [])]
      }));
    }
  };

  const removeFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
        const newTicket: Ticket = {
            id: `TKT-${Math.floor(Math.random() * 10000)}`,
            type: ticketType,
            subject: formData.subject,
            description: formData.description,
            status: 'Open',
            priority: ticketType === 'Bug' ? 'High' : 'Medium',
            user: {
                name: currentUser.username,
                discordId: currentUser.discordId,
                avatar: currentUser.avatar
            },
            date: new Date().toISOString().split('T')[0],
            attachments: formData.files.map(f => f.name),
            chatHistory: [] 
        };

        await api.support.createTicket(newTicket);
        
        addNotification(`New Support Ticket opened: ${formData.subject}`, 'info');
        setIsSubmitting(false);
        setShowSuccess(true);
        setHasOpenTicket(true); 
    } catch (error) {
        console.error("Failed to submit ticket", error);
        addNotification("Failed to submit ticket. Please try again.", "error");
        setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen font-sans pb-20 pt-32 ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      {/* ... (UI Remains same, just logic updated above) ... */}
      
      {/* TICKET MODAL */}
      <Modal 
        isOpen={activeModal === 'ticket'} 
        onClose={() => setActiveModal(null)}
        title={t(`فتح تذكرة: ${ticketType}`, `OPEN ${ticketType.toUpperCase()} TICKET`)}
        size="lg"
        variant="terminal"
        accentColor={ticketType === 'Bug' ? '#ef4444' : ticketType === 'Complaint' ? '#f97316' : '#3b82f6'}
        theme={isDark ? 'dark' : 'light'}
      >
        {!showSuccess ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
             
             {/* Auto-Detected User Identity */}
             <div className={`border rounded-xl p-4 flex items-center justify-between ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-100 border-slate-200'}`}>
                <div className="flex items-center gap-3">
                   <div className="relative">
                      <img src={currentUser.avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-white/10" />
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0a0a0a]"></div>
                   </div>
                   <div className={`flex flex-col ${lang === 'AR' ? 'text-right' : 'text-left'}`}>
                      <span className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentUser.username}</span>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 font-mono">
                         <Hash size={10} /> {currentUser.discordId}
                      </div>
                   </div>
                </div>
                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                   {t("تم التحقق", "Identity Verified")}
                </div>
             </div>

             {/* Subject */}
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400">{t("عنوان الموضوع", "Subject")}</label>
                <input 
                  required
                  type="text" 
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none transition-all text-sm ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white focus:border-blue-500/50' : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'}`}
                  placeholder={t("اكتب عنواناً مختصراً للمشكلة...", "Brief summary of the issue...")}
                />
             </div>

             {/* Description */}
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400">{t("شرح التفاصيل", "Description")}</label>
                <textarea 
                  required
                  rows={5}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none transition-all text-sm resize-none ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white focus:border-blue-500/50' : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'}`}
                  placeholder={t("اشرح مشكلتك بالتفصيل هنا...", "Explain your issue in detail here...")}
                />
             </div>

             {/* File Upload */}
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400">{t("المرفقات (صور / فيديو)", "Attachments (Image / Video)")}</label>
                <div className="relative group">
                   <input 
                     type="file" 
                     multiple 
                     accept="image/*,video/*"
                     onChange={handleFileChange}
                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                   />
                   <div className={`w-full h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all ${isDark ? 'border-white/10 text-gray-500 hover:border-blue-500/30 hover:bg-blue-500/5' : 'border-slate-300 text-slate-500 hover:border-blue-400 hover:bg-blue-50'}`}>
                       <UploadCloud size={24} className="mb-2 group-hover:text-blue-400 transition-colors" />
                       <span className="text-xs">{t("اضغط أو اسحب الملفات هنا", "Click or Drag files here")}</span>
                   </div>
                </div>
                
                {/* File List */}
                {formData.files.length > 0 && (
                   <div className="grid grid-cols-2 gap-2 mt-2">
                      {formData.files.map((file, idx) => (
                         <div key={idx} className={`flex items-center justify-between p-2 rounded-lg border ${isDark ? 'bg-white/5 border-white/5 text-gray-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                            <div className="flex items-center gap-2 overflow-hidden">
                               <ImageIcon size={14} className="text-gray-400 shrink-0" />
                               <span className="text-xs truncate">{file.name}</span>
                            </div>
                            <button type="button" onClick={() => removeFile(idx)} className="text-red-400 hover:text-red-300 p-1">
                               <X size={14} />
                            </button>
                         </div>
                      ))}
                   </div>
                )}
             </div>

             {/* Submit Button */}
             <button 
                type="submit" 
                disabled={isSubmitting}
                className={`w-full h-12 font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-wait ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
             >
                {isSubmitting ? t('جاري الإرسال...', 'Sending...') : (
                   <>
                      <Send size={18} /> {t("إرسال التذكرة", "Submit Ticket")}
                   </>
                )}
             </button>

          </form>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
             <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 border border-emerald-500/30">
                <CheckCircle2 size={40} className="text-emerald-500" />
             </div>
             <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{t("تم استلام طلبك بنجاح", "Ticket Received Successfully")}</h3>
             <p className="text-gray-400 text-sm max-w-xs mb-8">
                {t("رقم التذكرة:", "Ticket ID:")} <span className="font-mono font-bold">#TKT-NEW</span><br/>
                {t("سيتم مراجعة طلبك والرد عليك قريباً.", "Your request will be reviewed shortly.")}
             </p>
             <button onClick={() => setActiveModal(null)} className={`px-8 py-3 rounded-xl font-bold transition-all ${isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}>
                {t("إغلاق", "Close")}
             </button>
          </div>
        )}
      </Modal>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center mb-20 animate-fade-in-up">
            <div className="mb-6 relative group cursor-default">
                 <div className="absolute inset-0 bg-blue-500/20 blur-[50px] rounded-full group-hover:bg-blue-500/30 transition-all duration-1000"></div>
                 <div className={`relative w-24 h-24 border rounded-2xl flex items-center justify-center shadow-2xl group-hover:rotate-12 transition-transform duration-500 ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200'}`}>
                     <LifeBuoy size={48} className="text-blue-400 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                 </div>
            </div>

            <EditableText path="support.title" as="h1" className={`text-5xl md:text-7xl font-black font-eng tracking-tighter uppercase mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`} />
            
            <EditableText path="support.subtitle" as="p" className={`max-w-2xl text-lg md:text-xl leading-relaxed ${isDark ? 'text-gray-400' : 'text-slate-600'}`} dir="rtl" />

            {hasOpenTicket && (
                <div className="mt-8 bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex items-center gap-3 animate-pulse">
                    <AlertCircle className="text-orange-500" size={24} />
                    <p className="text-orange-500 text-sm font-bold">{t("لديك تذكرة مفتوحة بالفعل. يرجى انتظار الرد أو إغلاق التذكرة السابقة لفتح تذكرة جديدة.", "You already have an open ticket. Please wait for a response.")}</p>
                </div>
            )}
        </div>

        {/* --- DEPARTMENTS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            
            {/* 1. General Tickets */}
            <button 
                onClick={() => handleOpenTicket('General')}
                disabled={hasOpenTicket}
                className={`group relative p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-2 text-right flex flex-col items-start overflow-hidden w-full ${
                    hasOpenTicket 
                    ? 'bg-[#1a1a1a] border-white/5 opacity-50 cursor-not-allowed' 
                    : (isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-blue-500/30' : 'bg-white border-slate-200 hover:border-blue-400 shadow-xl')
                }`}
            >
                <div className="absolute inset-0 bg-gradient-to-l from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors bg-blue-500/10 text-blue-400 group-hover:bg-blue-500 group-hover:text-white relative z-10">
                    <TicketIcon size={28} />
                </div>
                
                <h3 className={`text-2xl font-bold mb-2 group-hover:text-blue-500 transition-colors relative z-10 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {t("فتح تذكرة دعم", "Open Support Ticket")}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 relative z-10 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    {t("للاستفسارات العامة، مشاكل الدخول، استعادة الحسابات، والمساعدة التقنية الروتينية.", "For general inquiries, login issues, account recovery, and technical help.")}
                </p>
                
                <div className="mt-auto flex items-center gap-2 text-sm font-bold text-blue-500/80 group-hover:text-blue-400 transition-colors relative z-10">
                    <span>{t("إنشاء تذكرة جديدة", "Create New Ticket")}</span>
                    <ExternalLink size={14} />
                </div>
            </button>

            {/* 2. Complaints */}
            <button 
                onClick={() => handleOpenTicket('Complaint')}
                disabled={hasOpenTicket}
                className={`group relative p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-2 text-right flex flex-col items-start overflow-hidden w-full ${
                    hasOpenTicket 
                    ? 'bg-[#1a1a1a] border-white/5 opacity-50 cursor-not-allowed' 
                    : (isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-orange-500/30' : 'bg-white border-slate-200 hover:border-orange-400 shadow-xl')
                }`}
            >
                <div className="absolute inset-0 bg-gradient-to-l from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors bg-orange-500/10 text-orange-400 group-hover:bg-orange-500 group-hover:text-white relative z-10">
                    <FileWarning size={28} />
                </div>
                
                <h3 className={`text-2xl font-bold mb-2 group-hover:text-orange-500 transition-colors relative z-10 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {t("قسم الشكاوى والبلاغات", "Complaints & Reports")}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 relative z-10 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    {t("تقديم شكوى رسمية ضد لاعب أو إداري، الإبلاغ عن مخالفات القوانين، وطلبات رفع الحظر.", "Submit a formal complaint against a player or admin, report rule violations, and ban appeals.")}
                </p>
                
                <div className="mt-auto flex items-center gap-2 text-sm font-bold text-orange-500/80 group-hover:text-orange-400 transition-colors relative z-10">
                    <span>{t("تقديم بلاغ", "Submit Report")}</span>
                    <ExternalLink size={14} />
                </div>
            </button>

            {/* 3. Bug Reports (Glitches) */}
            <button 
                onClick={() => handleOpenTicket('Bug')}
                disabled={hasOpenTicket}
                className={`group relative p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-2 text-right flex flex-col items-start overflow-hidden w-full ${
                    hasOpenTicket 
                    ? 'bg-[#1a1a1a] border-white/5 opacity-50 cursor-not-allowed' 
                    : (isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-red-500/30' : 'bg-white border-slate-200 hover:border-red-400 shadow-xl')
                }`}
            >
                <div className="absolute inset-0 bg-gradient-to-l from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors bg-red-500/10 text-red-400 group-hover:bg-red-500 group-hover:text-white relative z-10">
                    <Bug size={28} />
                </div>
                
                <h3 className={`text-2xl font-bold mb-2 group-hover:text-red-500 transition-colors relative z-10 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {t("الإبلاغ عن المشاكل", "Bug Reporting")}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 relative z-10 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    {t("هل واجهت خطأ برمجي (Glitch)؟ أو مشكلة في الخريطة؟ ساعدنا في تحسين السيرفر بالإبلاغ عنها هنا.", "Encountered a glitch or map issue? Help us improve the server by reporting it here.")}
                </p>
                
                <div className="mt-auto flex items-center gap-2 text-sm font-bold text-red-500/80 group-hover:text-red-400 transition-colors relative z-10">
                    <span>{t("إبلاغ المطورين", "Notify Developers")}</span>
                    <ExternalLink size={14} />
                </div>
            </button>

            {/* 4. Discord Community */}
            <a 
                href="https://discord.gg/ncly"
                target="_blank"
                rel="noreferrer"
                className={`group relative p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-2 text-right flex flex-col items-start overflow-hidden w-full ${isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-indigo-500/30' : 'bg-white border-slate-200 hover:border-indigo-400 shadow-xl'}`}
            >
                <div className="absolute inset-0 bg-gradient-to-l from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors bg-[#5865F2]/10 text-[#5865F2] group-hover:bg-[#5865F2] group-hover:text-white relative z-10">
                    <Gamepad2 size={28} />
                </div>
                
                <h3 className={`text-2xl font-bold mb-2 group-hover:text-indigo-500 transition-colors relative z-10 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {t("مجتمع الديسكورد", "Discord Community")}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 relative z-10 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    {t("تواصل مباشرة مع الإدارة واللاعبين، وتابع آخر التحديثات والأخبار في سيرفر الديسكورد الرسمي.", "Connect directly with staff and players, and follow the latest updates in our official Discord.")}
                </p>
                
                <div className="mt-auto flex items-center gap-2 text-sm font-bold text-indigo-500/80 group-hover:text-indigo-400 transition-colors relative z-10">
                    <span>{t("الانضمام الآن", "Join Now")}</span>
                    <ExternalLink size={14} />
                </div>
            </a>

        </div>

      </div>
    </div>
  );
};

export default Support;