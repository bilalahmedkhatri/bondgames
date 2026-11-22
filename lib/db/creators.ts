import { Creator, GameReview, HardwareBenchmarkRow } from '../types';
import { runQuery } from './neon';

export const INITIAL_CREATORS: Creator[] = [
  {
    id: 'creator-bilal-ahmed',
    slug: 'bilal-ahmed',
    name: 'Bilal Ahmed',
    handle: '@bilalahmed_dev',
    avatar: 'https://blogPost001.s3.eu-central-003.backblazeb2.com/blogs/authors/1/6b15bdb52de861e33225cb645f2324e4042b4183a6276dbe3e725e6d3729b0f4.webp',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80',
    role: 'Full Stack Developer & Technical Architect',
    department: 'Engineering & Core Platform',
    location: 'Karachi, Pakistan',
    bio: 'Full stack engineer and core platform architect powering BondsGame. Dedicated to ultra-low latency rendering, headless Next.js performance, and modern web graphics.',
    verified: true,
    specialties: ['Next.js Architecture', 'Serverless Postgres', 'Web Performance', 'Cloud Infrastructure'],
    hardware: {
      pcBench: 'NVIDIA GeForce RTX 4090 OC / AMD Ryzen 9 7950X / 64GB DDR5 / 4TB NVMe Gen5 SSD',
      display: 'Dell UltraSharp 32" 4K IPS + LG C3 42" 4K OLED 120Hz',
      consoles: 'PS5 Pro + Steam Deck OLED 1TB',
      peripherals: 'Custom Mechanical Keyboard, Logitech G Pro X Superlight, Audio-Technica ATH-M50x'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      github: 'https://github.com',
      email: 'bilal@bondsgame.click'
    },
    stats: {
      articlesPublished: 2,
      gamesScored: 2,
      monthlyReaders: '3.4K',
      averageScore: 9.5,
      yearsActive: '8 Months'
    }
  },
  {
    id: 'creator-ashaaz-ahmed',
    slug: 'ashaaz-ahmed',
    name: 'Ashaaz Ahmed',
    handle: '@ashaaz_insights',
    avatar: 'https://blogPost001.s3.eu-central-003.backblazeb2.com/blogs/authors/2/bilal-ahmed-10fbeb48fb103127a8446fe680780be11439efc583d99f816bda0af6be028b32.webp',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
    role: 'Industry & Market Analyst',
    department: 'Gaming Economy & M&A',
    location: 'Karachi, Pakistan',
    bio: 'Covers gaming industry economics, studio acquisitions, publisher quarterly earnings, and digital distribution trends across Steam, PlayStation, and Xbox.',
    verified: true,
    specialties: ['Market Economics', 'Studio Mergers', 'Subscription Services', 'Indie Publishing'],
    hardware: {
      pcBench: 'MacBook Pro M3 Max (36GB) + RTX 4070 Ti Super Desktop Testing Rig',
      display: 'LG UltraFine 27" 5K + BenQ EW3270U 4K',
      consoles: 'Nintendo Switch OLED + PS5 Slim',
      peripherals: 'Apple Magic Trackpad, Keychron Q1 Pro Wireless'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      linkedin: 'https://linkedin.com',
      email: 'ashaaz@bondsgame.click'
    },
    stats: {
      articlesPublished: 4,
      gamesScored: 2,
      monthlyReaders: '4.2K',
      averageScore: 9.15,
      yearsActive: '8 Months'
    }
  },
  {
    id: 'creator-alexender-john',
    slug: 'alexender-john',
    name: 'Alexender John',
    handle: '@alexender_john',
    avatar: 'https://blogPost001.s3.eu-central-003.backblazeb2.com/blogs/authors/1/bilal-ahmed-f1f8af1c58d234615a4919c36294d950d93a4e7fcf18b34ed0f6288e90af96e3.webp',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80',
    role: 'Game Expert & Lead Walkthrough Guide',
    department: 'Guides & Strategy Lab',
    location: 'London, United Kingdom',
    bio: 'Veteran games specialist and walkthrough author. Deconstructs complex mission designs, 100% completion guides, and weapon scaling mechanics across major AAA releases.',
    verified: true,
    specialties: ['GTA Mission Design', 'Action Adventure', 'Open-World Strategy', 'Easter Eggs'],
    hardware: {
      pcBench: 'RTX 4080 Super / Intel Core i7-14700K / 32GB DDR5 / 2TB Gen4 SSD',
      display: 'ASUS TUF 27" 1440p 165Hz Fast IPS',
      consoles: 'PS5 Digital + Xbox Series X',
      peripherals: 'Xbox Elite Series 2 Controller, SteelSeries Arctis Nova 7'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      email: 'alexender@bondsgame.click'
    },
    stats: {
      articlesPublished: 2,
      gamesScored: 2,
      monthlyReaders: '2.8K',
      averageScore: 9.65,
      yearsActive: '8 Months'
    }
  },
  {
    id: 'creator-1',
    slug: 'alex-mercer',
    name: 'Alex Mercer',
    handle: '@alexmercer_tech',
    avatar: '/teams/alex-mercer.png',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80',
    role: 'Lead Content Creator & Senior Tech Editor',
    department: 'Hardware Lab & Engine Tech',
    location: 'Seattle, United States',
    bio: 'Lead hardware benchmarking specialist and Unreal Engine 5 teardown architect at BondsGame. Obsessed with real-time hardware path tracing, silicon architectures, frame-generation latency, and punishing Souls-like boss choreography.',
    verified: true,
    specialties: ['UE5 Nanite & Lumen', 'GPU Architecture', 'Ray Tracing / DLSS', 'Souls-like RPGs', 'PS5 Pro PSSR'],
    hardware: {
      pcBench: 'NVIDIA GeForce RTX 4090 OC (24GB) / AMD Ryzen 7 7800X3D / 64GB DDR5-6000 / 4TB Gen5 NVMe SSD',
      display: 'ASUS ROG Swift 32" 4K QD-OLED 240Hz + LG C3 42" 4K OLED',
      consoles: 'PlayStation 5 Pro (PSSR Analysis Station) + Steam Deck OLED 1TB',
      peripherals: 'DualSense Edge, Wooting 60HE Hall-Effect Keyboard, Sennheiser HD 660S2 Studio Cans'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      email: 'alex.mercer@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 1,
      monthlyReaders: '3.9K',
      averageScore: 9.3,
      yearsActive: '1 Year'
    }
  },
  {
    id: 'creator-2',
    slug: 'elena-rostova',
    name: 'Elena Rostova',
    handle: '@elena_rpgs',
    avatar: '/teams/alena-rostova.png',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80',
    role: 'Senior Games Critic & Narrative Specialist',
    department: 'Editorial Reviews & Narrative',
    location: 'Montreal, Canada',
    bio: 'Story, world design, and complex character systems. Over 1,200 combined hours across FromSoftware, Atlus, and CD Projekt RED universes. Believer in uncompromised single-player craftsmanship.',
    verified: true,
    specialties: ['JRPGs & Western RPGs', 'Narrative Architecture', 'Psychological Horror', 'World Building'],
    hardware: {
      pcBench: 'GeForce RTX 4080 Super / Intel Core i7-14700K / 32GB DDR5 / 2TB NVMe',
      display: 'Alienware 34" Curved QD-OLED UWQHD 175Hz',
      consoles: 'PlayStation 5 + Nintendo Switch OLED',
      peripherals: 'DualSense Cosmic Red, SteelSeries Arctis Nova Pro Wireless'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      email: 'elena.rostova@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 2,
      monthlyReaders: '0',
      averageScore: 9.6,
      yearsActive: '1 Year'
    }
  },
  {
    id: 'creator-3',
    slug: 'marcus-thorne',
    name: 'Marcus Thorne',
    handle: '@mthorne_hw',
    avatar: '/teams/marcus-thorne.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80',
    role: 'Hardware Lab Director & Silicon Analyst',
    department: 'Hardware Benchmarks',
    location: 'Austin, United States',
    bio: 'Frame times, 1% lows, thermals, and silicon engineering. If a graphics card or processor claims 4K Ultra at 120 FPS, Marcus has stressed it past the breaking point in the lab.',
    verified: true,
    specialties: ['GPU Teardowns', 'Frame-Time Latency', 'Thermal Dissipation', 'Overclocking'],
    hardware: {
      pcBench: 'Dual Test Rigs: RTX 4090 Open Bench + Radeon RX 7900 XTX / Ryzen 9 7950X3D Custom Water-Cooled',
      display: 'Dual Samsung Odyssey Neo G9 49" Mini-LED 240Hz',
      consoles: 'Xbox Series X + PlayStation 5 Pro',
      peripherals: 'Thermal Grizzly KryoSheet, Elgato 4K60 Pro Capture Rig'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      email: 'marcus.thorne@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 0,
      monthlyReaders: '0',
      averageScore: 9.1,
      yearsActive: '1 Year'
    }
  },
  {
    id: 'creator-4',
    slug: 'david-chen',
    name: 'David Chen',
    handle: '@dchen_games',
    avatar: '/teams/david-Chen1.png',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80',
    role: 'Competitive & Action Combat Specialist',
    department: 'Action, Fighting & Shooters',
    location: 'Vancouver, Canada',
    bio: 'Analyzing publisher revenue models, frame data, parry windows, and hitstop dynamics. From Monster Hunter weapon choreography to Helldivers 2 Galactic War supply line coordination.',
    verified: true,
    specialties: ['Frame Data Analysis', 'Fighting Games', 'Monster Hunter Scaling', 'Helldivers 2 Tactical'],
    hardware: {
      pcBench: 'Custom Compact SFF: RTX 4070 Ti Super / Ryzen 7800X3D / 32GB DDR5',
      display: 'BenQ ZOWIE XL2566K 360Hz Esports Monitor',
      consoles: 'PS5 Base Model (DualSense Hall-Effect modded)',
      peripherals: 'Victrix Pro FS Arcade Fight Stick, Razer Viper V3 Pro'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      email: 'david.chen@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 1,
      monthlyReaders: '0',
      averageScore: 9.5,
      yearsActive: '1 Year'
    }
  },
  {
    id: 'creator-ania-dmitri',
    slug: 'ania-dmitri',
    name: 'Ania Dmitri',
    handle: '@ania_dmitri_dev',
    avatar: '/teams/ania-dmitri.png',
    coverImage: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1400&q=80',
    role: 'Frontend Engineer & UI Systems Developer',
    department: 'Engineering & Core Platform',
    location: 'Moscow, Russia',
    bio: 'Frontend engineer specializing in React component architecture, Tailwind design systems, and Next.js App Router performance. Builds the visual layer that makes BondsGame feel fast and editorial-grade on every device.',
    verified: true,
    specialties: ['React Architecture', 'Tailwind CSS v4', 'Next.js App Router', 'UI Performance', 'Design Systems'],
    hardware: {
      pcBench: 'MacBook Pro M3 Pro (18GB) + RTX 4070 Super Windows Dev Rig',
      display: 'LG UltraFine 27" 4K IPS + Dell U2724D 27" 4K IPS',
      consoles: 'PlayStation 5 Slim + Nintendo Switch 2',
      peripherals: 'Keychron K2 Pro Wireless, Logitech MX Master 3S, Sony WH-1000XM5'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      github: 'https://github.com',
      email: 'ania@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 0,
      monthlyReaders: '0',
      averageScore: 9.2,
      yearsActive: '6 Months'
    }
  },
  {
    id: 'creator-aziza-abdyrasulova',
    slug: 'aziza-abdyrasulova',
    name: 'Aziza Abdyrasulova',
    handle: '@aziza_backend',
    avatar: '/teams/aziza-abdyrasulova.png',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
    role: 'Backend Engineer & Database Architect',
    department: 'Engineering & Core Platform',
    location: 'Bishkek, Kyrgyzstan',
    bio: 'Backend systems engineer responsible for BondsGame\'s data infrastructure — PostgreSQL schema design, Supabase row-level security, serverless API routes, and high-throughput query optimization. Passionate about clean relational data models and zero-downtime migrations.',
    verified: true,
    specialties: ['PostgreSQL', 'Supabase RLS', 'Serverless APIs', 'Data Modeling', 'Query Optimization'],
    hardware: {
      pcBench: 'Custom Tower: AMD Ryzen 9 7900X / RTX 4080 / 64GB DDR5-5600 / 4TB NVMe Gen4',
      display: 'Samsung Odyssey G7 32" 4K 144Hz VA',
      consoles: 'Xbox Series S + Steam Deck LCD',
      peripherals: 'GMMK Pro Full-Size Keyboard, Razer DeathAdder V3 Pro, Beyerdynamic DT 770 Pro'
    },
    socials: {
      twitter: 'https://x.com/bondsgame',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      email: 'aziza@bondsgame.click'
    },
    stats: {
      articlesPublished: 0,
      gamesScored: 0,
      monthlyReaders: '0',
      averageScore: 9.0,
      yearsActive: '5 Months'
    }
  }
];

const statsRegistry: Record<string, { articlesPublished: number; gamesScored: number; monthlyReaders: string; yearsActive: string; averageScore: number }> = {
  'bilal-ahmed': { articlesPublished: 2, gamesScored: 2, monthlyReaders: '3.4K', yearsActive: '8 Months', averageScore: 9.5 },
  'ashaaz-ahmed': { articlesPublished: 4, gamesScored: 2, monthlyReaders: '4.2K', yearsActive: '8 Months', averageScore: 9.15 },
  'alexender-john': { articlesPublished: 2, gamesScored: 2, monthlyReaders: '2.8K', yearsActive: '8 Months', averageScore: 9.65 },
  'alex-mercer': { articlesPublished: 1, gamesScored: 1, monthlyReaders: '3.9K', yearsActive: '1 Year', averageScore: 9.3 },
  'elena-rostova': { articlesPublished: 0, gamesScored: 2, monthlyReaders: '0', yearsActive: '1 Year', averageScore: 9.6 },
  'marcus-thorne': { articlesPublished: 0, gamesScored: 0, monthlyReaders: '0', yearsActive: '1 Year', averageScore: 9.1 },
  'david-chen': { articlesPublished: 0, gamesScored: 1, monthlyReaders: '0', yearsActive: '1 Year', averageScore: 9.5 },
  'ania-dmitri': { articlesPublished: 0, gamesScored: 0, monthlyReaders: '0', yearsActive: '6 Months', averageScore: 9.2 },
  'aziza-abdyrasulova': { articlesPublished: 0, gamesScored: 0, monthlyReaders: '0', yearsActive: '5 Months', averageScore: 9.0 },
};

function mapDbRowToCreator(row: any): Creator {
  const customStats = statsRegistry[row.slug] || {
    articlesPublished: 0,
    gamesScored: 0,
    monthlyReaders: '0',
    yearsActive: '8 Months',
    averageScore: 9.0
  };

  const dbStats = typeof row.stats === 'string' ? JSON.parse(row.stats) : row.stats;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    handle: row.handle || `@${row.slug.replace('-', '_')}`,
    avatar: row.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    coverImage: row.cover_image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80',
    role: row.role,
    department: row.department || 'Editorial Lab',
    location: row.location || 'Karachi, Pakistan',
    bio: row.bio || '',
    verified: Boolean(row.verified),
    specialties: Array.isArray(row.specialties) ? row.specialties : ['Gaming Journalism', 'Hardware Analysis'],
    hardware: (typeof row.hardware_rig === 'string' ? JSON.parse(row.hardware_rig) : row.hardware_rig) || {
      pcBench: 'NVIDIA GeForce RTX 4090 OC / AMD Ryzen 7 7800X3D / 64GB DDR5',
      display: '32" 4K QD-OLED 240Hz',
      consoles: 'PlayStation 5 Pro + Steam Deck OLED'
    },
    socials: (typeof row.socials === 'string' ? JSON.parse(row.socials) : row.socials) || { twitter: 'https://x.com/bondsgame' },
    stats: {
      articlesPublished: (dbStats?.articlesPublished && dbStats.articlesPublished > 0) ? dbStats.articlesPublished : customStats.articlesPublished,
      gamesScored: (dbStats?.gamesScored && dbStats.gamesScored > 0) ? dbStats.gamesScored : customStats.gamesScored,
      monthlyReaders: customStats.monthlyReaders,
      averageScore: customStats.averageScore,
      yearsActive: customStats.yearsActive
    },
    updatedAt: row.updated_at
  };
}

export async function getCreators(): Promise<Creator[]> {
  const rows = await runQuery<any>(
    "SELECT * FROM creators ORDER BY CASE WHEN slug = 'bilal-ahmed' THEN 0 ELSE id END ASC"
  );
  if (rows && rows.length > 0) {
    return rows.map(mapDbRowToCreator);
  }
  return INITIAL_CREATORS;
}

export async function getCreatorBySlug(slug: string): Promise<Creator | undefined> {
  const rows = await runQuery<any>('SELECT * FROM creators WHERE slug = $1 LIMIT 1', [slug]);
  if (rows && rows.length > 0) {
    return mapDbRowToCreator(rows[0]);
  }
  return INITIAL_CREATORS.find(c => c.slug === slug) || INITIAL_CREATORS[0];
}

export async function getLeadCreator(): Promise<Creator> {
  const creators = await getCreators();
  return creators[0];
}

/**
 * Fetches real hardware benchmarks linked to a creator from Supabase hardware_benchmarks
 */
export async function getCreatorBenchmarks(creatorId: string | number): Promise<HardwareBenchmarkRow[]> {
  const rows = await runQuery<any>(
    'SELECT * FROM hardware_benchmarks WHERE creator_id = $1 ORDER BY fps_score DESC',
    [creatorId]
  );
  if (rows && rows.length > 0) {
    return rows.map(r => ({
      id: r.id,
      creatorId: r.creator_id,
      hardwareName: r.hardware_name,
      gameTitle: r.game_title,
      resolution: r.resolution,
      fpsScore: Number(r.fps_score),
      unit: r.unit || 'FPS',
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  }
  return [];
}

/**
 * Fetches real game reviews linked to a creator from Supabase game_reviews
 */
export async function getCreatorGameReviews(creatorId: string | number): Promise<GameReview[]> {
  const rows = await runQuery<any>(
    'SELECT * FROM game_reviews WHERE creator_id = $1 ORDER BY score DESC',
    [creatorId]
  );
  if (rows && rows.length > 0) {
    return rows.map(r => ({
      id: r.id,
      creatorId: r.creator_id,
      gameTitle: r.game_title,
      gameSlug: r.game_slug,
      coverImage: r.cover_image,
      heroImage: r.hero_image,
      genres: r.genres || [],
      platforms: r.platforms || [],
      releaseDate: r.release_date,
      score: Number(r.score),
      verdictSummary: r.verdict_summary,
      pros: r.pros || [],
      cons: r.cons || [],
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  }
  return [];
}

/**
 * Fetches blog posts linked to a creator from Supabase blog_posts
 */
export async function getCreatorBlogPosts(creatorId: string | number): Promise<any[]> {
  const rows = await runQuery<any>(
    `SELECT p.id, p.slug, p.title, p.excerpt, p.published_at, p.author_name, p.author_designation,
            a.public_url as cover_image, c.name as category_name
     FROM blog_posts p
     LEFT JOIN blog_assets a ON p.cover_asset_id = a.id
     LEFT JOIN blog_categories c ON p.category_id = c.id
     WHERE p.creator_id = $1 AND p.status = 'published'
     ORDER BY p.published_at DESC`,
    [creatorId]
  );
  return rows || [];
}
