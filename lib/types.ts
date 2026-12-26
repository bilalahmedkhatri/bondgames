/* ─────────────────────────────────────────────────
   lib/types.ts  — Canonical data models
   ───────────────────────────────────────────────── */

export interface PartnerPageSection {
  id: string;
  title: string;
  paragraphs: string[];
  items?: string[];
}

export interface PartnerPageContent {
  path: string;
  title: string;
  description: string;
  introduction: string;
  sections: PartnerPageSection[];
  contact: { title: string; description: string; label: string; href: string };
}

export interface GameSeoFaq {
  question: string;
  answer: string;
}

export interface GameSeo {
  meta_title: string;
  meta_description: string;
  primary_keyword?: string;
  keywords?: string[];
  ai_summary: string;
  tldr: string;
  key_facts?: string[];
  entities?: string[];
  target_queries?: string[];
  faqs?: GameSeoFaq[];
}

export interface Game {
  id: string | number;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  description: string;           // longer body text for hero card / detail page
  coverImage: string;
  heroImage: string;
  genres: string[];
  platforms: string[];
  releaseDate: string | null;
  releaseWindow?: string | null;
  releaseStatus: 'Released' | 'Upcoming' | 'Early Access';
  developer: string;
  publisher: string;
  score?: number;                 // editorial score 0-10
  rating: number | null;          // alias / user rating
  metacriticScore?: number;
  trending?: boolean;
  isFeatured?: boolean;
  verdict?: {
    summary: string;
    score?: number;
    badge: string;                // "Must Play" | "Editors' Choice" | "Recommended" | "Skip It"
    pros: string[];
    cons: string[];
  };
  specs?: {
    min: SystemSpec;
    recommended: SystemSpec;
  };
  purchaseLinks?: {
    steam?: string;
    playstation?: string;
    xbox?: string;
    epic?: string;
  };
  seo?: GameSeo;
  benchmarks?: BenchmarkResult[];
}

export interface SystemSpec {
  os: string;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
}

export interface BenchmarkResult {
  hardware: string;
  score: number;
  unit?: string;
  resolution?: string;
  gameSlug?: string;
  href?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  thumbnail: string;             // used in cards
  coverImage: string;            // used in hero / full page
  category: string;
  platform?: string;
  author: string;                // author display name
  authorSlug?: string;           // creator slug for internal link
  authorAvatar?: string;
  authorRole?: string;
  authorDescription?: string;
  publishedAt: string;
  readTime: number;              // minutes (number, not string)
  commentCount: number;
  viewCount: number;
  tags: string[];
  highlights?: string[];
  isLead?: boolean;
  isBreaking?: boolean;
  isSponsored?: boolean;
  isFeatured?: boolean;
}

export interface Comment {
  id: string | number;
  targetId: string;              // game id or article id
  targetType: 'game' | 'article';
  authorName: string;
  authorAvatar?: string;
  content: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  moderationStatus?: 'pending' | 'approved' | 'rejected';
  replies?: Comment[];
}

export interface HardwareComparison {
  id: string | number;
  slug?: string;
  title: string;
  deviceA: ComparisonDevice;
  deviceB: ComparisonDevice;
  metrics: ComparisonMetric[];
}

export interface ComparisonDevice {
  name: string;
  tag: string;
  image: string;
  price: string;
  highlightScore: string;
}

export interface ComparisonMetric {
  category: string;
  label: string;
  valA: string;
  valB: string;
  winner: 'A' | 'B' | 'tie';
}

export interface GuestPostSubmission {
  id: string | number;
  title: string;
  draftUrl: string;
  authorName: string;
  authorEmail: string;
  authorBio: string;
  packageType: 'Bulk Package ($120 / 5 articles)' | 'Standard ($30)' | 'Featured Editorial ($50)' | 'Enterprise Partner (Custom)';
  paymentMethod: string;
  status: 'Pending' | 'Approved' | 'Reviewing';
  createdAt: string;
}

export interface AdInquiry {
  id: string | number;
  companyName: string;
  contactName: string;
  email: string;
  budgetRange: string;
  campaignObjective: string;
  message: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string | number;
  name: string;
  email: string;
  subject: string;
  department: 'General' | 'Press' | 'Tech Bug' | 'Advertising';
  message: string;
  createdAt: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  percent: number;
  color: string;
}

export interface Poll {
  id: string | number;
  slug?: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  endsAt?: string;
}

export interface BenchmarkGame {
  id: string;
  title: string;
  gpuNote: string;
  fps4k: number;
  fps1440p: number;
  fps1080p: number;
  barColor?: string;
}

export interface CreatorHardware {
  pcBench: string;
  display: string;
  consoles: string;
  peripherals?: string;
}

export interface CreatorSocials {
  youtube?: string;
  twitter?: string;
  github?: string;
  linkedin?: string;
  steam?: string;
  discord?: string;
  twitch?: string;
  email?: string;
}

export interface CreatorStats {
  articlesPublished: number;
  gamesScored: number;
  monthlyReaders: string;
  averageScore: number;
  yearsActive: string;
}

export type CreatorTeamGroup = 'management' | 'engineer' | 'developer' | 'marketer' | 'analyst' | 'editorial';

export interface Creator {
  id: string | number;
  slug: string;
  name: string;
  handle: string;
  avatar: string;
  coverImage?: string;
  role: string;
  department: string;
  teamGroup: CreatorTeamGroup;
  isFounder: boolean;
  location: string;
  bio: string;
  verified: boolean;
  specialties: string[];
  hardware: CreatorHardware;
  socials: CreatorSocials;
  stats: CreatorStats;
  featuredArticleSlugs?: string[];
  featuredGameSlugs?: string[];
  updatedAt?: string;
}

export interface GameReview {
  id: string | number;
  creatorId: string | number;
  gameTitle: string;
  gameSlug: string;
  coverImage?: string;
  heroImage?: string;
  genres: string[];
  platforms: string[];
  releaseDate?: string;
  score: number;
  verdictSummary?: string;
  pros: string[];
  cons: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HardwareBenchmarkRow {
  id: number;
  creatorId: string | number | null;
  hardwareName: string;
  gameTitle: string;
  resolution: string;
  fpsScore: number;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

export interface HardwareDetailKpi {
  value: string;
  label: string;
}

export interface HardwareDetailDevice extends ComparisonDevice {
  shortName: string;
  badge: string;
}

export interface HardwareDetailBenchmark {
  title: string;
  gpuNote: string;
  fps4k: number;
  fps1440p: number;
  gameSlug?: string;
}

export interface HardwareDetailRig {
  hardware: string;
  game: string;
  resolution: string;
  fps: number;
  creatorName: string;
  creatorSlug?: string;
}

export interface HardwareDetailSeo {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  canonicalPath: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  articleSection: string;
  /** GEO: neutral, machine-readable summary for generative answer engines. */
  aiSummary: string;
  /** AEO: one-sentence direct answer rendered in the verdict box. */
  tldr: string;
  keyFacts: string[];
  entities: string[];
  targetQueries: string[];
}

export interface HardwareDetailSections {
  comparisonBadge: string;
  benchmarks: {
    title: string;
    subtitle: string;
    chart4kTitle: string;
    chart1440pTitle: string;
    note: string;
  };
  creatorRigs: { title: string; subtitle: string };
  faq: { title: string; subtitle: string };
}

export interface HardwareDetail {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  badges: string[];
  kpis: HardwareDetailKpi[];
  verdict: { eyebrow: string; question: string; answer: string };
  comparison: {
    title: string;
    deviceA: HardwareDetailDevice;
    deviceB: HardwareDetailDevice;
    metrics: ComparisonMetric[];
  };
  benchmarks: HardwareDetailBenchmark[];
  creatorRigs: HardwareDetailRig[];
  methodology: {
    title: string;
    subtitle: string;
    cards: Array<{ title: string; body: string }>;
    quote: { text: string; author: string; role: string };
  };
  faqs: Array<{ question: string; answer: string }>;
  sections: HardwareDetailSections;
  author: { name: string; role: string; slug: string };
  seo: HardwareDetailSeo;
  updatedAt: string;
}
