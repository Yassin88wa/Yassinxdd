import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Lang = 'AR' | 'EN';
type Theme = 'DARK' | 'LIGHT';

interface ThemeLanguageContextType {
  lang: Lang;
  theme: Theme;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (ar: string, en: string) => string;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

export const ThemeLanguageProvider: React.FC<{ children?: ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>('AR');
  const [theme, setTheme] = useState<Theme>('DARK');

  useEffect(() => {
    // Load saved settings
    const savedLang = localStorage.getItem('newpixel_lang') as Lang;
    const savedTheme = localStorage.getItem('newpixel_theme') as Theme;
    
    if (savedLang) setLang(savedLang);
    if (savedTheme) setTheme(savedTheme);

    // Apply theme class to HTML body
    if (savedTheme === 'LIGHT') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'AR' ? 'EN' : 'AR';
    setLang(newLang);
    localStorage.setItem('newpixel_lang', newLang);
    // Update dir attribute
    document.documentElement.dir = newLang === 'AR' ? 'rtl' : 'ltr';
  };

  const toggleTheme = () => {
    const newTheme = theme === 'DARK' ? 'LIGHT' : 'DARK';
    setTheme(newTheme);
    localStorage.setItem('newpixel_theme', newTheme);
    
    if (newTheme === 'LIGHT') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  };

  const t = (ar: string, en: string) => {
    return lang === 'AR' ? ar : en;
  };

  return (
    <ThemeLanguageContext.Provider value={{ lang, theme, toggleLang, toggleTheme, t }}>
      {children}
    </ThemeLanguageContext.Provider>
  );
};

export const useThemeLang = () => {
  const context = useContext(ThemeLanguageContext);
  if (!context) {
    throw new Error('useThemeLang must be used within a ThemeLanguageProvider');
  }
  return context;
};

// --- CUSTOM ROUTER IMPLEMENTATION ---

const RouterContext = createContext<any>(null);

export const HashRouter = ({ children }: { children?: ReactNode }) => {
    // Initialize path from hash, ensuring it starts with / if empty
    const getHashPath = () => {
        let h = window.location.hash;
        
        // If empty, return root
        if (!h) return '/';
        
        // Remove the leading #
        h = h.substring(1);
        
        // Ignore auth tokens if they somehow slip through (Gatekeeper in App.tsx should catch this, but safety first)
        if (h.includes('access_token=')) return '/';
        
        // If it was just # or empty after strip
        if (!h) return '/';
        
        // Ensure it starts with /
        return h.startsWith('/') ? h : '/' + h;
    };

    const [path, setPath] = useState(getHashPath());

    useEffect(() => {
        const handleHashChange = () => {
            const newPath = getHashPath();
            console.log("Route changed to:", newPath);
            setPath(newPath);
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const navigate = (to: string, options?: { replace?: boolean }) => {
        // Ensure path starts with /
        const safeTo = to.startsWith('/') ? to : '/' + to;
        
        if (options?.replace) {
            window.location.replace('#' + safeTo);
        } else {
            window.location.hash = safeTo;
        }
    };

    return (
        <RouterContext.Provider value={{ path, navigate }}>
            {children}
        </RouterContext.Provider>
    );
};

export const useNavigate = () => {
    const ctx = useContext(RouterContext);
    return ctx ? ctx.navigate : () => {};
};

export const useLocation = () => {
    const ctx = useContext(RouterContext);
    return { pathname: ctx ? ctx.path : '/' };
};

export const Link = ({ to, children, className, onClick, ...props }: any) => {
    const ctx = useContext(RouterContext);
    const isExternal = to.startsWith('http');
    
    return (
        <a 
            href={isExternal ? to : `#${to.startsWith('/') ? to : '/' + to}`} 
            className={className}
            onClick={(e) => {
                if (onClick) onClick(e);
                if (!isExternal && ctx) {
                    e.preventDefault();
                    ctx.navigate(to);
                }
            }}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noreferrer' : undefined}
            {...props}
        >
            {children}
        </a>
    );
};

export const Navigate = ({ to, replace }: { to: string, replace?: boolean }) => {
    const ctx = useContext(RouterContext);
    useEffect(() => {
        if(ctx) ctx.navigate(to, { replace });
    }, [ctx, to, replace]);
    return null;
}

export const Routes = ({ children, location }: any) => {
    const ctx = useLocation();
    // Normalize pathname to always have trailing slash for comparison or exact match
    const pathname = location ? location.pathname : ctx.pathname;
    
    let match = null;
    
    React.Children.forEach(children, (child) => {
        if (match) return;
        if (React.isValidElement(child)) {
             const props: any = child.props;
             
             // Normalize both paths for comparison (handle trailing slashes)
             // We strip trailing slashes for consistency: /news/ -> /news
             const currentPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, "");
             const routePath = props.path === '/' ? '/' : props.path.replace(/\/+$/, "");

             if (routePath === currentPath) {
                 match = props.element;
             } else if (props.path === '*' && !match) {
                 // Only match wildcard if no other match found yet
                 match = props.element;
             }
        }
    });
    
    return match;
};

export const Route = ({ element }: any) => {
    return element;
};