
import React, { useState, useEffect } from 'react';
import { 
  Play, 
  BookOpen, 
  Clock, 
  BarChart, 
  Search, 
  Filter, 
  MonitorPlay, 
  CheckCircle2, 
  ChevronRight,
  ShieldQuestion,
  GraduationCap
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EditableText } from '../context/ContentContext';
import { Tutorial } from '../types';
import { useThemeLang } from '../context/ThemeLanguageContext';

const Tutorials: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('الكل');
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tutorialsData, setTutorialsData] = useState<Tutorial[]>([]);
  
  const { theme, lang } = useThemeLang();
  const isDark = theme === 'DARK';

  useEffect(() => {
    const stored = localStorage.getItem('newpixel_tutorials');
    if (stored) {
      setTutorialsData(JSON.parse(stored));
    }
  }, []);

  const filters = ['الكل', 'البداية', 'وظائف', 'أنظمة', 'إجرام', 'قوانين'];

  // Filter Logic
  const filteredTutorials = tutorialsData.filter(t => {
    const matchesFilter = activeFilter === 'الكل' || t.category === activeFilter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const featuredTutorial = filteredTutorials[0];

  const getDifficultyColor = (diff: string) => {
    switch(diff) {
      case 'Easy': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'Medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'Hard': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-400';
    }
  };

  const getEmbedUrl = (url: string) => {
      if (!url) return null;
      // Convert YouTube regular link to embed
      if (url.includes('youtube.com/watch?v=')) {
          return url.replace('watch?v=', 'embed/');
      }
      if (url.includes('youtu.be/')) {
          return url.replace('youtu.be/', 'www.youtube.com/embed/');
      }
      return url;
  }

  return (
    <div className={`min-h-screen font-sans selection:bg-sapphire-500/30 selection:text-white pb-20 pt-32 ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      {/* TUTORIAL VIEWER MODAL */}
      <Modal 
        isOpen={!!selectedTutorial} 
        onClose={() => setSelectedTutorial(null)}
        title={selectedTutorial?.category || "Tutorial"}
        size="2xl"
        variant="default"
        theme={isDark ? 'dark' : 'light'}
      >
        {selectedTutorial && (
            <div className="flex flex-col gap-6" dir="rtl">
                
                {/* Video or Image Header */}
                <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-black relative group">
                    {selectedTutorial.videoUrl ? (
                        <iframe 
                            src={getEmbedUrl(selectedTutorial.videoUrl) || ""} 
                            className="w-full h-full" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                        ></iframe>
                    ) : (
                        <>
                            <img 
                              src={selectedTutorial.image} 
                              alt={selectedTutorial.title} 
                              className="w-full h-full object-cover opacity-80" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                            <div className="absolute bottom-6 right-6">
                                <span className="px-3 py-1 bg-sapphire-600/90 backdrop-blur-md rounded-lg text-xs font-bold text-white shadow-lg mb-2 inline-block">
                                    {selectedTutorial.category}
                                </span>
                                <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">{selectedTutorial.title}</h2>
                            </div>
                        </>
                    )}
                </div>

                {/* Info Bar */}
                <div className={`flex flex-wrap gap-4 text-sm border-b pb-6 ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                    <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 font-bold ${getDifficultyColor(selectedTutorial.difficulty)}`}>
                        <BarChart size={14} />
                        <span>{selectedTutorial.difficulty}</span>
                    </div>
                    <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 font-bold ${isDark ? 'border-white/10 bg-white/5 text-gray-300' : 'border-slate-200 bg-slate-100 text-slate-700'}`}>
                        <Clock size={14} />
                        <span>{selectedTutorial.duration}</span>
                    </div>
                    {selectedTutorial.videoUrl && (
                        <div className="px-3 py-1.5 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-500 flex items-center gap-2 font-bold">
                            <MonitorPlay size={14} />
                            <span>فيديو</span>
                        </div>
                    )}
                </div>

                {/* Content Body */}
                <div className="space-y-6">
                    <div>
                        <h3 className={`font-bold text-lg mb-2 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                             <BookOpen size={18} className="text-sapphire-500" />
                             المقدمة
                        </h3>
                        <p className={`leading-relaxed text-lg ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
                            {selectedTutorial.content}
                        </p>
                    </div>

                    {selectedTutorial.steps && selectedTutorial.steps.length > 0 && (
                        <div className={`rounded-xl p-6 border ${isDark ? 'bg-[#121217] border-white/5' : 'bg-slate-100 border-slate-200'}`}>
                             <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                 <CheckCircle2 size={18} className="text-emerald-500" />
                                 الخطوات العملية
                             </h3>
                             <ul className="space-y-4">
                                {selectedTutorial.steps.map((step, idx) => (
                                    <li key={idx} className="flex gap-4">
                                        <div className="w-6 h-6 rounded-full bg-sapphire-500/10 text-sapphire-500 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 border border-sapphire-500/20">
                                            {idx + 1}
                                        </div>
                                        <p className={isDark ? 'text-gray-300' : 'text-slate-700'}>{step}</p>
                                    </li>
                                ))}
                             </ul>
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className={`mt-4 pt-6 border-t flex justify-between items-center ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                    <span className="text-gray-500 text-sm">هل كان هذا الشرح مفيداً؟</span>
                    <button className={`px-6 py-2 font-bold rounded-lg transition-colors ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                        نعم، شكراً
                    </button>
                </div>

            </div>
        )}
      </Modal>

      {/* BACKGROUND FX (Dark only) */}
      {isDark && (
          <div className="fixed inset-0 pointer-events-none">
              <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-[#0f172a] to-transparent opacity-30"></div>
              <div className="absolute top-20 left-0 w-[500px] h-[500px] bg-purple-900/5 rounded-full blur-[120px]"></div>
          </div>
      )}

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-16">
            <div className="flex flex-col gap-2">
                <span className="text-sapphire-500 font-bold tracking-widest text-xs uppercase font-eng flex items-center gap-2">
                    <GraduationCap size={16} /> Academy
                </span>
                <EditableText path="tutorials.title" as="h1" className={`text-4xl md:text-5xl font-bold font-eng tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`} />
                <EditableText path="tutorials.subtitle" as="p" className={`max-w-lg mt-2 text-lg ${isDark ? 'text-gray-400' : 'text-slate-600'}`} dir="rtl" />
            </div>

            {/* Search Bar */}
            <div className="relative group w-full md:w-auto">
                <input 
                    type="text" 
                    placeholder="ابحث عن شرح..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full md:w-80 border rounded-2xl py-3 pl-10 pr-4 text-sm focus:border-sapphire-500/50 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] focus:outline-none transition-all font-medium text-right ${isDark ? 'bg-[#121217] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                    dir="rtl"
                />
                <Search size={18} className="absolute left-3 top-3.5 text-gray-500 group-focus-within:text-sapphire-500 transition-colors" />
            </div>
        </div>

        {/* --- FEATURED CARD (HERO) --- */}
        {featuredTutorial && activeFilter === 'الكل' && !searchQuery && (
            <button 
                onClick={() => setSelectedTutorial(featuredTutorial)}
                className={`w-full mb-16 group relative rounded-[2.5rem] overflow-hidden border transition-all duration-500 text-left h-[400px] md:h-[450px] ${isDark ? 'bg-[#121212] border-white/5 hover:border-sapphire-500/30' : 'bg-white border-slate-200 hover:border-blue-400 shadow-xl'}`}
            >
                <div className="absolute inset-0">
                    <img 
                        src={featuredTutorial.image} 
                        alt="Featured" 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 filter brightness-[0.6] group-hover:brightness-[0.7]" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                </div>

                <div className="absolute inset-0 p-8 md:p-16 flex flex-col justify-end items-start z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="px-4 py-1.5 bg-sapphire-600 rounded-full text-white text-xs font-bold shadow-lg shadow-sapphire-600/20">
                            درس مميز
                        </span>
                        <div className="flex items-center gap-1.5 text-gray-300 text-sm font-bold bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                            <Clock size={14} /> {featuredTutorial.duration}
                        </div>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight max-w-3xl drop-shadow-2xl" dir="rtl">
                        {featuredTutorial.title}
                    </h2>

                    <p className="text-gray-300 text-lg md:text-xl max-w-2xl leading-relaxed mb-8 opacity-90" dir="rtl">
                        {featuredTutorial.excerpt}
                    </p>

                    <div className="flex items-center gap-3 group/btn bg-white text-black px-8 py-4 rounded-xl font-bold transition-all hover:bg-gray-200 hover:scale-105">
                        <Play size={20} className="fill-current" />
                        <span>ابدأ التعلم الآن</span>
                    </div>
                </div>
            </button>
        )}

        {/* --- FILTERS --- */}
        <div className="flex flex-wrap gap-3 mb-10" dir="rtl">
            <div className={`pl-4 ml-4 border-l flex items-center text-gray-500 ${isDark ? 'border-white/10' : 'border-slate-300'}`}>
                <Filter size={18} />
            </div>
            {filters.map((filter) => (
                <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 border ${
                        activeFilter === filter 
                        ? 'bg-sapphire-600 text-white border-sapphire-500 shadow-lg' 
                        : (isDark ? 'bg-[#121217] text-gray-400 border-white/5 hover:bg-white/5 hover:text-white' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-900')
                    }`}
                >
                    {filter}
                </button>
            ))}
        </div>

        {/* --- TUTORIALS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" dir="rtl">
            {filteredTutorials.map((tutorial, idx) => (
                <button 
                    key={tutorial.id}
                    onClick={() => setSelectedTutorial(tutorial)}
                    className={`group border rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-1 text-right flex flex-col h-full ${isDark ? 'bg-[#121217] border-white/5 hover:border-white/20' : 'bg-white border-slate-200 hover:border-blue-300 shadow-lg'}`}
                    style={{ animationDelay: `${idx * 100}ms` }}
                >
                    {/* Card Image */}
                    <div className="aspect-video relative overflow-hidden w-full">
                        <img 
                            src={tutorial.image} 
                            alt={tutorial.title} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 filter brightness-[0.9] group-hover:brightness-100" 
                        />
                        {tutorial.videoUrl && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 group-hover:scale-110 transition-transform">
                                    <Play size={20} className="fill-current ml-1" />
                                </div>
                            </div>
                        )}
                        <div className="absolute top-3 right-3">
                             <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold rounded-lg border border-white/10">
                                 {tutorial.category}
                             </span>
                        </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex flex-col flex-1">
                        <h3 className={`text-xl font-bold mb-3 group-hover:text-sapphire-500 transition-colors leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {tutorial.title}
                        </h3>
                        <p className={`text-sm leading-relaxed mb-6 line-clamp-2 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                            {tutorial.excerpt}
                        </p>

                        <div className={`mt-auto flex items-center justify-between border-t pt-4 ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                            <div className={`text-[10px] font-bold px-2 py-1 rounded border ${getDifficultyColor(tutorial.difficulty)} flex items-center gap-1`}>
                                <BarChart size={10} /> {tutorial.difficulty}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-bold">
                                <Clock size={12} /> {tutorial.duration}
                            </div>
                        </div>
                    </div>
                </button>
            ))}
        </div>

        {/* Empty State */}
        {filteredTutorials.length === 0 && (
            <div className="py-24 text-center">
                <ShieldQuestion size={48} className="mx-auto text-gray-500 mb-4" />
                <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>لا توجد شروحات</h3>
                <p className="text-gray-500">لم يتم العثور على شروحات تطابق بحثك.</p>
            </div>
        )}

      </div>
    </div>
  );
};

export default Tutorials;
