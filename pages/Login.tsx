import React, { useState } from 'react';
import { Loader2, Lock, Fingerprint, AlertCircle } from 'lucide-react';
import { EditableText } from '../context/ContentContext';

const DISCORD_CLIENT_ID = "1440998213455970354";

const Login = () => {
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [logo, setLogo] = useState('https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&');

  const handleDiscordLogin = () => {
      setIsDiscordLoading(true);
      setErrorMsg(null);
      
      // Dynamic Redirect URI based on where the app is running
      // This strips any hash or query params to get the pure base URL
      const currentBase = window.location.href.split('#')[0].split('?')[0];
      // Ensure no trailing slash
      const redirectBase = currentBase.endsWith('/') ? currentBase.slice(0, -1) : currentBase;
      
      const scope = encodeURIComponent('identify email');
      const redirectUri = encodeURIComponent(redirectBase); 
      
      const url = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}`;
      window.location.href = url;
  };

  const DiscordIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/>
    </svg>
  );

  const TechBackground = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none bg-[#050505]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-blue-500/5 rounded-full blur-[150px] opacity-20 animate-pulse-slow"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full animate-spin-slow opacity-30"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-dashed border-white/10 rounded-full animate-reverse-spin opacity-40"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_90%)]"></div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-black flex items-center justify-center relative overflow-hidden font-sans selection:bg-white/20 selection:text-white" dir="rtl">
        
        <TechBackground />

        <div className={`relative z-20 flex items-center transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)] transform opacity-100 gap-0`}>
            
            {/* Left Clamp */}
            <div className="hidden md:flex h-[500px] w-12 bg-[#0a0a0a] border border-white/10 rounded-r-none rounded-2xl relative flex-col justify-between py-8 items-center shadow-2xl z-20">
                <div className="w-[1px] h-full absolute right-0 top-0 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                <div className="flex flex-col gap-2">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_#ef4444]"></div>
                    <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
                </div>
                <div className="flex flex-col items-center gap-4 opacity-30">
                    <div className="text-[10px] font-mono rotate-90 whitespace-nowrap text-white tracking-widest">SECURE_CLAMP_L</div>
                    <div className="w-px h-16 bg-white/50"></div>
                </div>
                <div className="w-6 h-1 rounded-full bg-white/10"></div>
            </div>

            {/* Center Module */}
            <div className="relative bg-[#080808]/90 backdrop-blur-3xl border-y border-white/10 w-[90vw] max-w-[480px] h-[580px] flex flex-col items-center text-center shadow-[0_0_100px_rgba(0,0,0,1)] overflow-hidden group rounded-3xl md:rounded-none z-10">
                
                <div className="absolute inset-0 border-x border-white/5 pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

                <div className="flex-1 w-full flex flex-col items-center justify-center p-8 md:p-12 relative z-10">
                    
                    <div className="flex items-center justify-between w-full mb-10 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                        <span className="flex items-center gap-1"><Lock size={10} /> ENCRYPTED</span>
                        <span>SYS.ID: 884-X</span>
                    </div>

                    <div className="relative mb-12 group/logo cursor-default">
                        <div className="absolute -inset-10 bg-white/5 rounded-full blur-2xl group-hover/logo:bg-white/10 transition-all duration-700"></div>
                        <div className="relative w-36 h-36 flex items-center justify-center border border-white/10 rounded-full bg-black/50 backdrop-blur-md shadow-2xl">
                            <div className="absolute inset-0 rounded-full overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-[2px] bg-white/30 animate-scan-line shadow-[0_0_10px_white]"></div>
                            </div>
                            
                            <img 
                                src={logo} 
                                alt="Logo" 
                                className="w-20 h-20 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" 
                            />
                        </div>
                    </div>

                    <div className="space-y-3 mb-10">
                        <EditableText path="auth.loginSubtitle" className="text-sm font-bold text-gray-400 uppercase tracking-[0.4em] block" />
                        <h1 className="text-5xl font-black text-white tracking-tighter drop-shadow-xl relative inline-block">
                            <EditableText path="auth.loginTitle" />
                            <span className="absolute -top-2 -right-2 w-2 h-2 bg-white rounded-full animate-ping"></span>
                        </h1>
                    </div>
                    
                    {errorMsg && (
                        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-xs text-red-400 font-bold max-w-xs mx-auto">
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <button
                        onClick={handleDiscordLogin}
                        disabled={isDiscordLoading}
                        className="group/btn relative w-full h-16 bg-white text-black font-black text-lg rounded-xl overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.3)] transition-all duration-300 hover:scale-[1.02] flex items-center justify-between px-1"
                    >
                        <div className="absolute inset-0 bg-[#e2e2e2] group-hover/btn:bg-white transition-colors"></div>
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
                        
                        <div className="relative z-10 w-14 h-14 bg-black/5 rounded-lg flex items-center justify-center text-black/50 group-hover/btn:text-black transition-colors">
                            {isDiscordLoading ? <Loader2 className="animate-spin" size={24} /> : <DiscordIcon className="w-6 h-6" />}
                        </div>

                        <div className="relative z-10 flex-1 text-center pr-4">
                            <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest group-hover/btn:text-gray-800"><EditableText path="auth.authenticate" /></span>
                            <span className="block text-xl tracking-tight leading-none"><EditableText path="auth.discordButton" /></span>
                        </div>

                        <div className="relative z-10 w-14 h-14 border-l border-black/5 flex items-center justify-center">
                            <Fingerprint size={24} className="text-black/30 group-hover/btn:text-black/80 transition-colors animate-pulse" />
                        </div>
                    </button>

                </div>

                <div className="w-full bg-[#050505] p-3 border-t border-white/5 flex justify-between items-center text-[9px] font-mono text-gray-600 uppercase tracking-widest">
                    <span>STATUS: ONLINE</span>
                    <span>V.4.2.0</span>
                </div>
            </div>

            {/* Right Clamp */}
            <div className="hidden md:flex h-[500px] w-12 bg-[#0a0a0a] border border-white/10 rounded-l-none rounded-2xl relative flex-col justify-between py-8 items-center shadow-2xl z-20">
                <div className="w-[1px] h-full absolute left-0 top-0 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                <div className="w-6 h-1 rounded-full bg-white/10"></div>
                <div className="flex flex-col items-center gap-4 opacity-30">
                    <div className="w-px h-16 bg-white/50"></div>
                    <div className="text-[10px] font-mono rotate-90 whitespace-nowrap text-white tracking-widest">SECURE_CLAMP_R</div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"></div>
                </div>
            </div>

        </div>
    </div>
  );
};

export default Login;