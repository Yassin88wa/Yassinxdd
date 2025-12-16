import { QuizQuestion, NewsPost, Job, Role, CMSContent } from './types';

export const APP_NAME = "NewPixel";
export const SEASON_NAME = "الموسم الخامس: عصر الفضة";
export const DEFAULT_LOGO = "https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=693fd4c8&is=693e8348&hm=7cd22b4770cb7a0bb82201b7cbd549f5bec60e81135cb6c683d73692af7bc8b47";

// --- DEFAULT CMS CONTENT ---
export const DEFAULT_CMS_CONTENT: CMSContent = {
    general: {
        siteName: "NEWPIXEL",
        siteSlogan: "Elite Community",
        langAr: "AR",
        langEn: "EN"
    },
    admin: {
        title: "ADMIN",
        sidebar: {
            dashboard: "لوحة التحكم",
            users: "المستخدمين",
            news: "الأخبار",
            rules: "القوانين",
            creators: "صناع المحتوى",
            jobs: "الوظائف",
            applications: "التقديمات",
            tutorials: "الشروحات",
            quiz: "الاختبارات",
            quizResults: "النتائج",
            texts: "محرر الموقع",
            config: "الإعدادات"
        }
    },
    navLinks: [
        { id: '1', name: 'الرئيسية', path: '/' },
        { id: '2', name: 'الأخبار', path: '/news' },
        { id: '3', name: 'المتجر', path: 'https://newpixel.tebex.io/' },
        { id: '4', name: 'الشروحات', path: '/tutorials' },
        { id: '5', name: 'الوظائف', path: '/jobs' },
        { id: '6', name: 'الاختبارات', path: '/quiz' },
        { id: '7', name: 'القوانين', path: '/rules' },
        { id: '8', name: 'الدعم الفني', path: '/support' },
    ],
    dashboardStats: [
        { id: '1', label: 'Total Visitors', value: '0', icon: 'Users', color: 'blue', type: 'static' },
        { id: '2', label: 'Active Players', value: '0', icon: 'Shield', color: 'green', type: 'static' },
        { id: '3', label: 'Open Tickets', value: '0', icon: 'LifeBuoy', color: 'orange', type: 'dynamic' },
        { id: '4', label: 'Complaints', value: '0', icon: 'AlertTriangle', color: 'red', type: 'dynamic' }
    ],
    home: {
        hero: {
            season: "Season 5",
            badge: "Platinum Edition",
            title: "NEWPIXEL",
            subtitle: "حيث تلتقي الفخامة بالواقعية",
            description: "انضم إلى نخبة اللاعبين في NewPixel واصنع مجدك الخاص.",
            videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-traffic-aerial-view-982-large.mp4",
            primaryButtonText: "ابدأ الآن",
            primaryButtonLink: "fivem://connect/cfx.re/join/dmqyj5",
            secondaryButtonText: "ديسكورد",
            secondaryButtonLink: "https://discord.gg/ncly"
        },
        featuresTitle: "SYSTEM CORE",
        featuresDesc: "بنية تحتية رقمية فائقة التطور. صُممت لتقدم تجربة لعب خالية من التقطيع.",
        factionsTitle: "FACTIONS",
        factionsDesc: "اختر مسارك في المدينة. لكل فصيل قوانينه، امتيازاته، ومصيره الخاص.",
        creatorsTitle: "ELITE CREATORS",
        creatorsDesc: "تابع أشهر صناع المحتوى في مجتمعنا على مختلف المنصات.",
        ctaTitle: "JOIN THE ELITE",
        ctaSubtitle: "ARE YOU READY?",
        ctaDesc: "مجتمع نيو بكسل ليس للجميع، إنه للأفضل فقط. اثبت جدارتك."
    },
    navbar: {
        welcome: "مرحباً",
        profile: "الملف الشخصي",
        dashboard: "لوحة التحكم",
        logout: "تسجيل الخروج",
        login: "تسجيل دخول"
    },
    auth: {
        loginTitle: "NEWPIXEL",
        loginSubtitle: "Welcome To",
        authenticate: "Authenticate",
        discordButton: "LOGIN WITH DISCORD"
    },
    profile: {
        online: "متصل",
        memberSince: "تاريخ الانضمام",
        accessPanel: "لوحة الإدارة",
        discordLinked: "Discord Linked",
        twoFactor: "2FA Active"
    },
    features: [
        { id: '1', title: 'PERFORMANCE', subtitle: 'LATENCY: 4ms', description: 'بنية تحتية مبنية على أحدث تقنيات FiveM.', icon: 'Zap', color: 'cyan' },
        { id: '2', title: 'SECURITY', subtitle: 'SHIELD: ACTIVE', description: 'نظام حماية متطور يعمل بالذكاء الاصطناعي.', icon: 'ShieldCheck', color: 'emerald' },
        { id: '3', title: 'ECONOMY', subtitle: 'MARKET: STABLE', description: 'اقتصاد متوازن ومدروس بعناية.', icon: 'Coins', color: 'amber' },
        { id: '4', title: 'SYSTEMS', subtitle: 'MODULES: LOADED', description: 'واجهات وسكربتات حصرية بالكامل.', icon: 'Terminal', color: 'purple' }
    ],
    factions: [
        {
            id: 'lspd',
            title: 'LSPD',
            subtitle: 'Law Enforcement',
            description: 'انضم لقوات النخبة. سيارات فائقة السرعة، أسلحة تكتيكية، ونظام رتب واقعي.',
            image: 'https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1000',
            color: 'blue',
            icon: 'Siren',
            statusText: 'Status: Recruiting',
            statusValue: 'UNIT_ID: 592-A'
        },
        {
            id: 'cartel',
            title: 'CARTEL',
            subtitle: 'Underworld',
            description: 'عش حياة الخطر. حروب عصابات، تجارة الممنوعات، والسيطرة الكاملة على السوق السوداء.',
            image: 'https://images.unsplash.com/photo-1605218427306-022ba6c1bc2d?q=80&w=1000',
            color: 'red',
            icon: 'Crosshair',
            statusText: 'Status: Wanted',
            statusValue: 'THREAT_LVL: MAX'
        },
        {
            id: 'civilian',
            title: 'CIVILIAN',
            subtitle: 'Entrepreneurs',
            description: 'اصنع امبراطوريتك الخاصة. شركات، عقارات، وسيارات فاخرة في بيئة اقتصادية واقعية.',
            image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000',
            color: 'amber',
            icon: 'Building2',
            statusText: 'Status: Hiring',
            statusValue: 'MARKET: BULLISH'
        }
    ],
    contentCreators: [],
    footer: {
        description: 'مجتمع نيو بكسل هو الخيار الأول للاعبين العرب في فايف إم.',
        rights: '© 2026 NewPixel Community. All rights reserved.'
    },
    rules: {
        title: "City Laws",
        subtitle: "الدستور هو أساس النظام. معرفتك بالقوانين تحميك من العقوبات."
    },
    support: {
        title: "Support Center",
        subtitle: "فريق الدعم الفني جاهز لمساعدتك. اختر القسم المناسب لمشكلتك."
    },
    jobs: {
        title: "Career DB",
        subtitle: "تصفح الوظائف المتاحة وقدم طلبك الآن."
    },
    news: {
        title: "Latest News",
        subtitle: "تابع آخر التحديثات، الفعاليات، والأخبار الحصرية لمجتمع NewPixel."
    },
    tutorials: {
        title: "Tutorials & Guides",
        subtitle: "طور مهاراتك في الرول بلاي وتعلم كل خبايا السيرفر من خلال شروحاتنا الحصرية."
    },
};

// --- DEFAULT ROLES ---
// Permissions helper
const fullAccess = { view: true, edit: true, delete: true, action: true, create: true };
const readOnly = { view: true, edit: false, delete: false, action: false, create: false };
const noAccess = { view: false, edit: false, delete: false, action: false, create: false };

export const DEFAULT_ROLES: Role[] = [
    {
        id: 'owner',
        name: 'المالك (Owner)',
        color: '#ef4444',
        isSystem: true,
        priority: 1,
        permissions: {
            dashboard: true,
            users: fullAccess,
            roles: fullAccess,
            content: fullAccess,
            news: fullAccess,
            tutorials: fullAccess,
            rules: fullAccess,
            jobs: fullAccess,
            jobApplications: fullAccess,
            support: fullAccess,
            settings: fullAccess,
            logs: fullAccess,
            quiz: fullAccess,
            canImpersonate: true,
            canManageStaff: true,
            canEditSiteVisuals: true
        }
    },
    {
        id: 'admin',
        name: 'إداري عام (Head Admin)',
        color: '#eab308',
        priority: 3,
        permissions: {
            dashboard: true,
            users: { ...readOnly, edit: true },
            roles: noAccess,
            content: fullAccess,
            news: fullAccess,
            tutorials: fullAccess,
            rules: fullAccess,
            jobs: fullAccess,
            jobApplications: fullAccess,
            support: fullAccess,
            settings: readOnly,
            logs: readOnly,
            quiz: fullAccess,
            canImpersonate: false,
            canManageStaff: false,
            canEditSiteVisuals: true
        }
    },
    {
        id: 'site_editor',
        name: 'محرر الموقع (Site Editor)',
        color: '#3b82f6',
        priority: 4,
        permissions: {
            dashboard: true,
            users: noAccess,
            roles: noAccess,
            content: fullAccess,
            news: fullAccess,
            tutorials: fullAccess,
            rules: fullAccess,
            jobs: noAccess,
            jobApplications: noAccess,
            support: noAccess,
            settings: noAccess,
            logs: noAccess,
            quiz: noAccess,
            canEditSiteVisuals: true
        }
    },
    {
        id: 'police_chief',
        name: 'رئيس الشرطة (Police Chief)',
        color: '#06b6d4',
        priority: 7,
        permissions: {
            dashboard: true,
            users: noAccess,
            roles: noAccess,
            content: noAccess,
            news: noAccess,
            tutorials: noAccess,
            rules: noAccess,
            jobs: { view: true, edit: false, delete: false, create: false },
            jobApplications: { view: true, edit: true, delete: false, action: true, create: false },
            support: noAccess,
            settings: noAccess,
            logs: noAccess,
            quiz: noAccess,
            departmentAccess: ['LSPD', 'Police']
        }
    },
    {
        id: 'ems_chief',
        name: 'رئيس الصحة (EMS Chief)',
        color: '#ec4899',
        priority: 7,
        permissions: {
            dashboard: true,
            users: noAccess,
            roles: noAccess,
            content: noAccess,
            news: noAccess,
            tutorials: noAccess,
            rules: noAccess,
            jobs: { view: true, edit: false, delete: false, create: false },
            jobApplications: { view: true, edit: true, delete: false, action: true, create: false },
            support: noAccess,
            settings: noAccess,
            logs: noAccess,
            quiz: noAccess,
            departmentAccess: ['EMS', 'Health']
        }
    },
    {
        id: 'quiz_manager',
        name: 'مسؤول الاختبارات (Exam Manager)',
        color: '#8b5cf6',
        priority: 6,
        permissions: {
            dashboard: true,
            users: noAccess,
            roles: noAccess,
            content: noAccess,
            news: noAccess,
            tutorials: noAccess,
            rules: noAccess,
            jobs: noAccess,
            jobApplications: noAccess,
            support: noAccess,
            settings: noAccess,
            logs: noAccess,
            quiz: fullAccess
        }
    },
    {
        id: 'user_manager',
        name: 'إداري مستخدمين (User Manager)',
        color: '#10b981',
        priority: 5,
        permissions: {
            dashboard: true,
            users: { view: true, edit: true, delete: false, create: false },
            roles: noAccess,
            content: noAccess,
            news: noAccess,
            tutorials: noAccess,
            rules: noAccess,
            jobs: noAccess,
            jobApplications: noAccess,
            support: fullAccess,
            settings: noAccess,
            logs: readOnly,
            quiz: noAccess
        }
    },
    {
        id: 'user',
        name: 'مواطن (Citizen)',
        color: '#64748b',
        isSystem: true,
        priority: 99,
        permissions: {
            dashboard: false,
            users: noAccess,
            roles: noAccess,
            content: noAccess,
            news: noAccess,
            tutorials: noAccess,
            rules: noAccess,
            jobs: noAccess,
            jobApplications: noAccess,
            support: noAccess,
            settings: noAccess,
            logs: noAccess,
            quiz: noAccess
        }
    }
];