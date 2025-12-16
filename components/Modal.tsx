import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Terminal, ShieldCheck, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLanguageContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: 'default' | 'alert' | 'connect' | 'terminal';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  accentColor?: string;
  theme?: 'dark' | 'light';
}

export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  footer,
  variant = 'default',
  size = 'md',
  accentColor,
  theme = 'dark'
}) => {
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { lang } = useThemeLang(); // Get current language direction

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => {
          requestAnimationFrame(() => setIsVisible(true));
      });
      document.body.style.overflow = 'hidden';
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setMounted(false);
        document.body.style.overflow = 'unset';
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!mounted) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-3xl', // Increased for better form layout
    xl: 'max-w-5xl',
    '2xl': 'max-w-7xl',
  };

  const getVariantStyles = () => {
      const baseStyles = {
          borderColor: '',
          shadowColor: '',
          icon: null as React.ReactNode,
          iconBg: '',
          titleColor: ''
      };

      if (accentColor) {
          baseStyles.borderColor = accentColor;
          baseStyles.shadowColor = accentColor;
          baseStyles.icon = <Terminal size={24} style={{ color: accentColor }} />;
          return baseStyles;
      }

      switch (variant) {
          case 'alert':
              baseStyles.borderColor = '#ef4444';
              baseStyles.shadowColor = 'rgba(239, 68, 68, 0.4)';
              baseStyles.icon = <AlertTriangle size={24} className="text-red-500" />;
              baseStyles.iconBg = 'bg-red-500/10 border-red-500/20';
              baseStyles.titleColor = 'text-red-500';
              break;
          case 'connect':
              baseStyles.borderColor = '#10b981';
              baseStyles.shadowColor = 'rgba(16, 185, 129, 0.4)';
              baseStyles.icon = <ShieldCheck size={24} className="text-emerald-500" />;
              baseStyles.iconBg = 'bg-emerald-500/10 border-emerald-500/20';
              baseStyles.titleColor = 'text-emerald-500';
              break;
          case 'terminal':
              baseStyles.borderColor = '#eab308';
              baseStyles.shadowColor = 'rgba(234, 179, 8, 0.4)';
              baseStyles.icon = <Terminal size={24} className="text-yellow-500" />;
              baseStyles.iconBg = 'bg-yellow-500/10 border-yellow-500/20';
              baseStyles.titleColor = 'text-yellow-500';
              break;
          default:
              baseStyles.borderColor = '#3b82f6';
              baseStyles.shadowColor = 'rgba(59, 130, 246, 0.3)';
              baseStyles.icon = <Zap size={24} className="text-blue-500" />;
              baseStyles.iconBg = 'bg-blue-500/10 border-blue-500/20';
              baseStyles.titleColor = 'text-white';
              break;
      }
      return baseStyles;
  };

  const vStyle = getVariantStyles();
  const isDark = theme === 'dark' || variant === 'terminal';

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
      role="dialog" 
      aria-modal="true"
      dir={lang === 'AR' ? 'rtl' : 'ltr'} // Dynamic Direction
    >
      <div 
        className={`fixed inset-0 transition-all duration-300 ease-out ${isVisible ? 'opacity-100 backdrop-blur-md' : 'opacity-0 backdrop-blur-none'} bg-black/70`}
        onClick={onClose}
      />

      <div 
        className={`
          relative flex flex-col w-full max-h-[90vh]
          rounded-[32px] shadow-2xl
          transform transition-all duration-300 cubic-bezier(0.16, 1, 0.3, 1)
          overflow-hidden group border
          ${sizeClasses[size]}
          ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-8'}
          ${isDark ? 'bg-[#09090b] text-gray-200 border-white/10' : 'bg-white text-slate-800 border-slate-200'}
        `}
        style={{
            boxShadow: isVisible ? `0 0 0 1px rgba(255,255,255,0.05), 0 40px 80px -20px rgba(0,0,0,0.8), 0 0 60px -30px ${vStyle.shadowColor}` : 'none'
        }}
      >
        <div className="absolute inset-0 pointer-events-none opacity-[0.04] z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-current to-transparent opacity-70 z-20" style={{ color: vStyle.borderColor }}></div>

        {/* HEADER */}
        <div className={`relative shrink-0 px-8 py-6 flex items-center justify-between z-10 border-b ${isDark ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100 bg-slate-50/50'}`}>
            <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg ${vStyle.iconBg || (isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200')}`}>
                    {vStyle.icon}
                </div>
                <div>
                    <h2 className={`text-2xl font-black tracking-tight leading-none mb-1.5 ${vStyle.titleColor || (isDark ? 'text-white' : 'text-slate-900')}`}>
                        {title}
                    </h2>
                    {variant === 'terminal' && <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">SYSTEM_DIALOG // ID: {Math.floor(Math.random() * 9999)}</div>}
                </div>
            </div>

            <button 
                onClick={onClose}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${isDark ? 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10' : 'bg-slate-100 text-slate-400 hover:text-slate-900 hover:bg-slate-200'}`}
            >
                <X size={20} />
            </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 relative z-10">
            {children}
        </div>

        {/* FOOTER */}
        {footer && (
            <div className={`shrink-0 px-8 py-5 border-t flex justify-end gap-3 z-10 ${isDark ? 'border-white/5 bg-[#050505]' : 'border-slate-100 bg-slate-50'}`}>
                {footer}
            </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button 
            onClick={handleCopy}
            className={`
                group flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border
                ${copied 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                }
            `}
        >
            {copied ? (
                <><CheckCircle2 size={12} /> COPIED</>
            ) : (
                "COPY"
            )}
        </button>
    );
};