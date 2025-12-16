import React, { useEffect, useState, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import Home from './pages/Home';
import News from './pages/News';
import Tutorials from './pages/Tutorials';
import Jobs from './pages/Jobs';
import Quiz from './pages/Quiz';
import Rules from './pages/Rules';
import Support from './pages/Support';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Store from './pages/Store';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import { ContentProvider } from './context/ContentContext';
import { ThemeLanguageProvider, useThemeLang, HashRouter as Router, Routes, Route, Navigate, useLocation } from './context/ThemeLanguageContext';
import { api } from './services/api';
import { Loader2, AlertCircle, RefreshCw, Home as HomeIcon, Power, Wifi, WifiOff, ChevronRight, ShieldCheck, Lock, Ban } from 'lucide-react';

const AnimatedRoutes = () => {
  const location = useLocation();
  const { lang } = useThemeLang();
  
  return (
    <div key={location.pathname} className={`animate-fade-in-up`}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/tutorials" element={<Tutorials />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/support" element={<Support />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/store" element={<Store />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

const BlockedScreen = ({ status }: { status: 'suspended' | 'banned' }) => {
    const isBanned = status === 'banned';
    
    return (
        <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center p-6 text-center">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className={`relative z-10 max-w-lg w-full p-10 rounded-3xl border-2 ${isBanned ? 'bg-red-950/30 border-red-600' : 'bg-orange-950/30 border-orange-500'} backdrop-blur-xl shadow-[0_0_100px_rgba(0,0,0,0.8)]`}>
                <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 border-4 ${isBanned ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-orange-500/20 border-orange-500 text-orange-500'}`}>
                    {isBanned ? <Ban size={48} /> : <Lock size={48} />}
                </div>
                <h1 className="text-4xl font-black text-white uppercase mb-2 tracking-tighter">
                    {isBanned ? 'ACCOUNT BANNED' : 'ACCOUNT SUSPENDED'}
                </h1>
                <p className="text-gray-300 text-lg mb-8 font-medium">
                    {isBanned 
                        ? 'تم حظر حسابك نهائياً من الوصول إلى خدمات نيو بكسل.' 
                        : 'تم تعليق حسابك مؤقتاً. يرجى مراجعة الدعم الفني لمزيد من التفاصيل.'}
                </p>
                <div className="p-4 bg-black/50 rounded-xl border border-white/10 mb-8">
                    <div className="text-xs text-gray-500 font-mono uppercase tracking-widest mb-1">REFERENCE ID</div>
                    <div className="text-white font-mono font-bold">USR-{Math.floor(Math.random() * 1000000)}</div>
                </div>
                <button 
                    onClick={() => {
                        localStorage.removeItem('newpixel_current_user');
                        window.location.reload();
                    }}
                    className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all ${isBanned ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                >
                    تسجيل الخروج
                </button>
            </div>
        </div>
    );
};

const MainLayout = () => {
  const { theme, lang } = useThemeLang();
  const [blockedStatus, setBlockedStatus] = useState<'suspended' | 'banned' | null>(null);
  
  // Apply direction to body
  useEffect(() => {
      document.documentElement.dir = lang === 'AR' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang === 'AR' ? 'ar' : 'en';
  }, [lang]);

  // Check Block Status constantly
  useEffect(() => {
      const checkUserStatus = () => {
          const stored = localStorage.getItem('newpixel_current_user');
          if (stored) {
              try {
                  const user = JSON.parse(stored);
                  if (user.status === 'banned' || user.status === 'suspended') {
                      setBlockedStatus(user.status);
                  } else {
                      setBlockedStatus(null);
                  }
              } catch (e) { setBlockedStatus(null); }
          } else {
              setBlockedStatus(null);
          }
      };

      checkUserStatus();
      window.addEventListener('storage', checkUserStatus);
      window.addEventListener('auth-change', checkUserStatus);
      // Polling to ensure instant block
      const interval = setInterval(checkUserStatus, 1000);

      return () => {
          window.removeEventListener('storage', checkUserStatus);
          window.removeEventListener('auth-change', checkUserStatus);
          clearInterval(interval);
      }
  }, []);

  if (blockedStatus) {
      return <BlockedScreen status={blockedStatus} />;
  }

  return (
    <div className={`flex flex-col min-h-screen font-sans transition-colors duration-500 ease-in-out ${
        theme === 'DARK' 
        ? 'bg-bg-dark text-slate-200 selection:bg-sapphire-500 selection:text-white' 
        : 'bg-[#f0f2f5] text-slate-900 selection:bg-blue-400 selection:text-white'
    }`}>
      <Navbar />
      <main className="flex-grow">
        <AnimatedRoutes />
      </main>
      <Footer />
    </div>
  );
}

const AppContent = () => {
    const { addNotification } = useNotification();

    // AUTO LOGIN LOGIC FOR OFFLINE/DEMO MODE
    useEffect(() => {
        if (!localStorage.getItem('newpixel_current_user')) {
             const defaultUser = {
                id: 'auto-admin',
                username: 'System Owner',
                roleId: 'owner',
                status: 'active',
                avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
                joinedAt: new Date().toISOString()
            };
            localStorage.setItem('newpixel_current_user', JSON.stringify(defaultUser));
            console.log("Auto-login executed for demo/offline mode.");
            setTimeout(() => {
                window.dispatchEvent(new Event('auth-change'));
            }, 100);
        }
    }, []);

    return (
        <Router>
             <MainLayout />
        </Router>
    );
};

const AppProviders = ({ children }: { children?: React.ReactNode }) => {
  return (
      <ThemeLanguageProvider>
        <NotificationProvider>
            <ContentProvider>
                {children}
            </ContentProvider>
        </NotificationProvider>
      </ThemeLanguageProvider>
  );
};

const App = () => {
  return (
      <AppProviders>
          <AppContent />
      </AppProviders>
  );
};

export default App;