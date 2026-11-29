export type VideoCategory = 'long' | 'short';

export interface VideoPanelItem {
  id: string;
  platform: 'youtube' | 'tiktok';
  videoId: string;
  youtubeId?: string;
  directUrl: string;
  aspectRatio?: '16:9' | '9:16';
  category?: VideoCategory;
  defaultThumb: string;
  title?: string;
}

export function resolveVideoCategory(item: Partial<VideoPanelItem>): VideoCategory {
  if (item.category === 'short' || item.category === 'long') {
    return item.category;
  }
  if (
    item.platform === 'tiktok' ||
    item.aspectRatio === '9:16' ||
    /youtube\.com\/shorts\//i.test(item.directUrl || '')
  ) {
    return 'short';
  }
  return 'long';
}

export interface SkillItem {
  name: string;
  pct: number;
}

export interface DomainItem {
  icon: string;
  name: string;
  desc: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface ContactInfo {
  email: string;
  tiktok: string;
  instagram: string;
  discord: string;
  youtube: string;
}

export interface ProfileInfo {
  name: string;
  heroBadge: string;
  tagline: string;
  bio: string;
  statusText: string;
  availableForProjects: boolean;
}

export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  projectType: string;
  rating: number;
  comment: string;
  status: TestimonialStatus;
  createdAt: string;
}

export interface PortfolioData {
  profile: ProfileInfo;
  videos: VideoPanelItem[];
  skills: SkillItem[];
  domains: DomainItem[];
  stats: StatItem[];
  contacts: ContactInfo;
  testimonials: TestimonialItem[];
}

export const DEFAULT_PROFILE: ProfileInfo = {
  name: 'DARK',
  heroBadge: 'EDITOR DE VÍDEO & MOTION DESIGNER',
  tagline: 'EDIÇÃO QUE PRENDE A ATENÇÃO E ELEVA O NÍVEL DO TEU CONTEÚDO',
  bio: 'Meu nome é Dark e eu... edito vídeos. Bem-vindo ao meu portfólio. Faço motion design, edito vídeos de opinião, podcasts, documentários, short videos, e muito mais.',
  statusText: 'Disponível para projetos',
  availableForProjects: true
};

export const DEFAULT_CONTACTS: ContactInfo = {
  email: 'work.bydark@gmail.com',
  tiktok: 'https://www.tiktok.com/@by_darkz',
  instagram: 'https://www.instagram.com/bydarkzx/',
  discord: 'https://discord.com/users/1341131509079343285',
  youtube: 'https://www.youtube.com/@visual.bydarkz'
};

export const VIDEO_PANELS: VideoPanelItem[] = [
  {
    id: 'panel-1',
    platform: 'youtube',
    videoId: 'HUl4jGHsWRI',
    youtubeId: 'HUl4jGHsWRI',
    directUrl: 'https://www.youtube.com/watch?v=HUl4jGHsWRI',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/HUl4jGHsWRI/hqdefault.jpg'
  },
  {
    id: 'panel-2',
    platform: 'youtube',
    videoId: 'INAeCRQhge0',
    youtubeId: 'INAeCRQhge0',
    directUrl: 'https://www.youtube.com/watch?v=INAeCRQhge0',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/INAeCRQhge0/hqdefault.jpg'
  },
  {
    id: 'panel-3',
    platform: 'tiktok',
    videoId: '7623940966507957524',
    directUrl: 'https://www.tiktok.com/@by_darkz/video/7623940966507957524',
    aspectRatio: '9:16',
    category: 'short',
    defaultThumb: '/tiktok-cover.jpg'
  },
  {
    id: 'panel-4',
    platform: 'youtube',
    videoId: 'ljkob7Bjjnc',
    youtubeId: 'ljkob7Bjjnc',
    directUrl: 'https://www.youtube.com/watch?v=ljkob7Bjjnc',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/ljkob7Bjjnc/hqdefault.jpg'
  },
  {
    id: 'panel-5',
    platform: 'youtube',
    videoId: 'To15tjJI744',
    youtubeId: 'To15tjJI744',
    directUrl: 'https://www.youtube.com/watch?v=To15tjJI744',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/To15tjJI744/hqdefault.jpg'
  },
  {
    id: 'panel-6',
    platform: 'youtube',
    videoId: 'n3QnJLIievc',
    youtubeId: 'n3QnJLIievc',
    directUrl: 'https://youtu.be/n3QnJLIievc',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/n3QnJLIievc/hqdefault.jpg'
  },
  {
    id: 'panel-7',
    platform: 'youtube',
    videoId: 'aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    directUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg'
  },
  {
    id: 'panel-8',
    platform: 'youtube',
    videoId: '2g811Eo7K8U',
    youtubeId: '2g811Eo7K8U',
    directUrl: 'https://www.youtube.com/watch?v=2g811Eo7K8U',
    aspectRatio: '16:9',
    category: 'long',
    defaultThumb: 'https://img.youtube.com/vi/2g811Eo7K8U/hqdefault.jpg'
  }
];

export const SKILLS: SkillItem[] = [
  { name: 'CapCut', pct: 88 },
  { name: 'Premiere Pro', pct: 84 },
  { name: 'After Effects', pct: 82 }
];

export const DOMAINS: DomainItem[] = [
  {
    icon: '⚡',
    name: 'Motion Design',
    desc: 'Animações fluidas, tipografia cinética e motion gráfico de alto impacto.'
  },
  {
    icon: '🎬',
    name: 'AMV',
    desc: 'Anime Music Videos com sincronia de beat cirúrgica e cortes dinâmicos.'
  },
  {
    icon: '🎮',
    name: 'Gameplay Edits',
    desc: 'Edições de gameplay dinâmicas, imersivas e envolventes.'
  },
  {
    icon: '📱',
    name: 'Reels',
    desc: 'Short videos otimizados para redes sociais, retenção e dinamismo.'
  },
  {
    icon: '🎵',
    name: 'Lyric Videos',
    desc: 'Vídeos musicais estilizados com letras animadas e sincronia rítmica.'
  },
  {
    icon: '🎨',
    name: 'Color Grade',
    desc: 'Correção de cor cinematográfica, contraste marcante e LUTs personalizadas.'
  }
];

export const STATS: StatItem[] = [
  { value: '1+', label: 'Anos de Exp.' },
  { value: '16+', label: 'Projectos Entregues' },
  { value: '5+', label: 'Clientes' }
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    name: 'Lucas Ferreira',
    role: 'Criador de Conteúdo · YouTube',
    projectType: 'Motion Design & Edição Dinâmica',
    rating: 5,
    comment:
      'O ritmo da edição mudou completamente a retenção do meu canal. Cortes cirúrgicos, sound design limpo e motion na medida certa.',
    status: 'approved',
    createdAt: '2026-10-12T15:30:00.000Z'
  },
  {
    id: 'rev-2',
    name: 'Mariana Costa',
    role: 'Produtora · Studio Pulse',
    projectType: 'Reels & Shorts',
    rating: 5,
    comment:
      'Entregas rápidas e visão criativa absurda. Os Reels ganharam outro nível de impacto visual e engajamento já na primeira semana.',
    status: 'approved',
    createdAt: '2026-10-28T18:10:00.000Z'
  },
  {
    id: 'rev-3',
    name: 'Rafael Mendes',
    role: 'Artista & Streamer',
    projectType: 'AMV & Lyric Videos',
    rating: 5,
    comment:
      'Sincronia impecável no beat e identidade visual muito forte. O byDARK entendeu exatamente a estética street que eu queria.',
    status: 'approved',
    createdAt: '2026-11-06T20:45:00.000Z'
  },
  {
    id: 'rev-4',
    name: 'Thiago Oliveira',
    role: 'Host · Podcast Visão',
    projectType: 'Reels & Shorts',
    rating: 5,
    comment:
      'Material muito bem acabado, legendas dinâmicas e transições fluidas. Excelente comunicação do início ao fim.',
    status: 'pending',
    createdAt: '2026-11-18T14:20:00.000Z'
  },
  {
    id: 'rev-5',
    name: 'Beatriz Almeida',
    role: 'Diretora Criativa · Nexo',
    projectType: 'Color Grade',
    rating: 4,
    comment:
      'Curti bastante a colorização e a energia dos cortes. Deu muita personalidade para a nossa campanha de lançamento.',
    status: 'pending',
    createdAt: '2026-11-21T11:05:00.000Z'
  }
];

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: DEFAULT_PROFILE,
  videos: VIDEO_PANELS,
  skills: SKILLS,
  domains: DOMAINS,
  stats: STATS,
  contacts: DEFAULT_CONTACTS,
  testimonials: DEFAULT_TESTIMONIALS
};

/**
 * Intelligent parser for video URLs (YouTube, YouTube Shorts, TikTok)
 */
export function parseVideoUrl(inputUrl: string): Partial<VideoPanelItem> | null {
  const cleanUrl = inputUrl.trim();
  if (!cleanUrl) return null;

  // YouTube Shorts: https://www.youtube.com/shorts/VIDEO_ID
  const ytShortsMatch = cleanUrl.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
  if (ytShortsMatch) {
    const videoId = ytShortsMatch[1];
    return {
      platform: 'youtube',
      videoId,
      youtubeId: videoId,
      directUrl: cleanUrl,
      aspectRatio: '9:16',
      category: 'short',
      defaultThumb: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    };
  }

  // Standard YouTube watch: https://www.youtube.com/watch?v=VIDEO_ID
  const ytWatchMatch = cleanUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/i);
  if (ytWatchMatch) {
    const videoId = ytWatchMatch[1];
    return {
      platform: 'youtube',
      videoId,
      youtubeId: videoId,
      directUrl: cleanUrl,
      aspectRatio: '16:9',
      category: 'long',
      defaultThumb: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    };
  }

  // TikTok video: https://www.tiktok.com/@user/video/VIDEO_ID
  const ttMatch = cleanUrl.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (ttMatch) {
    const videoId = ttMatch[1];
    return {
      platform: 'tiktok',
      videoId,
      directUrl: cleanUrl,
      aspectRatio: '9:16',
      category: 'short',
      defaultThumb: '/tiktok-cover.jpg'
    };
  }

  return null;
}
