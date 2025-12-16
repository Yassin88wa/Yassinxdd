
import React, { useState, useEffect } from 'react';
import { Scale, ShieldAlert, BookOpen, AlertTriangle, Search, Gavel } from 'lucide-react';
import { EditableText } from '../context/ContentContext';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

const Rules: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  
  const { theme, lang } = useThemeLang();
  const isDark = theme === 'DARK';

  useEffect(() => {
      const fetchRules = async () => {
          const rules = await api.rules.getAll();
          const grouped = [
              { id: 'general', title: 'القوانين العامة', icon: Scale, color: 'text-blue-400', rules: rules.filter((r: any) => !r.category || r.category === 'general') },
              { id: 'roleplay', title: 'الرول بلاي', icon: BookOpen, color: 'text-emerald-400', rules: rules.filter((r: any) => r.category === 'roleplay') },
              { id: 'illegal', title: 'الإجرام', icon: ShieldAlert, color: 'text-red-400', rules: rules.filter((r: any) => r.category === 'illegal') }
          ].filter(c => c.rules.length > 0);
          setCategories(grouped);
      };
      fetchRules();
  }, []);

  const handleCategoryClick = (id: string) => {
    setActiveCategory(id);
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredCategories = categories.map(cat => ({
      ...cat,
      rules: cat.rules.filter((r: any) => 
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          r.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
  })).filter(cat => cat.rules.length > 0);

  return (
    <div className={`min-h-screen font-sans selection:bg-blue-500/30 selection:text-white pb-20 pt-32 ${isDark ? 'bg-[#050505]' : 'bg-slate-50'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center text-center mb-20 animate-fade-in-up">
            <h1 className={`text-5xl md:text-7xl font-black font-eng tracking-tighter uppercase mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                City <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Laws</span>
            </h1>
            <EditableText path="rules.subtitle" as="p" className={`max-w-2xl text-lg md:text-xl leading-relaxed ${isDark ? 'text-gray-400' : 'text-slate-600'}`} dir="rtl" />
        </div>

        <div className="flex flex-col lg:flex-row gap-12 items-start" dir="rtl">
            <aside className="hidden lg:block w-72 sticky top-32 space-y-2">
                <div className="relative group mb-6">
                    <input 
                        type="text" 
                        placeholder="ابحث في القوانين..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full border rounded-xl py-3 pr-10 pl-4 text-sm focus:outline-none ${isDark ? 'bg-[#121217] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                    />
                    <Search size={16} className="absolute right-3 top-3.5 text-gray-500" />
                </div>

                <div className={`backdrop-blur-md rounded-2xl border p-2 shadow-xl ${isDark ? 'bg-[#0a0a0a]/50 border-white/5' : 'bg-white border-slate-200'}`}>
                    {categories.map((category) => {
                        const Icon = category.icon;
                        const isActive = activeCategory === category.id;
                        return (
                            <button
                                key={category.id}
                                onClick={() => handleCategoryClick(category.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                                    isActive 
                                    ? (isDark ? 'bg-white text-black font-bold shadow-lg' : 'bg-slate-900 text-white font-bold shadow-lg') 
                                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-600'
                                }`}
                            >
                                <Icon size={18} className={`${isActive ? 'text-current' : category.color}`} />
                                <span className="text-sm">{category.title}</span>
                            </button>
                        );
                    })}
                </div>
            </aside>

            <div className="flex-1 w-full space-y-12">
                {filteredCategories.map((category) => {
                    const CategoryIcon = category.icon;
                    return (
                        <div key={category.id} id={category.id} className="scroll-mt-32">
                            <div className={`flex items-center gap-4 mb-6 pb-4 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-100 border-slate-200'} ${category.color}`}>
                                    <CategoryIcon size={20} />
                                </div>
                                <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{category.title}</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {category.rules.map((rule: any) => (
                                    <div 
                                        key={rule.id}
                                        className={`
                                            group relative p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1
                                            ${rule.dangerous 
                                                ? 'bg-red-900/10 border-red-500/50 hover:border-red-500 hover:bg-red-900/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                                                : (isDark ? 'bg-[#0a0a0a] border-white/5 hover:border-white/20 hover:bg-[#121212]' : 'bg-white border-slate-200 hover:border-blue-400 shadow-sm')
                                            }
                                        `}
                                    >
                                        {rule.dangerous && (
                                            <div className="absolute top-4 left-4 flex gap-2">
                                                <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded animate-pulse">خطر</span>
                                                <AlertTriangle size={16} className="text-red-500" />
                                            </div>
                                        )}

                                        <div className="flex items-start gap-3 mb-3">
                                            <div className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${rule.dangerous ? 'bg-red-500' : 'bg-gray-500'}`}></div>
                                            <h3 className={`text-lg font-bold ${rule.dangerous ? 'text-red-100' : (isDark ? 'text-gray-200 group-hover:text-white' : 'text-slate-800 group-hover:text-slate-900')}`}>
                                                {rule.title}
                                            </h3>
                                        </div>
                                        
                                        <p className={`text-sm leading-relaxed ${rule.dangerous ? 'text-red-200/70' : (isDark ? 'text-gray-400 group-hover:text-gray-300' : 'text-slate-600 group-hover:text-slate-800')}`}>
                                            {rule.description}
                                        </p>

                                        {rule.penalty && (
                                            <div className={`mt-4 pt-4 border-t flex items-center gap-2 ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                                                <Gavel size={14} className="text-red-400" />
                                                <span className="text-xs text-red-400 font-bold">العقوبة: {rule.penalty}</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Rules;
