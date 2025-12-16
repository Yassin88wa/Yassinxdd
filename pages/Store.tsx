import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Crown, 
  Car, 
  Sword, 
  Package, 
  Gem, 
  Check, 
  ChevronRight,
  ExternalLink,
  Shield,
  CreditCard
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

// --- TYPES & DATA ---
interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  features: string[];
  popular?: boolean;
  color: string;
}

const PRODUCTS: Product[] = [
  {
    id: 'vip_gold',
    title: 'Gold VIP Membership',
    price: 25.00,
    category: 'VIP',
    image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=1000',
    features: ['راتب إضافي 5000$', 'سيارة حصرية (BMW M5)', 'أولوية في الطابور (Queue)', 'لون اسم مميز في الديسكورد'],
    popular: true,
    color: 'amber'
  },
  {
    id: 'vip_platinum',
    title: 'Platinum VIP',
    price: 50.00,
    category: 'VIP',
    image: 'https://images.unsplash.com/photo-1614680376408-81e91ffe3db7?q=80&w=1000',
    features: ['راتب إضافي 10000$', 'سيارتين حصريتين', 'أعلى أولوية (Queue Skip)', 'منزل مجاني', 'رقم هاتف مميز'],
    color: 'slate'
  },
  {
    id: 'starter_pack',
    title: 'Starter Bundle',
    price: 15.00,
    category: 'Bundles',
    image: 'https://images.unsplash.com/photo-1605218427306-022ba6c1bc2d?q=80&w=1000',
    features: ['50,000$ كاش', 'حقيبة ظهر كبيرة', 'سيارة بداية معدلة'],
    color: 'emerald'
  },
  {
    id: 'gang_pack',
    title: 'Gang Creation Tier 1',
    price: 100.00,
    category: 'Bundles',
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?q=80&w=1000',
    features: ['إنشاء عصابة رسمية', 'مقر خاص (Hood)', 'خزنة ومستودع', 'سيارة عصابة خاصة'],
    color: 'red'
  },
  {
    id: 'custom_car',
    title: 'Import Vehicle Token',
    price: 35.00,
    category: 'Vehicles',
    image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1000',
    features: ['إضافة سيارة من اختيارك', 'تعديل كامل مجاني', 'لوحة مميزة'],
    color: 'blue'
  },
  {
    id: 'weapon_skin',
    title: 'Gold Weapon Skin',
    price: 10.00,
    category: 'Weapons',
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?q=80&w=1000',
    features: ['سكن ذهبي للأسلحة', 'تأثير إطلاق نار مميز'],
    color: 'yellow'
  }
];

const Store: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [storeUrl, setStoreUrl] = useState('https://newpixel.tebex.io/');
  
  const { theme, t, lang } = useThemeLang();
  const isDark = theme === 'DARK';

  useEffect(() => {
      const loadSettings = async () => {
          const settings = await api.settings.get();
          if(settings && settings.storeUrl) setStoreUrl(settings.storeUrl);
      };
      loadSettings();
  }, []);

  const categories = [
    { id: 'All', icon: Package, label: t('الكل', 'All') },
    { id: 'VIP', icon: Crown, label: t('عضويات VIP', 'VIP Memberships') },
    { id: 'Vehicles', icon: Car, label: t('سيارات', 'Vehicles') },
    { id: 'Bundles', icon: Package, label: t('حزم', 'Bundles') },
    { id: 'Weapons', icon: Sword, label: t('أسلحة', 'Weapons') },
  ];

  const filteredProducts = activeCategory === 'All' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === activeCategory);

  const getColorClasses = (color: string) => {
      switch(color) {
          case 'amber': return 'from-amber-400 to-yellow-600 shadow-amber-500/20 border-amber-500/50';
          case 'slate': return 'from-slate-300 to-slate-500 shadow-slate-500/20 border-slate-400/50';
          case 'emerald': return 'from-emerald-400 to-green-600 shadow-emerald-500/20 border-emerald-500/50';
          case 'red': return 'from-red-500 to-rose-700 shadow-red-500/20 border-red-500/50';
          case 'blue': return 'from-blue-400 to-indigo-600 shadow-blue-500/20 border-blue-500/50';
          default: return 'from-gray-400 to-gray-600 shadow-gray-500/20 border-white/20';
      }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#050505]' : 'bg-slate-50'} font-sans pb-20 pt-32`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      
      {/* PURCHASE MODAL */}
      <Modal 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)}
        title={t("إتمام الشراء", "CHECKOUT")}
        size="lg"
        variant="default"
        accentColor="#EAB308"
        theme={isDark ? 'dark' : 'light'}
      >
        {selectedProduct && (
            <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden relative border border-white/10">
                    <img src={selectedProduct.image} alt={selectedProduct.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 right-4">
                        <span className="text-3xl font-black text-white font-eng">{selectedProduct.price}$</span>
                    </div>
                </div>

                <div className="w-full md:w-1/2 flex flex-col">
                    <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-4`}>{selectedProduct.title}</h2>
                    <div className="space-y-3 mb-6">
                        {selectedProduct.features.map((feat, i) => (
                            <div key={i} className={`flex items-center gap-3 text-sm p-3 rounded-lg border ${isDark ? 'text-gray-300 bg-white/5 border-white/5' : 'text-slate-700 bg-slate-100 border-slate-200'}`}>
                                <Check size={16} className="text-emerald-500 shrink-0" />
                                {feat}
                            </div>
                        ))}
                    </div>

                    <div className={`mt-auto pt-6 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                        <p className="text-xs text-gray-500 mb-4 text-center">{t("سيتم تحويلك إلى صفحة الدفع الآمنة (Tebex)", "Redirecting to secure payment via Tebex")}</p>
                        <a 
                            href={storeUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="w-full h-14 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(234,179,8,0.3)] hover:shadow-[0_0_50px_rgba(234,179,8,0.5)] transition-all transform hover:-translate-y-1"
                        >
                            <CreditCard size={20} />
                            {t("إتمام الشراء", "Complete Purchase")}
                        </a>
                    </div>
                </div>
            </div>
        )}
      </Modal>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center mb-20 animate-fade-in-up">
            <div className="mb-6 relative group cursor-default">
                 <div className="absolute inset-0 bg-yellow-500/20 blur-[50px] rounded-full group-hover:bg-yellow-500/30 transition-all duration-1000"></div>
                 <div className={`relative w-24 h-24 ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200'} border rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-500`}>
                     <Gem size={40} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
                 </div>
            </div>

            <h1 className={`text-5xl md:text-7xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng tracking-tighter uppercase mb-6`}>
                Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-600">Store</span>
            </h1>
            
            <p className={`max-w-2xl ${isDark ? 'text-gray-400' : 'text-slate-600'} text-lg md:text-xl leading-relaxed`}>
                {t("ادعم السيرفر واحصل على مميزات حصرية. جميع العائدات تذهب لتطوير وصيانة السيرفر لضمان أفضل تجربة لعب.", "Support the server and get exclusive perks. All proceeds go towards server development and maintenance.")}
            </p>
        </div>

        {/* --- CATEGORY TABS --- */}
        <div className="flex flex-wrap justify-center gap-4 mb-16">
            {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all duration-300 border ${
                            activeCategory === cat.id 
                            ? (isDark ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-slate-900 text-white border-slate-900 shadow-xl') 
                            : (isDark ? 'bg-[#121212] text-gray-400 border-white/5 hover:bg-white/5 hover:text-white' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-900')
                        }`}
                    >
                        <Icon size={18} />
                        {cat.label}
                    </button>
                )
            })}
        </div>

        {/* --- PRODUCTS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, idx) => (
                <div 
                    key={product.id}
                    className="group relative h-[500px] perspective-1000"
                    style={{ animationDelay: `${idx * 100}ms` }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-[2rem] transform group-hover:scale-105 transition-transform duration-500"></div>
                    
                    {/* Card Container */}
                    <div className={`relative h-full ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200 shadow-xl'} border rounded-[2rem] overflow-hidden flex flex-col hover:border-white/20 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl`}>
                        
                        {/* Popular Tag */}
                        {product.popular && (
                            <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-gradient-to-r from-yellow-500 to-amber-600 text-black text-xs font-black uppercase tracking-widest rounded-lg shadow-lg">
                                {t("الأكثر مبيعاً", "BEST SELLER")}
                            </div>
                        )}

                        {/* Image */}
                        <div className="relative h-1/2 overflow-hidden">
                            <div className={`absolute inset-0 bg-gradient-to-b ${getColorClasses(product.color)} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
                            <img 
                                src={product.image} 
                                alt={product.title} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 filter brightness-[0.7] group-hover:brightness-100" 
                            />
                            <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#0a0a0a]' : 'from-white'} via-transparent to-transparent`}></div>
                            
                            {/* Price Floating */}
                            <div className="absolute bottom-6 left-6 z-20">
                                <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-eng drop-shadow-lg flex items-start gap-1`}>
                                    <span className="text-sm mt-1 text-gray-400">$</span>
                                    {product.price}
                                </div>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="flex-1 p-6 md:p-8 flex flex-col relative">
                            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-4 group-hover:text-yellow-400 transition-colors`}>
                                {product.title}
                            </h3>

                            <div className="space-y-2 mb-6">
                                {product.features.slice(0, 3).map((feat, i) => (
                                    <div key={i} className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full bg-${product.color}-500 shrink-0`}></div>
                                        {feat}
                                    </div>
                                ))}
                            </div>

                            <button 
                                onClick={() => setSelectedProduct(product)}
                                className={`mt-auto w-full py-4 ${isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white hover:text-black' : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-900 hover:text-white'} border font-bold rounded-xl transition-all flex items-center justify-center gap-2 group/btn`}
                            >
                                <ShoppingCart size={18} />
                                <span>{t("شراء الآن", "Buy Now")}</span>
                                <ChevronRight size={16} className={`rotate-180 opacity-0 group-hover/btn:opacity-100 ${lang === 'AR' ? '-translate-x-2 group-hover/btn:translate-x-0' : 'translate-x-2 group-hover/btn:translate-x-0'} transition-all`} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        <div className={`mt-20 p-8 rounded-3xl ${isDark ? 'bg-gradient-to-r from-[#0f172a] to-[#1e293b] border-white/5' : 'bg-slate-900 text-white'} border flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden`}>
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
             
             <div className="relative z-10 flex items-center gap-6">
                 <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                     <Shield size={32} />
                 </div>
                 <div className="text-right">
                     <h3 className="text-xl font-bold text-white mb-1">{t("دفع آمن ومضمون 100%", "100% Secure Payment")}</h3>
                     <p className="text-gray-400 text-sm">{t("يتم معالجة جميع المدفوعات عبر بوابة Tebex الرسمية والمعتمدة من FiveM.", "All payments are processed via the official FiveM verified Tebex gateway.")}</p>
                 </div>
             </div>

             <a 
                href={storeUrl}
                target="_blank"
                rel="noreferrer"
                className="relative z-10 px-8 py-4 bg-white text-black font-bold rounded-xl hover:scale-105 transition-transform flex items-center gap-2"
             >
                 {t("زيارة المتجر الكامل", "Visit Full Store")} <ExternalLink size={16} />
             </a>
        </div>

      </div>
    </div>
  );
};

export default Store;