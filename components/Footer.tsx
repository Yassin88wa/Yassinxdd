import React, { useEffect, useState } from 'react';
import { Twitter, Instagram, Youtube, MessageCircle, ExternalLink } from 'lucide-react';
import { Link, useLocation } from '../context/ThemeLanguageContext';
import { DEFAULT_LOGO } from '../constants';

const TikTokIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93v6.16c0 2.52-1.12 4.87-2.97 6.37-1.48 1.2-3.32 1.83-5.21 1.77-2.6-.02-5.03-1.26-6.57-3.36-1.76-2.43-1.57-5.83.47-8.03 1.76-1.9 4.46-2.5 6.95-1.56v4.29c-1.2-.69-2.73-.55-3.8.36-.97.83-1.22 2.27-.61 3.39.63 1.15 1.99 1.73 3.23 1.39 1.19-.33 1.99-1.46 1.99-2.71V6.95c-1.45.02-2.9.01-4.35.01V3.03c1.47 0 2.93-.01 4.4.01.27-1.02.22-2.07.22-3.02z" />
    </svg>
);

export const Footer = () => {
  const [content, setContent] = useState({
      description: 'مجتمع نيو بكسل هو الخيار الأول للاعبين العرب في فايف إم. نقدم تجربة لعب واقعية، سكربتات حصرية، وبيئة آمنة وعادلة للجميع.',
      rights: '© 2026 NewPixel Community. All rights reserved.'
  });
  // Updated Logo
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  const [storeUrl, setStoreUrl] = useState('https://newpixel.tebex.io/');
  const [discordUrl, setDiscordUrl] = useState('https://discord.gg/ncly');
  const location = useLocation();

  useEffect(() => {
      const updateData = () => {
          const savedContent = localStorage.getItem('newpixel_content');
          if (savedContent) {
              const parsed = JSON.parse(savedContent);
              if (parsed.footer) setContent(prev => ({...prev, ...parsed.footer}));
          }
          
          const settings = JSON.parse(localStorage.getItem('newpixel_settings') || '{}');
          if (settings.logo) setLogo(settings.logo);
          if (settings.storeUrl) setStoreUrl(settings.storeUrl);
          if (settings.discordUrl) setDiscordUrl(settings.discordUrl);
      };

      updateData();
      window.addEventListener('storage', updateData);
      return () => window.removeEventListener('storage', updateData);
  }, []);

  if (location.pathname.startsWith('/admin') || location.pathname === '/login') {
      return null;
  }

  return (
    <footer className="bg-[#050608] border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
             <div className="flex items-center gap-2 mb-6">
                <img src={logo} alt="NewPixel Logo" className="w-10 h-10 object-contain" />
                <span className="text-2xl font-bold text-white tracking-wide">NEWPIXEL</span>
             </div>
             <p className="text-gray-400 leading-relaxed max-w-md">
               {content.description}
             </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-lg mb-6">روابط سريعة</h4>
            <ul className="space-y-4">
              <li><Link to="/rules" className="text-gray-400 hover:text-respect-blue transition-colors">القوانين العامة</Link></li>
              <li><Link to="/jobs" className="text-gray-400 hover:text-respect-blue transition-colors">الوظائف</Link></li>
              <li><Link to="/support" className="text-gray-400 hover:text-respect-blue transition-colors">الدعم الفني</Link></li>
              <li>
                  <a 
                    href={storeUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-gray-400 hover:text-respect-blue transition-colors flex items-center gap-1"
                  >
                      المتجر <ExternalLink size={12} />
                  </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-lg mb-6">تواصل معنا</h4>
            <div className="flex gap-4 flex-wrap">
               <a href={discordUrl} target="_blank" rel="noreferrer" className="group w-10 h-10 rounded-full bg-[#5865F2]/10 border border-[#5865F2]/20 flex items-center justify-center text-[#5865F2] hover:bg-[#5865F2] hover:text-white transition-all shadow-[0_0_15px_rgba(88,101,242,0.1)] hover:shadow-[0_0_20px_rgba(88,101,242,0.4)]">
                 <MessageCircle size={20} className="group-hover:scale-110 transition-transform" />
               </a>
               <a href="#" className="group w-10 h-10 rounded-full bg-[#1DA1F2]/10 border border-[#1DA1F2]/20 flex items-center justify-center text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white transition-all shadow-[0_0_15px_rgba(29,161,242,0.1)] hover:shadow-[0_0_20px_rgba(29,161,242,0.4)]">
                 <Twitter size={20} className="group-hover:scale-110 transition-transform" />
               </a>
               <a href="#" className="group w-10 h-10 rounded-full bg-[#E1306C]/10 border border-[#E1306C]/20 flex items-center justify-center text-[#E1306C] hover:bg-[#E1306C] hover:text-white transition-all shadow-[0_0_15px_rgba(225,48,108,0.1)] hover:shadow-[0_0_20px_rgba(225,48,108,0.4)]">
                 <Instagram size={20} className="group-hover:scale-110 transition-transform" />
               </a>
               <a href="#" className="group w-10 h-10 rounded-full bg-[#FF0000]/10 border border-[#FF0000]/20 flex items-center justify-center text-[#FF0000] hover:bg-[#FF0000] hover:text-white transition-all shadow-[0_0_15px_rgba(255,0,0,0.1)] hover:shadow-[0_0_20px_rgba(255,0,0,0.4)]">
                 <Youtube size={20} className="group-hover:scale-110 transition-transform" />
               </a>
               <a href="#" className="group w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]">
                 <TikTokIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 text-center text-gray-600 text-sm">
          <p>{content.rights}</p>
        </div>
      </div>
    </footer>
  );
};