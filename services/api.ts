import { User, CMSContent, Job, NewsPost, Rule, Ticket, QuizQuestion, JobApplication, QuizResult, Tutorial, NewsComment, QuizConfig, Role } from '../types';
import { DEFAULT_CMS_CONTENT, DEFAULT_LOGO, DEFAULT_ROLES } from '../constants';

// --- MOCK DATABASE DEFAULTS ---
const MOCK_DELAY = 300; 

const DEFAULT_USERS: User[] = [
    { id: '1', username: 'Owner', email: 'owner@newpixel.com', roleId: 'owner', status: 'active', joinedAt: '2023-01-01T00:00:00Z', avatar: 'https://cdn.discordapp.com/embed/avatars/0.png' },
    { id: '2', username: 'PoliceChief', email: 'chief@lspd.com', roleId: 'police_chief', status: 'active', joinedAt: '2023-02-15T00:00:00Z', avatar: 'https://cdn.discordapp.com/embed/avatars/1.png' },
    { id: '3', username: 'Citizen01', email: 'user@gmail.com', roleId: 'user', status: 'active', joinedAt: '2023-06-10T00:00:00Z', avatar: 'https://cdn.discordapp.com/embed/avatars/2.png' }
];

const DEFAULT_NEWS: NewsPost[] = [
    { id: '1', title: 'Season V Launch', excerpt: 'The wait is over. Welcome to the new era of NewPixel.', content: 'Full patch notes regarding the new season update...', author: 'Owner', date: new Date().toISOString().split('T')[0], image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000', tags: ['Update', 'Major'], isFeatured: true },
    { id: '2', title: 'LSPD Recruitment Drive', excerpt: 'The police force is looking for new cadets.', content: 'Apply now at the mission row PD...', author: 'PoliceChief', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], image: 'https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1000', tags: ['Factions'], isFeatured: false }
];

const DEFAULT_JOBS: Job[] = [
    { id: '1', title: 'Police Officer', department: 'LSPD', description: 'Protect and serve the city of Los Santos.', type: 'Whitelisted', salary: 1200, difficulty: 4, status: 'Hiring', image: 'https://images.unsplash.com/photo-1599256621730-d3417178631e?q=80&w=1000', iconName: 'Siren', requirements: ['Clean Record', 'Age 18+'], perks: ['Weapons', 'Fast Cars'], color: 'blue', hex: '#3b82f6' },
    { id: '2', title: 'Paramedic', department: 'EMS', description: 'Save lives and provide medical aid.', type: 'Whitelisted', salary: 1100, difficulty: 3, status: 'Hiring', image: 'https://images.unsplash.com/photo-1587815383244-142c75a40974?q=80&w=1000', iconName: 'Activity', requirements: ['Medical Knowledge'], perks: ['Revive'], color: 'red', hex: '#ef4444' },
    { id: '3', title: 'Mechanic', department: 'Benny\'s', description: 'Fix and modify vehicles.', type: 'Public', salary: 800, difficulty: 2, status: 'Hiring', image: 'https://images.unsplash.com/photo-1504222490345-c075b6008014?q=80&w=1000', iconName: 'Wrench', requirements: [], perks: [], color: 'orange', hex: '#f97316' }
];

const DEFAULT_RULES: Rule[] = [
    { id: '1', title: 'RDM (Random Death Match)', description: 'Killing another player without a valid roleplay reason is strictly prohibited.', category: 'general', penalty: 'Ban (3 Days)', important: true },
    { id: '2', title: 'VDM (Vehicle Death Match)', description: 'Using your vehicle as a weapon is not allowed.', category: 'general', penalty: 'Warning' },
    { id: '3', title: 'New Life Rule', description: 'If you are incapacitated and respawn, you forget the events leading to your death.', category: 'roleplay', penalty: 'Kick' }
];

const DEFAULT_QUESTIONS: QuizQuestion[] = [
    { 
        id: '1', 
        question: 'What does RDM stand for?', 
        type: 'options',
        options: ['Random Death Match', 'Real Deal Money', 'Roleplay Death Mode', 'Run Down Man'], 
        correctAnswer: '0' 
    },
    { 
        id: '2', 
        question: 'Can you steal a police car?', 
        type: 'options',
        options: ['Yes, always', 'No, never', 'Only with high tier crime roleplay', 'If no one is looking'], 
        correctAnswer: '2' 
    },
    {
        id: '3',
        question: 'What is the speed limit in the city?',
        type: 'text',
        correctAnswer: '60'
    }
];

// --- STORAGE HELPERS ---
const getStorage = <T>(key: string, defaultData: T): T => {
    const stored = localStorage.getItem(key);
    if (!stored) return defaultData;
    try {
        return JSON.parse(stored);
    } catch {
        return defaultData;
    }
};

const setStorage = <T>(key: string, data: T) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const mockResponse = <T>(data: T): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(data), MOCK_DELAY));
};

// --- API IMPLEMENTATION ---
export const api = {
    system: {
        healthCheck: async (): Promise<boolean> => {
            return true; 
        },
        getFiveMStats: async (cfxCode: string = 'dmqyj5'): Promise<{ online: number, max: number }> => {
            // Hardcoded to 0 as requested
            return {
                online: 0,
                max: 2048
            };
        },
        getDiscordStats: async (inviteCode: string = 'ncly'): Promise<{ online: number, members: number }> => {
            try {
                const response = await fetch(`https://discord.com/api/v9/invites/${inviteCode}?with_counts=true`);
                if (response.ok) {
                    const data = await response.json();
                    return {
                        online: data.approximate_presence_count,
                        members: data.approximate_member_count
                    };
                }
                throw new Error("Failed to fetch");
            } catch (e) {
                return { online: 0, members: 0 };
            }
        }
    },

    config: {
        setUrl: (url: string) => localStorage.setItem('api_url', url),
        getUrl: () => localStorage.getItem('api_url') || ''
    },

    auth: {
        login: async (username: string, password?: string) => {
            const users = getStorage('newpixel_users', DEFAULT_USERS);
            // Simple mock login
            return mockResponse({ user: users[0], token: 'mock-token-123' });
        },
        discordLogin: async (accessToken: string) => {
            const users = getStorage('newpixel_users', DEFAULT_USERS);
            return mockResponse({ user: users[0], token: 'mock-token-123' });
        },
        logout: async () => {
            return mockResponse(true);
        }
    },

    content: {
        get: async () => {
            return mockResponse(getStorage('newpixel_cms_content', DEFAULT_CMS_CONTENT));
        },
        save: async (content: CMSContent) => {
            setStorage('newpixel_cms_content', content);
            return mockResponse({ success: true });
        }
    },

    users: {
        getAll: async () => mockResponse(getStorage('newpixel_users', DEFAULT_USERS)),
        save: async (user: User) => {
            let users = getStorage('newpixel_users', DEFAULT_USERS);
            const index = users.findIndex(u => u.id === user.id);
            if (index >= 0) users[index] = user;
            else users.push(user);
            setStorage('newpixel_users', users);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let users = getStorage('newpixel_users', DEFAULT_USERS);
            users = users.filter(u => u.id !== id);
            setStorage('newpixel_users', users);
            return mockResponse({ success: true });
        }
    },

    roles: {
        getAll: async () => mockResponse(getStorage('newpixel_roles', DEFAULT_ROLES)),
        save: async (role: Role) => {
            let roles = getStorage('newpixel_roles', DEFAULT_ROLES);
            const index = roles.findIndex(r => r.id === role.id);
            if (index >= 0) roles[index] = role;
            else roles.push(role);
            setStorage('newpixel_roles', roles);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let roles = getStorage('newpixel_roles', DEFAULT_ROLES);
            roles = roles.filter(r => r.id !== id);
            setStorage('newpixel_roles', roles);
            return mockResponse({ success: true });
        }
    },

    jobs: {
        getAll: async () => mockResponse(getStorage('newpixel_jobs', DEFAULT_JOBS)),
        save: async (job: Job) => {
            let jobs = getStorage('newpixel_jobs', DEFAULT_JOBS);
            const index = jobs.findIndex(j => j.id === job.id);
            if (index >= 0) jobs[index] = job;
            else jobs.push(job);
            setStorage('newpixel_jobs', jobs);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let jobs = getStorage('newpixel_jobs', DEFAULT_JOBS);
            jobs = jobs.filter(j => j.id !== id);
            setStorage('newpixel_jobs', jobs);
            return mockResponse({ success: true });
        }
    },

    news: {
        getAll: async () => mockResponse(getStorage('newpixel_news', DEFAULT_NEWS)),
        save: async (post: NewsPost) => {
            let news = getStorage('newpixel_news', DEFAULT_NEWS);
            const index = news.findIndex(n => n.id === post.id);
            if (index >= 0) news[index] = post;
            else news.push(post);
            setStorage('newpixel_news', news);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let news = getStorage('newpixel_news', DEFAULT_NEWS);
            news = news.filter(n => n.id !== id);
            setStorage('newpixel_news', news);
            return mockResponse({ success: true });
        },
        getComments: async (postId: string) => {
            const allComments = getStorage<NewsComment[]>('newpixel_comments', []);
            return mockResponse(allComments.filter(c => c.postId === postId));
        },
        addComment: async (comment: NewsComment) => {
            const allComments = getStorage<NewsComment[]>('newpixel_comments', []);
            const newComments = [...allComments, comment];
            setStorage('newpixel_comments', newComments);
            return mockResponse(comment);
        }
    },

    applications: {
        getAll: async () => mockResponse(getStorage<JobApplication[]>('newpixel_applications', [])),
        submit: async (app: JobApplication) => {
            const apps = getStorage<JobApplication[]>('newpixel_applications', []);
            apps.push(app);
            setStorage('newpixel_applications', apps);
            return mockResponse({ success: true });
        }
    },

    rules: {
        getAll: async () => mockResponse(getStorage('newpixel_rules', DEFAULT_RULES)),
        save: async (rule: Rule) => {
            let rules = getStorage('newpixel_rules', DEFAULT_RULES);
            const index = rules.findIndex(r => r.id === rule.id);
            if (index >= 0) rules[index] = rule;
            else rules.push(rule);
            setStorage('newpixel_rules', rules);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let rules = getStorage('newpixel_rules', DEFAULT_RULES);
            rules = rules.filter(r => r.id !== id);
            setStorage('newpixel_rules', rules);
            return mockResponse({ success: true });
        }
    },

    tutorials: {
         getAll: async () => mockResponse(getStorage<Tutorial[]>('newpixel_tutorials', [])),
        save: async (tutorial: Tutorial) => {
            let tutorials = getStorage<Tutorial[]>('newpixel_tutorials', []);
            const index = tutorials.findIndex(t => t.id === tutorial.id);
            if (index >= 0) tutorials[index] = tutorial;
            else tutorials.push(tutorial);
            setStorage('newpixel_tutorials', tutorials);
            return mockResponse({ success: true });
        },
        delete: async (id: string) => {
            let tutorials = getStorage<Tutorial[]>('newpixel_tutorials', []);
            tutorials = tutorials.filter(t => t.id !== id);
            setStorage('newpixel_tutorials', tutorials);
            return mockResponse({ success: true });
        }
    },

    quiz: {
        getQuestions: async () => mockResponse(getStorage('newpixel_quiz_questions', DEFAULT_QUESTIONS)),
        saveQuestion: async (question: QuizQuestion) => {
            let questions = getStorage('newpixel_quiz_questions', DEFAULT_QUESTIONS);
            const index = questions.findIndex(q => q.id === question.id);
            if (index >= 0) questions[index] = question;
            else questions.push(question);
            setStorage('newpixel_quiz_questions', questions);
            return mockResponse({ success: true });
        },
        deleteQuestion: async (id: string) => {
            let questions = getStorage('newpixel_quiz_questions', DEFAULT_QUESTIONS);
            questions = questions.filter(q => q.id !== id);
            setStorage('newpixel_quiz_questions', questions);
            return mockResponse({ success: true });
        },
        submitResult: async (result: QuizResult) => {
             const results = getStorage<QuizResult[]>('newpixel_quiz_results', []);
             const existingIdx = results.findIndex(r => r.username === result.username);
             if(existingIdx >= 0) results[existingIdx] = result;
             else results.push(result);
             
             setStorage('newpixel_quiz_results', results);
             return mockResponse({ success: true });
        },
        updateResultStatus: async (resultId: string, status: 'Passed' | 'Failed') => {
            let results = getStorage<QuizResult[]>('newpixel_quiz_results', []);
            results = results.map(r => r.id === resultId ? { ...r, status, passed: status === 'Passed' } : r);
            setStorage('newpixel_quiz_results', results);
            return mockResponse({ success: true });
        },
        getResults: async () => mockResponse(getStorage<QuizResult[]>('newpixel_quiz_results', [])),
        getConfig: async () => mockResponse(getStorage<QuizConfig>('newpixel_quiz_config', { timeLimitMinutes: 10 })),
        saveConfig: async (config: QuizConfig) => {
            setStorage('newpixel_quiz_config', config);
            return mockResponse({ success: true });
        }
    },

    support: {
        getTickets: async () => mockResponse(getStorage<Ticket[]>('newpixel_tickets', [])),
        createTicket: async (ticket: Ticket) => {
             const tickets = getStorage<Ticket[]>('newpixel_tickets', []);
             tickets.push(ticket);
             setStorage('newpixel_tickets', tickets);
             return mockResponse({ success: true });
        }
    },

    settings: {
        get: async () => {
            return mockResponse(getStorage('newpixel_settings', { 
                maintenance: false, 
                serverName: 'NewPixel V', 
                logo: DEFAULT_LOGO,
                dashboardLogo: '',
                quizLogo: '',
                discordUrl: '',
                cfxUrl: '',
                storeUrl: 'https://newpixel.tebex.io/'
            }));
        },
        save: async (settings: any) => {
            const current = getStorage('newpixel_settings', { 
                maintenance: false, 
                serverName: 'NewPixel V', 
                logo: DEFAULT_LOGO,
                dashboardLogo: '',
                quizLogo: '',
                discordUrl: '',
                cfxUrl: '',
                storeUrl: 'https://newpixel.tebex.io/'
            });
            const newSettings = { ...current, ...settings };
            setStorage('newpixel_settings', newSettings);
            return mockResponse({ success: true });
        }
    }
};