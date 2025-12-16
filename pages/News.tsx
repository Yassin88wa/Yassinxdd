import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ArrowLeft, User, Tag, ArrowUpRight, Filter, Send, MessageSquare, ThumbsUp, Sparkles, CornerDownLeft, Inbox, Share2, Heart, Clock, ChevronDown } from 'lucide-react';
import { Link } from '../context/ThemeLanguageContext';
import { Modal } from '../components/Modal';
import { NewsPost, NewsComment } from '../types';
import { EditableText } from '../context/ContentContext';
import { useNotification } from '../context/NotificationContext';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

const CommentSection = ({ postId }: { postId: string }) => {
    const [comments, setComments] = useState<NewsComment[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);
    const { addNotification } = useNotification();
    const { theme, t } = useThemeLang();
    const isDark = theme === 'DARK';
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('newpixel_current_user');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
        }
        
        loadComments();
    }, [postId]);

    const loadComments = async () => {
        try {
            const data = await api.news.getComments(postId);
            setComments(data);
        } catch (e) {
            console.error("Failed to load comments");
        }
    }

    const scrollToBottom = () => {
        commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        if (!currentUser) {
            addNotification(t('يجب تسجيل الدخول للتعليق', 'You must login to comment'), 'warning');
            return;
        }

        setLoading(true);
        const newComment: NewsComment = {
            id: Date.now().toString(),
            postId: postId,
            username: currentUser.username,
            avatar: currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.username}&background=random`,
            content: input,
            date: new Date().toISOString(),
            likes: 0,
            role: currentUser.roleId === 'owner' || currentUser.roleId === 'admin' ? 'admin' : 'user'
        };

        try {
            await api.news.addComment(newComment);
            setComments([...comments, newComment]);
            addNotification(t('تم نشر التعليق', 'Comment posted'), 'success');
            setInput('');
            setTimeout(scrollToBottom, 100);
        } catch (e) {
            addNotification(t('فشل نشر التعليق', 'Failed to post comment'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const timeAgo = (dateStr: string) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return t('الآن', 'Just now');
        if (minutes < 60) return `${minutes} ${t('دقيقة', 'min')}`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} ${t('ساعة', 'h')}`;
        return new Date(dateStr).toLocaleDateString();
    };

    return (
        <div className={`mt-12 rounded-3xl border overflow-hidden ${isDark ? 'bg-[#0a0a0a] border-white/5' : 'bg-white border-slate-200'}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100 bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                        <MessageSquare size={20} />
                    </div>
                    <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {t('التعليقات', 'Comments')} <span className="opacity-50 text-sm font-medium">({comments.length})</span>
                    </h3>
                </div>
            </div>

            <div className={`p-6 space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar ${isDark ? 'bg-black/20' : 'bg-slate-50/50'}`}>
                {comments.length === 0 ? (
                    <div className="text-center py-10 opacity-50">
                        <MessageSquare size={40} className="mx-auto mb-2 opacity-20" />
                        <p className="text-sm font-medium">{t('لا توجد تعليقات بعد. كن أول من يعلق!', 'No comments yet. Be the first!')}</p>
                    </div>
                ) : (
                    comments.map(comment => (
                        <div key={comment.id} className="flex gap-4 animate-fade-in-up">
                            <img 
                                src={comment.avatar} 
                                alt={comment.username} 
                                className={`w-10 h-10 rounded-full border-2 flex-shrink-0 ${comment.role === 'admin' ? 'border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : isDark ? 'border-white/10' : 'border-slate-200'}`}
                            />
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{comment.username}</span>
                                    {comment.role === 'admin' && <span className="text-[9px] bg-blue-500 text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">ADMIN</span>}
                                    <span className="text-xs text-gray-500 font-medium">• {timeAgo(comment.date)}</span>
                                </div>
                                <div className={`p-4 rounded-2xl rounded-tr-none text-sm leading-relaxed inline-block max-w-full ${isDark ? 'bg-[#1a1a1a] text-gray-300 border border-white/5' : 'bg-white text-slate-700 border border-slate-200 shadow-sm'}`}>
                                    {comment.content}
                                </div>
                                <div className="flex items-center gap-4 mt-2 ml-1">
                                    <button className="text-xs font-bold text-gray-500 hover:text-blue-500 transition-colors flex items-center gap-1">
                                        <Heart size={12} /> {t('إعجاب', 'Like')}
                                    </button>
                                    <button className="text-xs font-bold text-gray-500 hover:text-blue-500 transition-colors">
                                        {t('رد', 'Reply')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
                <div ref={commentsEndRef} />
            </div>

            <div className={`p-4 border-t ${isDark ? 'border-white/5 bg-[#0a0a0a]' : 'border-slate-200 bg-white'}`}>
                {currentUser ? (
                    <div className="relative group">
                        <textarea 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={t("شارك برأيك في هذا الموضوع...", "Share your thoughts...")}
                            className={`w-full border rounded-2xl p-4 pl-14 text-sm focus:outline-none focus:border-blue-500/50 transition-all min-h-[60px] max-h-[120px] resize-y ${isDark ? 'bg-[#121212] border-white/10 text-white placeholder:text-gray-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'}`}
                        />
                        <div className="absolute bottom-3 left-3 flex items-center gap-2">
                            <button 
                                onClick={handleSend} 
                                disabled={!input.trim() || loading}
                                className={`p-2.5 rounded-xl text-white transition-all shadow-lg flex items-center gap-2 ${input.trim() ? 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/30' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                            >
                                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send size={16} className={t("rotate-180", "rotate-0")} />}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className={`p-4 rounded-xl text-center border border-dashed ${isDark ? 'bg-white/5 border-white/10 text-gray-400' : 'bg-slate-50 border-slate-300 text-slate-500'}`}>
                        <span className="text-sm font-medium">{t('يرجى تسجيل الدخول للمشاركة في النقاش', 'Please login to participate in the discussion')}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


const News: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('الكل');
  const [selectedPost, setSelectedPost] = useState<NewsPost | null>(null);
  const [newsData, setNewsData] = useState<NewsPost[]>([]);
  
  const { theme, lang, t } = useThemeLang();
  const isDark = theme === 'DARK';

  useEffect(() => {
      const fetchNews = async () => {
          try {
            const data = await api.news.getAll();
            setNewsData(Array.isArray(data) ? data : []);
          } catch(e) {
            setNewsData([]);
          }
      };
      fetchNews();
  }, []);

  const filters = ['الكل', 'تحديثات', 'فعاليات', 'إداري', 'صيانة'];

  const safeNewsData = Array.isArray(newsData) ? newsData : [];

  const filteredNews = activeFilter === 'الكل' 
    ? safeNewsData 
    : safeNewsData.filter(post => post.tags && post.tags.some(tag => tag.includes(activeFilter)));

  const featuredPost = filteredNews.find(p => p.isFeatured) || filteredNews[0];
  const gridPosts = filteredNews.filter(p => p.id !== featuredPost?.id);

  return (
    <div className={`min-h-screen font-sans selection:bg-blue-500/30 selection:text-white pb-20 pt-32 ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      {/* ARTICLE READER "THE HOTEL" (Visually upgraded container) */}
      <Modal 
        isOpen={!!selectedPost} 
        onClose={() => setSelectedPost(null)}
        title={t("قراءة المقال", "Reading Article")}
        size="2xl"
        variant="default"
        theme={isDark ? 'dark' : 'light'}
      >
        {selectedPost && (
            <div className="flex flex-col gap-0 -m-6 md:-m-8" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                {/* Hero Header */}
                <div className="relative w-full aspect-[21/9] md:aspect-[21/8] overflow-hidden group">
                    <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover transition-transform duration-[2s] ease-out scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#000] via-black/20 to-transparent opacity-90"></div>
                    
                    {/* Floating Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-20 flex flex-col items-start gap-4">
                        <div className="flex flex-wrap gap-2">
                            {selectedPost.tags?.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-blue-900/20 backdrop-blur-md">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight drop-shadow-2xl font-eng tracking-tight">
                            {selectedPost.title}
                        </h1>
                        <div className="flex items-center gap-6 text-white/80 text-sm font-medium">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs">
                                    {selectedPost.author ? selectedPost.author.charAt(0) : 'A'}
                                </div>
                                <span>{selectedPost.author}</span>
                            </div>
                            <div className="w-1 h-1 bg-white/50 rounded-full"></div>
                            <div className="flex items-center gap-2">
                                <Clock size={14} /> <span>{selectedPost.date}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Container */}
                <div className={`p-8 md:p-12 ${isDark ? 'bg-[#050505]' : 'bg-white'}`}>
                    
                    {/* Share Bar */}
                    <div className={`flex items-center justify-between pb-8 mb-8 border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                        <div className="flex gap-4">
                            <button className={`p-2 rounded-full border transition-all hover:scale-110 ${isDark ? 'border-white/10 text-gray-400 hover:text-white hover:bg-white/10' : 'border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50'}`}><Heart size={18} /></button>
                            <button className={`p-2 rounded-full border transition-all hover:scale-110 ${isDark ? 'border-white/10 text-gray-400 hover:text-white hover:bg-white/10' : 'border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50'}`}><Share2 size={18} /></button>
                        </div>
                        <span className="text-xs font-mono text-gray-500">ID: {selectedPost.id}</span>
                    </div>

                    {/* Typography Body */}
                    <div className={`prose prose-lg max-w-none ${isDark ? 'prose-invert prose-p:text-gray-300 prose-headings:text-white prose-strong:text-white' : 'prose-slate prose-p:text-slate-600 prose-headings:text-slate-900'} leading-loose`}>
                        <p className="font-serif text-xl md:text-2xl leading-relaxed opacity-90 first-letter:text-5xl first-letter:font-black first-letter:float-right first-letter:ml-3">
                            {selectedPost.content}
                        </p>
                        <p>
                            {/* Placeholder text for effect if content is short */}
                            {selectedPost.content.length < 200 && "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."}
                        </p>
                    </div>

                    {/* Comments "Hotel" Module */}
                    <CommentSection postId={selectedPost.id} />
                </div>
            </div>
        )}
      </Modal>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className={`flex flex-col md:flex-row items-end justify-between gap-6 mb-12 border-b pb-8 ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
            <div className="flex flex-col gap-2">
                <span className="text-blue-500 font-bold tracking-widest text-xs uppercase font-eng">Community Hub</span>
                <EditableText path="news.title" as="h1" className={`text-4xl md:text-5xl font-bold font-eng tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`} />
                <EditableText path="news.subtitle" as="p" className={`max-w-lg mt-2 text-lg ${isDark ? 'text-gray-400' : 'text-slate-600'}`} dir="rtl" />
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 border ${
                            activeFilter === filter 
                            ? (isDark ? 'bg-white text-black border-white shadow-lg' : 'bg-slate-900 text-white border-slate-900 shadow-lg')
                            : (isDark ? 'bg-white/5 text-gray-400 border-transparent hover:bg-white/10 hover:text-white' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-900')
                        }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>
        </div>

        {filteredNews.length > 0 ? (
            <>
                {featuredPost && (
                    <div className="mb-16">
                        <button onClick={() => setSelectedPost(featuredPost)} className={`group relative block w-full rounded-[2.5rem] overflow-hidden border transition-all duration-500 text-left ${isDark ? 'bg-[#121212] border-white/5 hover:border-white/10' : 'bg-white border-slate-200 hover:border-blue-200 shadow-xl'}`}>
                            <div className="grid grid-cols-1 lg:grid-cols-2 h-full min-h-[450px]">
                                <div className="relative overflow-hidden h-72 lg:h-full order-1 lg:order-2">
                                     {/* Badge */}
                                     <div className="absolute top-6 right-6 z-20 bg-yellow-500 text-black px-4 py-1.5 text-xs font-black uppercase tracking-widest rounded-full shadow-lg shadow-yellow-500/20">
                                         FEATURED
                                     </div>
                                    <img src={featuredPost.image} alt={featuredPost.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                                    <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#121212]' : 'from-white'} via-transparent to-transparent opacity-50 lg:bg-gradient-to-r lg:from-[#121212] lg:via-transparent lg:to-transparent`}></div>
                                </div>
                                <div className="relative p-10 md:p-16 flex flex-col justify-center order-2 lg:order-1 z-20">
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {featuredPost.tags && featuredPost.tags.map(tag => (
                                            <span key={tag} className="px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 text-xs font-bold rounded-lg">{tag}</span>
                                        ))}
                                    </div>
                                    <h2 className={`text-4xl md:text-6xl font-black leading-tight mb-6 tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`} dir="rtl">{featuredPost.title}</h2>
                                    <p className={`text-lg leading-relaxed line-clamp-3 mb-8 font-medium ${isDark ? 'text-gray-400' : 'text-slate-500'}`} dir="rtl">{featuredPost.excerpt}</p>
                                    <div className="flex items-center gap-3 text-sm font-bold mt-auto group/btn">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isDark ? 'bg-white text-black group-hover/btn:scale-110' : 'bg-slate-900 text-white group-hover/btn:scale-110'}`}>
                                            <ArrowLeft size={18} />
                                        </div>
                                        <span className={isDark ? 'text-white' : 'text-slate-900'}>{t('اقرأ المزيد', 'Read Article')}</span>
                                    </div>
                                </div>
                            </div>
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {gridPosts.map((post) => (
                        <button key={post.id} onClick={() => setSelectedPost(post)} className={`group flex flex-col border rounded-[2rem] overflow-hidden transition-all duration-300 hover:-translate-y-2 text-left ${isDark ? 'bg-[#121212] border-white/5 hover:bg-[#161616] hover:border-white/10' : 'bg-white border-slate-200 hover:border-blue-300 shadow-lg hover:shadow-xl'}`}>
                            <div className="aspect-[16/10] overflow-hidden relative w-full">
                                <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                                <div className="absolute top-4 right-4">
                                    <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-lg text-white text-[10px] font-bold border border-white/10">
                                        {post.date}
                                    </div>
                                </div>
                            </div>
                            <div className="p-8 flex-1 flex flex-col w-full">
                                <div className="flex items-center justify-between mb-4 w-full">
                                    {post.tags && post.tags[0] && <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">{post.tags[0]}</span>}
                                </div>
                                <h3 className={`text-xl font-bold mb-3 leading-snug w-full group-hover:text-blue-500 transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`} dir="rtl">{post.title}</h3>
                                <p className={`text-sm leading-relaxed line-clamp-3 mb-6 w-full ${isDark ? 'text-gray-400' : 'text-slate-600'}`} dir="rtl">{post.excerpt}</p>
                                
                                <div className={`mt-auto pt-6 border-t flex items-center justify-between ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${isDark ? 'bg-white/10 text-white' : 'bg-slate-200 text-slate-700'}`}>
                                            {post.author ? post.author.charAt(0) : 'A'}
                                        </div>
                                        <span className={`text-xs font-bold ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{post.author}</span>
                                    </div>
                                    <ArrowLeft size={16} className={`text-blue-500 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0`} />
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </>
        ) : (
            <div className={`py-32 flex flex-col items-center justify-center text-center border-2 border-dashed rounded-3xl ${isDark ? 'border-white/10 text-gray-500' : 'border-slate-300 text-slate-400'}`}>
                <Inbox size={64} className="mb-4 opacity-50" />
                <h3 className="text-xl font-bold mb-2">لا توجد أخبار حالياً</h3>
                <p className="text-sm">تابعنا لاحقاً لمعرفة آخر التحديثات.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default News;