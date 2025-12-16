
export interface Permission {
    view: boolean;
    create?: boolean;
    edit: boolean;
    delete: boolean;
    action?: boolean; // e.g. reply to ticket, accept application
}

export interface RolePermissions {
    dashboard: boolean; // Can access admin panel
    users: Permission;
    roles: Permission; // Manage roles
    content: Permission; // CMS (Text editing)
    news: Permission;
    tutorials: Permission;
    rules: Permission;
    jobs: Permission; // Manage Job Listings
    jobApplications: Permission; // View/Accept applications
    support: Permission;
    settings: Permission;
    logs: Permission;
    quiz: Permission; // Added Quiz permission
    
    // Specific Capabilities requested
    canImpersonate?: boolean; // "Login as User"
    canManageStaff?: boolean; // Edit other admins
    canEditSiteVisuals?: boolean; // The Visual Editor
    departmentAccess?: string[]; // e.g., ['LSPD'] for Police Chief
}

export interface Role {
    id: string;
    name: string;
    color: string;
    isSystem?: boolean; // Cannot be deleted
    permissions: RolePermissions;
    priority: number; // 1 is highest (Owner)
}

export interface User {
  id: string;
  username: string;
  email: string;
  roleId: string; // Links to Role
  status: 'active' | 'pending' | 'banned' | 'suspended';
  avatar?: string;
  coverImage?: string; // New: Profile Cover
  joinedAt: string;
  customPermissions?: RolePermissions; // New: For "Special/Custom" role overrides
}

export interface JobApplication {
    id: string;
    jobId: string;
    jobTitle: string;
    department: string;
    userId: string;
    username: string;
    discordId: string;
    age: number;
    reason: string;
    status: 'Pending' | 'Accepted' | 'Rejected';
    date: string;
}

export interface FactionContent {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    color: string;
    icon: string;
    statusText: string;
    statusValue: string;
}

export interface FeatureContent {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    icon: string;
    color: string;
    iconType?: any;
}

export interface ContentCreator {
    id: string;
    name: string;
    platform: 'youtube' | 'kick' | 'tiktok';
    image: string;
    url: string;
    followers?: string;
}

export interface DashboardStat {
    id: string;
    label: string;
    value: string;
    icon: string;
    color: string; // 'blue' | 'green' | 'red' etc.
    type: 'static' | 'dynamic'; // dynamic means it pulls real data like user count
}

export interface CMSContent {
    navLinks: { id: string; name: string; path: string }[];
    dashboardStats: DashboardStat[];
    general: {
        siteName: string;
        siteSlogan: string;
        langAr: string;
        langEn: string;
    };
    admin: {
        title: string;
        sidebar: {
            dashboard: string;
            users: string;
            news: string;
            rules: string;
            creators: string;
            jobs: string;
            applications: string;
            tutorials: string;
            quiz: string;
            quizResults: string;
            texts: string;
            config: string;
        };
    };
    home: {
        hero: { 
            title: string; 
            subtitle: string; 
            description: string; 
            season: string; 
            badge: string; 
            videoUrl: string;
            primaryButtonText: string;
            primaryButtonLink: string;
            secondaryButtonText: string;
            secondaryButtonLink: string;
        };
        featuresTitle: string;
        featuresDesc: string;
        factionsTitle: string;
        factionsDesc: string;
        creatorsTitle: string;
        creatorsDesc: string;
        ctaTitle: string;
        ctaSubtitle: string;
        ctaDesc: string;
    };
    navbar: {
        welcome: string;
        profile: string;
        dashboard: string;
        logout: string;
        login: string;
    };
    auth: {
        loginTitle: string;
        loginSubtitle: string;
        authenticate: string;
        discordButton: string;
    };
    profile: {
        online: string;
        memberSince: string;
        accessPanel: string;
        discordLinked: string;
        twoFactor: string;
    };
    features: FeatureContent[];
    factions: FactionContent[];
    contentCreators: ContentCreator[];
    footer: {
        description: string;
        rights: string;
    };
    rules: {
        title: string;
        subtitle: string;
    };
    support: {
        title: string;
        subtitle: string;
    };
    jobs: {
        title: string;
        subtitle: string;
    };
    news: {
        title: string;
        subtitle: string;
    };
    tutorials: {
        title: string;
        subtitle: string;
    };
}

export interface ServerStats {
  online: number;
  max: number;
  queue: number;
  status: 'online' | 'offline' | 'maintenance';
}

export interface DiscordStats {
  members: number;
  online: number;
  inVoice: number;
}

export interface NewsPost {
  id: string;
  title: string;
  excerpt: string;
  content: string; 
  author: string;
  date: string;
  image: string;
  tags: string[];
  isFeatured?: boolean; 
}

export interface NewsComment {
    id: string;
    postId: string;
    username: string;
    avatar: string;
    content: string;
    date: string;
    likes: number;
    role?: 'admin' | 'user' | 'owner';
}

export interface Tutorial {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    duration: string;
    image: string;
    videoUrl?: string;
    steps?: string[];
}

export interface Rule {
    id: string;
    title: string;
    description: string;
    penalty?: string; 
    important?: boolean;
    dangerous?: boolean;
    category: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'options' | 'text';
  options?: string[]; // Only used if type is 'options'
  correctAnswer: string; // Stores the index (as string) OR the text answer
}

export interface QuizUserAnswer {
    questionId: string;
    questionText: string;
    userAnswer: string;
    isCorrect: boolean;
}

export interface QuizResult {
  id: string;
  username: string;
  avatar?: string;
  score: number;
  total: number;
  status: 'Pending' | 'Passed' | 'Failed';
  passed?: boolean; 
  date: string;
  discordId?: string;
  answers?: QuizUserAnswer[]; // New: Store detailed answers
}

export interface QuizConfig {
    timeLimitMinutes: number; // Duration in minutes
}

export interface ChatMessage {
    sender: 'user' | 'support';
    text: string;
    timestamp: string;
}

export interface Ticket {
  id: string;
  type: 'General' | 'Complaint' | 'Bug' | 'Other';
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  user: {
    name: string;
    discordId: string;
    avatar: string;
  };
  date: string;
  attachments?: string[];
  chatHistory?: ChatMessage[];
}

export interface Job {
  id: string;
  title: string;
  department: string;
  description: string;
  type: 'Whitelisted' | 'Public' | 'Illegal';
  salary: number;
  difficulty: number;
  status: 'Hiring' | 'Closed' | 'Limited';
  image: string;
  iconName: string;
  requirements: string[];
  perks: string[];
  color: string;
  hex: string;
}