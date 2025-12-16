import React, { useState, useEffect } from 'react';
import { CheckCircle2, ArrowLeft, Shield, Clock, Lock, ArrowRight, HelpCircle, Trophy, XCircle, Settings2, BrainCircuit, Timer, Check, Keyboard, Terminal, Hourglass } from 'lucide-react';
import { Link } from '../context/ThemeLanguageContext';
import { QuizQuestion, QuizResult, QuizUserAnswer } from '../types';
import { useNotification } from '../context/NotificationContext';
import { useThemeLang } from '../context/ThemeLanguageContext';
import { api } from '../services/api';

const COOLDOWN_HOURS = 5;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

const Quiz: React.FC = () => {
  const [status, setStatus] = useState<'loading' | 'rules' | 'active' | 'submitted' | 'cooldown' | 'passed_previously' | 'no_questions'>('loading');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState<string | number | null>(null);
  const [userAnswersRecord, setUserAnswersRecord] = useState<QuizUserAnswer[]>([]);
  const [score, setScore] = useState(0);
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState<string>('');
  const [logo, setLogo] = useState('https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&');
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [timeLimit, setTimeLimit] = useState(10); // Default minutes
  const [timeLeft, setTimeLeft] = useState(0); // Seconds

  const { theme, lang, t } = useThemeLang();
  const isDark = theme === 'DARK';

  useEffect(() => {
    const checkStatus = async () => {
        const storedUser = localStorage.getItem('newpixel_current_user');
        if (storedUser) setCurrentUser(JSON.parse(storedUser));

        const assets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
        if (assets.logo) setLogo(assets.logo);

        const config = await api.quiz.getConfig();
        setTimeLimit(config.timeLimitMinutes);

        const questionsToUse = await api.quiz.getQuestions();
        
        if (!questionsToUse || questionsToUse.length === 0) {
            setStatus('no_questions');
            return;
        }

        // Check if user has a pending or passed result
        const results = await api.quiz.getResults();
        if (storedUser) {
            const user = JSON.parse(storedUser);
            // Check strictly for passed status to prevent retake
            const myResult = results.find(r => r.username === user.username);
            
            if (myResult) {
                if (myResult.passed || myResult.status === 'Passed') {
                    setStatus('passed_previously');
                    return;
                } else if (myResult.status === 'Pending') {
                    setStatus('submitted');
                    return;
                } else if (myResult.status === 'Failed') {
                    // Check cooldown logic if failed
                    const failTime = localStorage.getItem('newpixel_quiz_fail_time');
                    if (failTime) {
                        const timePassed = Date.now() - parseInt(failTime);
                        if (timePassed < COOLDOWN_MS) {
                            setStatus('cooldown');
                            return;
                        } else {
                            localStorage.removeItem('newpixel_quiz_fail_time');
                        }
                    }
                }
            }
        }

        setStatus('rules');
    };
    checkStatus();
  }, []);

  // Cooldown Timer logic
  useEffect(() => {
    if (status !== 'cooldown') return;
    const timer = setInterval(() => {
        const failTime = localStorage.getItem('newpixel_quiz_fail_time');
        if (failTime) {
            const diff = (parseInt(failTime) + COOLDOWN_MS) - Date.now();
            if (diff <= 0) {
                localStorage.removeItem('newpixel_quiz_fail_time');
                setStatus('rules');
            } else {
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                setCooldownTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
            }
        }
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  // Quiz Countdown Timer
  useEffect(() => {
      if (status !== 'active') return;
      
      const timer = setInterval(() => {
          setTimeLeft(prev => {
              if (prev <= 1) {
                  clearInterval(timer);
                  finishQuiz(score, userAnswersRecord, true); // Force finish
                  return 0;
              }
              return prev - 1;
          });
      }, 1000);

      return () => clearInterval(timer);
  }, [status, score, userAnswersRecord]); // Deps need to be careful here to not stale closure

  const startQuiz = async () => {
    if (!agreedToRules) return;
    
    const questionsToUse = await api.quiz.getQuestions();
    
    if (questionsToUse.length === 0) {
        setStatus('no_questions');
        return;
    }

    const count = Math.min(10, questionsToUse.length);
    const shuffled = [...questionsToUse].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);
    setActiveQuestions(selected);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserAnswer(null);
    setUserAnswersRecord([]);
    setTimeLeft(timeLimit * 60);
    setStatus('active');
  };

  const checkAnswer = (question: QuizQuestion, answer: string | number): boolean => {
      if (question.type === 'options' || !question.type) {
          return answer.toString() === question.correctAnswer;
      } else if (question.type === 'text') {
          return (answer as string).trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
      }
      return false;
  };

  const handleNext = async () => {
    // Treat null answer as skipped/wrong if forced next
    const finalAnswer = (userAnswer === null || userAnswer === '') ? '' : userAnswer;
    
    const currentQ = activeQuestions[currentQuestionIndex];
    const isCorrect = checkAnswer(currentQ, finalAnswer);
    
    // Record Answer
    const answerRecord: QuizUserAnswer = {
        questionId: currentQ.id,
        questionText: currentQ.question,
        userAnswer: currentQ.type === 'options' && currentQ.options ? currentQ.options[Number(finalAnswer)] : String(finalAnswer),
        isCorrect: isCorrect
    };

    const newAnswers = [...userAnswersRecord, answerRecord];
    setUserAnswersRecord(newAnswers);
    
    const updatedScore = score + (isCorrect ? 1 : 0);
    setScore(updatedScore);

    if (currentQuestionIndex < activeQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setUserAnswer(null);
    } else {
        await finishQuiz(updatedScore, newAnswers);
    }
  };

  const finishQuiz = async (finalScore: number, answers: QuizUserAnswer[], forced = false) => {
      const result: QuizResult = {
          id: `RES-${Date.now()}`,
          username: currentUser?.username || 'Guest',
          discordId: currentUser?.id || 'Unknown',
          avatar: currentUser?.avatar || 'https://via.placeholder.com/150',
          score: finalScore,
          total: activeQuestions.length,
          status: 'Pending',
          passed: false, 
          date: new Date().toISOString(),
          answers: answers
      };
      
      await api.quiz.submitResult(result);
      setStatus('submitted');
  };

  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentQ = activeQuestions[currentQuestionIndex];
  const isOptions = currentQ?.type === 'options' || !currentQ?.type;

  return (
    <div className={`min-h-screen font-sans pb-20 pt-32 px-6 bg-[#050505] overflow-hidden relative`}>
        {/* Background Atmosphere */}
        <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 rounded-full blur-[150px]"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/10 rounded-full blur-[150px]"></div>
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
             
             {/* LOADING STATE */}
             {status === 'loading' && (
                 <div className="flex flex-col items-center justify-center h-[50vh]">
                     <div className="relative">
                         <div className="w-20 h-20 border-t-2 border-l-2 border-blue-500 rounded-full animate-spin"></div>
                         <div className="absolute inset-0 flex items-center justify-center">
                             <div className="w-12 h-12 bg-white/10 rounded-full backdrop-blur-md"></div>
                         </div>
                     </div>
                     <div className="text-blue-500 text-xs font-mono uppercase tracking-[0.3em] mt-8 animate-pulse">Initializing Protocol...</div>
                 </div>
             )}

             {/* NO QUESTIONS STATE */}
             {status === 'no_questions' && (
                <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in-up">
                    <div className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                        <Settings2 size={48} className="text-gray-500 animate-spin-slow" />
                    </div>
                    <h2 className={`text-3xl font-black text-white mb-2`}>{t('النظام تحت الصيانة', 'System Maintenance')}</h2>
                    <p className={`text-gray-400 max-w-md`}>{t('لم يتم إعداد أسئلة الاختبار بعد. يرجى التواصل مع الإدارة أو المحاولة لاحقاً.', 'Quiz questions have not been configured yet. Please contact administration.')}</p>
                    <Link to="/" className={`mt-8 px-8 py-3 rounded-xl border font-bold bg-white/10 border-white/10 text-white hover:bg-white/20`}>
                        {t('العودة للرئيسية', 'Return Home')}
                    </Link>
                </div>
             )}

             {/* RULES STATE */}
             {status === 'rules' && (
                <div className="max-w-3xl mx-auto mt-8 mb-20 animate-fade-in-up relative" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                    <div className="relative mb-12 text-center">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-24 h-24 rounded-full border border-white/10 bg-[#0a0a0a] flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                                <img src={logo} alt="Server Logo" className="w-12 h-12 object-contain" />
                            </div>
                            <div className="flex items-center gap-4 mb-2">
                                <div className="h-px w-12 bg-gradient-to-r from-transparent to-white/50"></div>
                                <span className="text-[10px] font-mono text-blue-400 uppercase tracking-[0.4em]">Restricted Access</span>
                                <div className="h-px w-12 bg-gradient-to-l from-transparent to-white/50"></div>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-black text-white font-eng tracking-tighter uppercase drop-shadow-2xl">
                                Citizenship <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Exam</span>
                            </h1>
                        </div>
                    </div>

                    <div className="bg-[#080808]/80 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-50"></div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 text-blue-400">
                                        <Shield size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg mb-1">{t('المعرفة بالقوانين', 'Rules Knowledge')}</h3>
                                        <p className="text-gray-400 text-sm leading-relaxed">{t('يجب أن تكون ملماً بجميع قوانين المدينة العامة وقوانين الرول بلاي.', 'You must be familiar with all general city laws and roleplay rules.')}</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 text-purple-400">
                                        <BrainCircuit size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg mb-1">{t('اختبار الذكاء', 'IQ Test')}</h3>
                                        <p className="text-gray-400 text-sm leading-relaxed">{t('الأسئلة تقيس فهمك لمواقف الرول بلاي وقدرتك على التصرف.', 'Questions measure your understanding of RP situations.')}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0 text-orange-400">
                                        <Timer size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg mb-1">{t(`الوقت المحدد: ${timeLimit} دقيقة`, `Time Limit: ${timeLimit} min`)}</h3>
                                        <p className="text-gray-400 text-sm leading-relaxed">{t('لديك وقت محدد للإجابة على جميع الأسئلة. سيتم إرسال الاختبار تلقائياً عند الانتهاء.', 'You have a limited time. The exam will auto-submit when time is up.')}</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0 text-red-400">
                                        <Terminal size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg mb-1">{t('الغش ممنوع', 'No Cheating')}</h3>
                                        <p className="text-gray-400 text-sm leading-relaxed">{t('أي محاولة للغش ستؤدي إلى حظر حسابك نهائياً.', 'Any attempt to cheat will result in a permanent ban.')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/5">
                            <label className="flex items-center gap-4 cursor-pointer group p-4 rounded-xl transition-all border border-white/5 hover:bg-white/5 hover:border-white/10">
                                <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${agreedToRules ? 'bg-blue-600 border-blue-600' : 'border-gray-600 group-hover:border-gray-400'}`}>
                                    {agreedToRules && <Check size={16} className="text-white" />}
                                </div>
                                <input type="checkbox" className="hidden" checked={agreedToRules} onChange={() => setAgreedToRules(!agreedToRules)} />
                                <span className={`text-sm font-bold select-none transition-colors ${agreedToRules ? 'text-white' : 'text-gray-500'}`}>
                                    {t('أوافق على الشروط والقوانين', 'I agree to the terms and rules')}
                                </span>
                            </label>
                            
                            <button 
                                onClick={startQuiz}
                                disabled={!agreedToRules}
                                className={`w-full mt-6 py-5 rounded-xl font-black text-xl uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-3 group relative overflow-hidden ${
                                    agreedToRules 
                                    ? 'bg-white text-black hover:scale-[1.01] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]' 
                                    : 'bg-[#1a1a1a] text-gray-600 cursor-not-allowed border border-white/5'
                                }`}
                            >
                                <span className="relative z-10">{t('بدء الاختبار', 'START SYSTEM')}</span>
                                {agreedToRules && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>}
                            </button>
                        </div>
                    </div>
                </div>
             )}

             {/* ACTIVE QUIZ STATE */}
             {status === 'active' && currentQ && (
                <div className="max-w-4xl mx-auto mt-10 animate-scale-in" dir={lang === 'AR' ? 'rtl' : 'ltr'}>
                    <div className="flex items-center justify-between mb-8 px-4">
                        <div>
                            <span className="text-[10px] font-mono text-blue-500 uppercase tracking-widest block mb-1">Question Protocol</span>
                            <div className="text-4xl font-black text-white font-eng flex items-baseline gap-1">
                                0{currentQuestionIndex + 1} <span className="text-lg text-gray-600">/ {activeQuestions.length < 10 ? '0' + activeQuestions.length : activeQuestions.length}</span>
                            </div>
                        </div>
                        
                        {/* TIMER */}
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${timeLeft < 60 ? 'bg-red-500/10 border-red-500 text-red-500 animate-pulse' : 'bg-white/5 border-white/10 text-white'}`}>
                            <Clock size={20} />
                            <span className="text-xl font-mono font-bold">{formatTime(timeLeft)}</span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex gap-1 mb-8 px-4">
                        {Array.from({length: activeQuestions.length}).map((_, i) => (
                            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                                i < currentQuestionIndex ? 'bg-blue-500' : i === currentQuestionIndex ? 'bg-white' : 'bg-white/10'
                            }`}></div>
                        ))}
                    </div>

                    <div className="bg-[#080808]/90 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 md:p-12 relative overflow-hidden shadow-2xl min-h-[500px] flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>

                        <div className="relative z-10">
                            <h2 className="text-2xl md:text-3xl font-bold text-white leading-relaxed mb-12 text-center drop-shadow-lg">
                                {currentQ.question}
                            </h2>
                            
                            {isOptions && currentQ.options && (
                                <div className="grid grid-cols-1 gap-4">
                                    {currentQ.options.map((opt, idx) => {
                                        const isSelected = userAnswer === idx;
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => setUserAnswer(idx)}
                                                className={`
                                                    group relative p-5 rounded-xl border transition-all duration-200 text-start flex items-center gap-5 overflow-hidden
                                                    ${isSelected 
                                                        ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.2)]' 
                                                        : 'bg-[#0f0f0f] border-white/5 hover:border-white/20 hover:bg-[#141414]'
                                                    }
                                                `}
                                            >
                                                <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs border transition-colors ${isSelected ? 'bg-blue-500 text-white border-blue-500' : 'bg-black border-white/10 text-gray-500'}`}>
                                                    {String.fromCharCode(65 + idx)}
                                                </div>
                                                <span className={`text-base font-medium relative z-10 transition-colors ${isSelected ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>{opt}</span>
                                                {isSelected && <div className={`absolute ${lang === 'AR' ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2`}><CheckCircle2 size={20} className="text-blue-500 drop-shadow-md" /></div>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {!isOptions && (
                                <div className="flex flex-col items-center">
                                    <div className="w-full max-w-2xl relative group">
                                        <textarea
                                            value={userAnswer as string || ''}
                                            onChange={(e) => setUserAnswer(e.target.value)}
                                            placeholder={t('اكتب إجابتك هنا...', 'Type your answer here...')}
                                            className="w-full p-6 rounded-2xl border bg-[#0f0f0f] border-white/10 text-white text-lg font-medium focus:outline-none focus:border-blue-500 transition-all resize-none min-h-[150px] placeholder:text-gray-700"
                                        />
                                        <div className="absolute bottom-4 right-4 text-gray-600 pointer-events-none">
                                            <Keyboard size={20} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative z-10 flex justify-end mt-12 pt-6 border-t border-white/5">
                            <button
                                onClick={handleNext}
                                disabled={userAnswer === null || userAnswer === ''}
                                className={`px-8 py-3.5 rounded-xl font-bold uppercase tracking-widest transition-all flex items-center gap-3 ${
                                    (userAnswer !== null && userAnswer !== '') 
                                    ? 'bg-white text-black hover:bg-gray-200 shadow-lg transform hover:-translate-y-1' 
                                    : 'bg-[#1a1a1a] text-gray-600 border border-white/5 cursor-not-allowed'
                                }`}
                            >
                                {currentQuestionIndex === activeQuestions.length - 1 ? t('إنهاء الاختبار', 'FINISH EXAM') : t('السؤال التالي', 'NEXT')} 
                                <ArrowRight size={18} className={lang === 'AR' ? 'rotate-180' : ''} />
                            </button>
                        </div>
                    </div>
                </div>
             )}

             {/* SUBMITTED STATE (PENDING REVIEW) */}
             {status === 'submitted' && (
                <div className="max-w-xl mx-auto mt-20 text-center animate-fade-in-up">
                    <div className={`relative bg-[#080808] border border-blue-500/30 rounded-[3rem] p-12 shadow-2xl overflow-hidden`}>
                        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50`}></div>
                        
                        <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-8 border-4 relative z-10 shadow-[0_0_50px_rgba(37,99,235,0.5)] bg-blue-500/10 border-blue-500 text-blue-500`}>
                            <Hourglass size={64} className="animate-pulse" />
                        </div>
                        
                        <h2 className="text-4xl font-black text-white mb-2 uppercase font-eng tracking-tighter drop-shadow-xl">{t('قيد المراجعة', 'UNDER REVIEW')}</h2>
                        
                        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent mx-auto mb-6"></div>

                        <p className="text-gray-400 text-lg leading-relaxed mb-10 max-w-sm mx-auto">
                            {t('تم استلام إجاباتك بنجاح. ستقوم الإدارة بمراجعة طلبك واتخاذ القرار قريباً.', 'Your answers have been received. Admins will review your application shortly.')}
                        </p>
                        
                        <Link to="/" className="w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white hover:bg-white/10">
                            {t('العودة للرئيسية', 'RETURN HOME')}
                        </Link>
                    </div>
                </div>
             )}

             {/* COOLDOWN / FAIL STATE */}
             {status === 'cooldown' && (
                <div className="max-w-xl mx-auto mt-20 text-center animate-fade-in-up">
                    <div className={`relative bg-[#080808] border border-red-500/30 rounded-[3rem] p-12 shadow-2xl overflow-hidden`}>
                        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50`}></div>
                        
                        <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-8 border-4 relative z-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-red-500/10 border-red-500 text-red-500`}>
                            <XCircle size={64} />
                        </div>
                        
                        <h2 className="text-6xl font-black text-white mb-2 uppercase font-eng tracking-tighter drop-shadow-xl">FAILED</h2>
                        
                        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent mx-auto mb-6"></div>

                        <p className="text-gray-400 text-lg leading-relaxed mb-10 max-w-sm mx-auto">
                            {t('للأسف، لم تحصل على الدرجة المطلوبة. يرجى الانتظار والمحاولة مرة أخرى.', 'Unfortunately, you did not achieve the required score. Please wait.')}
                        </p>
                        
                        <div className="flex flex-col gap-3 max-w-xs mx-auto relative z-10">
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 font-mono font-bold">
                                {t('الوقت المتبقي:', 'COOLDOWN:')} {cooldownTimeLeft}
                            </div>
                            <Link to="/" className="w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white hover:bg-white/10">
                                {t('العودة للرئيسية', 'RETURN HOME')}
                            </Link>
                        </div>
                    </div>
                </div>
             )}

             {/* SUCCESS STATE */}
             {(status === 'passed_previously') && (
                <div className="max-w-xl mx-auto mt-20 text-center animate-fade-in-up">
                    <div className={`relative bg-[#080808] border border-emerald-500/30 rounded-[3rem] p-12 shadow-2xl overflow-hidden`}>
                        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50`}></div>
                        
                        <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-8 border-4 relative z-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-emerald-500/10 border-emerald-500 text-emerald-500`}>
                            <CheckCircle2 size={64} />
                        </div>
                        
                        <h2 className="text-6xl font-black text-white mb-2 uppercase font-eng tracking-tighter drop-shadow-xl">PASSED</h2>
                        
                        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent mx-auto mb-6"></div>

                        <p className="text-gray-400 text-lg leading-relaxed mb-10 max-w-sm mx-auto">
                            {t('تهانينا! لقد أثبتت جدارتك ومعرفتك بقوانين المدينة.', 'Congratulations! You have proven your knowledge.')}
                        </p>
                        
                        <div className="flex flex-col gap-3 max-w-xs mx-auto relative z-10">
                            <a href="https://discord.gg/ncly" target="_blank" rel="noreferrer" className="w-full py-4 rounded-xl font-black uppercase tracking-widest text-white bg-[#5865F2] hover:bg-[#4752C4] shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02]">
                                {t('الانضمام للديسكورد', 'JOIN DISCORD')}
                            </a>
                            <Link to="/" className="w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white hover:bg-white/10">
                                {t('العودة للرئيسية', 'RETURN HOME')}
                            </Link>
                        </div>
                    </div>
                </div>
             )}
        </div>
    </div>
  );
};

export default Quiz;