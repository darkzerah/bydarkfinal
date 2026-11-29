import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Play,
  X,
  ExternalLink,
  Mail,
  ArrowUp,
  ArrowUpRight,
  Copy,
  Check,
  Star,
  MessageSquarePlus
} from 'lucide-react';
import {
  DEFAULT_PORTFOLIO_DATA,
  DEFAULT_PROFILE,
  DOMAINS,
  STATS,
  PortfolioData,
  VideoPanelItem,
  resolveVideoCategory
} from './data/portfolioData';
import {
  loadPortfolioData,
  persistPortfolioData,
  resetPortfolioDataToDefault,
  validatePortfolioData,
  normalizePortfolioData,
  submitPublicTestimonial
} from './services/portfolioService';
import { TestimonialModal } from './components/TestimonialModal';

const StudioGateModal = lazy(() =>
  import('./components/StudioGateModal').then((m) => ({ default: m.StudioGateModal }))
);
const StudioWorkspace = lazy(() =>
  import('./components/StudioWorkspace').then((m) => ({ default: m.StudioWorkspace }))
);
import {
  DoodleSpring,
  DoodleCoil,
  DoodleStar,
  DoodlePlayCircle,
  DoodleCurvedArrow,
  DoodleBolt,
  DoodleSparkles,
  DoodleExclamationPair,
  DoodleSpeechDots,
  DoodleHatchedBang
} from './components/StreetDoodles';

type Lang = 'pt' | 'en';

const DEFAULT_STAT_EN: Record<string, string> = {
  [STATS[0].label]: 'Years of Exp.',
  [STATS[1].label]: 'Projects Delivered',
  [STATS[2].label]: 'Clients'
};

const DEFAULT_DOMAIN_EN: Record<string, { name: string; desc: string }> = {
  [DOMAINS[0].name]: {
    name: 'Motion Design',
    desc: 'Fluid animations, kinetic typography, and high-impact motion graphics.'
  },
  [DOMAINS[1].name]: {
    name: 'AMV',
    desc: 'Anime Music Videos with surgical beat sync and dynamic cuts.'
  },
  [DOMAINS[2].name]: {
    name: 'Gameplay Edits',
    desc: 'Dynamic, immersive, and engaging gameplay edits.'
  },
  [DOMAINS[3].name]: {
    name: 'Reels',
    desc: 'Short-form videos optimized for social retention and pace.'
  },
  [DOMAINS[4].name]: {
    name: 'Lyric Videos',
    desc: 'Stylized music videos with animated typography and rhythmic sync.'
  },
  [DOMAINS[5].name]: {
    name: 'Color Grade',
    desc: 'Cinematic color grading, punchy contrast, and custom LUTs.'
  }
};

const UI_TEXT = {
  pt: {
    navAbout: 'About Me',
    navProjects: 'Projetos',
    navDomains: 'Especialidades',
    navReviews: 'Avaliações',
    navContact: 'Contato',
    navCta: 'Solicitar Edição',
    viewProjects: 'Ver Projetos',
    aboutMe: 'About Me',
    alwaysEvolving: 'Sempre em evolução',
    focusedOn: 'Foco em',
    focusSuffix: '— ritmo cirúrgico, narrativa visual e impacto em cada frame.',
    softwaresPrefix: 'Softwares &',
    workflowAccent: 'Fluxo de Trabalho',
    coreTools: 'Ferramentas principais',
    workKicker: '02 · Projetos',
    workTitlePrefix: 'Trabalhos',
    workTitleAccent: 'Selecionados',
    videosCount: (n: number) => `${n} vídeos em catálogo`,
    longVideosTitle: 'Vídeos Longos',
    shortsReelsTitle: 'Shorts / Reels',
    videosSubCount: (n: number) => (n === 1 ? '1 vídeo' : `${n} vídeos`),
    emptyLongVideos: 'Nenhum vídeo longo cadastrado ainda.',
    emptyShortsVideos: 'Nenhum Short ou Reel cadastrado ainda.',
    playVideoAria: (i: number) => `Reproduzir vídeo ${i}`,
    projectAlt: (i: number) => `Projeto ${i}`,
    domainsKicker: '03 · Especialidades',
    domainsTitlePrefix: 'Domínios de',
    domainsTitleAccent: 'Edição',
    reviewsKicker: '04 · Avaliações',
    reviewsTitlePrefix: 'O que dizem sobre',
    reviewsTitleAccent: 'o meu trabalho',
    reviewsCount: (n: number) =>
      n === 1 ? 'Baseado em 1 avaliação aprovada' : `Baseado em ${n} avaliações aprovadas`,
    reviewsEmpty: 'Nenhuma avaliação publicada ainda. Seja o primeiro a compartilhar sua experiência.',
    leaveReview: 'Deixar uma avaliação',
    contactTitlePrefix: 'Vamos trabalhar',
    contactTitleAccent: 'juntos.',
    contactDesc:
      'Tens um projeto em mente? Entra em contato para alinharmos ritmo, estilo visual e prazos de entrega.',
    copyEmail: 'Copiar e-mail',
    copied: 'Copiado',
    copy: 'Copiar',
    getInTouch: 'Entrar em Contato',
    sendEmailAria: 'Enviar Email',
    footerRights: '© 2026 byDARK · Todos os direitos reservados',
    backToTopTitle: 'Voltar ao topo',
    top: 'Topo',
    tiktokView: 'TikTok · Visualização Vertical',
    youtubeView: 'YouTube · Showreel',
    closePlayer: 'Fechar Player',
    close: 'Fechar',
    playerFallback: 'Em caso de restrição do player, assista diretamente:',
    openTiktok: 'Abrir no TikTok',
    openYoutube: 'Abrir no YouTube',
    defaultBio: DEFAULT_PROFILE.bio,
    defaultTagline: DEFAULT_PROFILE.tagline,
    defaultHeroBadge: DEFAULT_PROFILE.heroBadge,
    defaultStatus: DEFAULT_PROFILE.statusText
  },
  en: {
    navAbout: 'About Me',
    navProjects: 'Projects',
    navDomains: 'Specialties',
    navReviews: 'Reviews',
    navContact: 'Contact',
    navCta: 'Book an Edit',
    viewProjects: 'View Projects',
    aboutMe: 'About Me',
    alwaysEvolving: 'Always evolving',
    focusedOn: 'Focused on',
    focusSuffix: '— surgical pacing, visual storytelling, and impact in every frame.',
    softwaresPrefix: 'Softwares &',
    workflowAccent: 'Workflow',
    coreTools: 'Core tools',
    workKicker: '02 · Projects',
    workTitlePrefix: 'Selected',
    workTitleAccent: 'Works',
    videosCount: (n: number) => `${n} videos in catalog`,
    longVideosTitle: 'Long-Form Videos',
    shortsReelsTitle: 'Shorts / Reels',
    videosSubCount: (n: number) => (n === 1 ? '1 video' : `${n} videos`),
    emptyLongVideos: 'No long-form videos added yet.',
    emptyShortsVideos: 'No Shorts or Reels added yet.',
    playVideoAria: (i: number) => `Play video ${i}`,
    projectAlt: (i: number) => `Project ${i}`,
    domainsKicker: '03 · Specialties',
    domainsTitlePrefix: 'Editing',
    domainsTitleAccent: 'Domains',
    reviewsKicker: '04 · Testimonials',
    reviewsTitlePrefix: 'What clients say about',
    reviewsTitleAccent: 'my work',
    reviewsCount: (n: number) =>
      n === 1 ? 'Based on 1 approved review' : `Based on ${n} approved reviews`,
    reviewsEmpty: 'No published reviews yet. Be the first to share your experience.',
    leaveReview: 'Leave a review',
    contactTitlePrefix: "Let's work",
    contactTitleAccent: 'together.',
    contactDesc:
      'Have a project in mind? Get in touch so we can align pacing, visual style, and delivery timelines.',
    copyEmail: 'Copy email',
    copied: 'Copied',
    copy: 'Copy',
    getInTouch: 'Get in Touch',
    sendEmailAria: 'Send Email',
    footerRights: '© 2026 byDARK · All rights reserved',
    backToTopTitle: 'Back to top',
    top: 'Top',
    tiktokView: 'TikTok · Vertical View',
    youtubeView: 'YouTube · Showreel',
    closePlayer: 'Close Player',
    close: 'Close',
    playerFallback: 'If the player is restricted, watch directly:',
    openTiktok: 'Open on TikTok',
    openYoutube: 'Open on YouTube',
    defaultBio:
      'My name is Dark and I... edit videos. Welcome to my portfolio. I do motion design, edit commentary videos, podcasts, documentaries, short videos, and much more.',
    defaultTagline: 'EDITING THAT CAPTURES ATTENTION AND ELEVATES YOUR CONTENT',
    defaultHeroBadge: 'VIDEO EDITOR & MOTION DESIGNER',
    defaultStatus: 'Available for projects'
  }
} as const;

const StarburstIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0L14.2 8.2L21.5 3.8L16.3 10.6L24 12L16.3 13.4L21.5 20.2L14.2 15.8L12 24L9.8 15.8L2.5 20.2L7.7 13.4L0 12L7.7 10.6L2.5 3.8L9.8 8.2L12 0Z" />
  </svg>
);

const DarkMonogramSvg: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M6 8L18 20L6 32V8Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    <path d="M34 8L22 20L34 32V8Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    <path d="M14 10H26L20 20L26 30H14" stroke="#ff1f6d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const savedLang = localStorage.getItem('bydark_lang');
      if (savedLang === 'pt' || savedLang === 'en') {
        return savedLang;
      }
    } catch {
      // Fallback
    }
    return 'pt';
  });
  const [activeVideo, setActiveVideo] = useState<VideoPanelItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [portfolioData, setPortfolioData] = useState<PortfolioData>(() => {
    try {
      const saved = localStorage.getItem('bydark_portfolio_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (validatePortfolioData(parsed)) {
          return normalizePortfolioData(parsed);
        }
      }
    } catch {
      // Fallback
    }
    return DEFAULT_PORTFOLIO_DATA;
  });

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);
  const footerClicksRef = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    try {
      localStorage.setItem('bydark_theme', 'dark');
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem('bydark_lang', lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const { data: loadedData } = await loadPortfolioData();
        if (isMounted && loadedData) {
          setPortfolioData(loadedData);
        }
      } catch (err) {
        console.warn('[App] Error initializing portfolio data:', err);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handlePanelClick = (item: VideoPanelItem) => {
    setActiveVideo(item);
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(portfolioData.contacts.email).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSavePortfolioData = async (newData: PortfolioData) => {
    setPortfolioData(newData);
    return await persistPortfolioData(newData, accessToken);
  };

  const handleResetPortfolioData = async () => {
    const res = await resetPortfolioDataToDefault(accessToken);
    setPortfolioData(res);
    return res;
  };

  const handleGateSuccess = (token: string, username: string) => {
    setAccessToken(token);
    setSessionUser(username);
    setGateOpen(false);
    setWorkspaceOpen(true);
  };

  const handleWorkspaceSignOut = () => {
    setAccessToken(null);
    setSessionUser(null);
    setWorkspaceOpen(false);
  };

  const handleFooterBadgeClick = () => {
    const now = Date.now();
    const recent = footerClicksRef.current.filter((ts) => now - ts <= 1000);
    recent.push(now);
    footerClicksRef.current = recent;

    if (recent.length >= 3) {
      footerClicksRef.current = [];
      if (accessToken) {
        setWorkspaceOpen(true);
      } else {
        setGateOpen(true);
      }
    }
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const t = UI_TEXT[lang];

  const displayBio =
    lang === 'en' && portfolioData.profile.bio === DEFAULT_PROFILE.bio
      ? t.defaultBio
      : portfolioData.profile.bio;

  const displayStatusText =
    lang === 'en' && portfolioData.profile.statusText === DEFAULT_PROFILE.statusText
      ? t.defaultStatus
      : portfolioData.profile.statusText;

  const primaryChannelUrl =
    portfolioData.contacts.youtube ||
    portfolioData.contacts.tiktok ||
    portfolioData.contacts.instagram;

  const primaryChannelLabel = primaryChannelUrl
    ? primaryChannelUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
    : 'youtube.com/@visual.bydarkz';

  const longVideos = (portfolioData.videos || []).filter(
    (item) => resolveVideoCategory(item) === 'long'
  );
  const shortVideos = (portfolioData.videos || []).filter(
    (item) => resolveVideoCategory(item) === 'short'
  );

  const approvedTestimonials = (portfolioData.testimonials || []).filter(
    (item) => item.status === 'approved'
  );

  const averageRating =
    approvedTestimonials.length > 0
      ? (
          approvedTestimonials.reduce((sum, item) => sum + item.rating, 0) /
          approvedTestimonials.length
        ).toFixed(1)
      : '5.0';

  const handlePublicTestimonialSubmit = async (input: {
    name: string;
    role: string;
    projectType: string;
    rating: number;
    comment: string;
  }) => {
    const { updatedData } = await submitPublicTestimonial(portfolioData, input);
    setPortfolioData(updatedData);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--studio-ink)] flex flex-col transition-colors duration-200">
      {/* ── TOP BAR (3-ZONE CONTRACT) ── */}
      <header className="sticky top-0 z-50 bg-[var(--bg-primary)]/90 backdrop-blur-md border-b border-[var(--studio-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => scrollToSection(e, 'hero')}
            className="font-handwriting text-3xl font-bold tracking-wide text-[var(--studio-ink)] no-underline whitespace-nowrap shrink-0 flex items-center"
          >
            <span>
              by<span className="text-[var(--studio-accent-bright)]">DARK</span>
            </span>
          </a>

          {/* Zone 2: Clean Typography Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--studio-muted)]">
            <a
              href="#about"
              onClick={(e) => scrollToSection(e, 'about')}
              className="hover:text-[var(--studio-ink)] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              {t.navAbout}
            </a>
            <a
              href="#work"
              onClick={(e) => scrollToSection(e, 'work')}
              className="hover:text-[var(--studio-ink)] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              {t.navProjects}
            </a>
            <a
              href="#domains"
              onClick={(e) => scrollToSection(e, 'domains')}
              className="hover:text-[var(--studio-ink)] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              {t.navDomains}
            </a>
            <a
              href="#testimonials"
              onClick={(e) => scrollToSection(e, 'testimonials')}
              className="hover:text-[var(--studio-ink)] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              {t.navReviews}
            </a>
            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="hover:text-[var(--studio-ink)] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              {t.navContact}
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="btn-studio-primary px-4 py-2 text-xs sm:text-sm"
            >
              <span>{t.navCta}</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section id="hero" className="relative overflow-hidden bg-[var(--bg-primary)] pt-8 pb-16 sm:pt-12 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Language Switcher (PT / EN) */}
          <div className="flex items-center justify-end pb-6 mb-8 border-b border-[var(--studio-border)]">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--studio-border)] bg-[var(--bg-secondary)]"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang('pt')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'pt'
                    ? 'bg-[var(--studio-accent)] text-white'
                    : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                PT
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-[var(--studio-accent)] text-white'
                    : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <div className="relative py-10 sm:py-16 flex flex-col items-center text-center space-y-8">
            {/* Balanced Corner Doodles around Hero */}
            <DoodleSpring className="hidden sm:block absolute top-2 left-4 lg:left-12 w-11 h-14 text-[#ff1f6d]/85 -rotate-12 pointer-events-none select-none" />
            <DoodleStar className="hidden sm:block absolute top-1 right-4 lg:right-14 w-12 h-12 text-[#ffffff] rotate-12 pointer-events-none select-none" />
            <DoodleCurvedArrow className="hidden sm:block absolute bottom-6 left-14 lg:left-28 w-12 h-12 text-[#ff1f6d]/85 rotate-12 pointer-events-none select-none" />
            <DoodleSparkles className="hidden sm:block absolute bottom-4 right-14 lg:right-28 w-12 h-12 text-[#ffffff] -rotate-6 pointer-events-none select-none" />

            <h1 className="relative z-10 flex flex-col items-center text-center gap-3 leading-none">
              <span className="relative w-[300px] sm:w-[460px] lg:w-[580px] h-[90px] sm:h-[135px] lg:h-[170px] overflow-hidden flex items-center justify-center">
                <img
                  src="/assets/aistudio/fontmeme-1795183924776_17cffa69.svg"
                  alt="byDARK"
                  className="w-full max-w-none shrink-0 mix-blend-lighten select-none pointer-events-none"
                />
              </span>
              <span className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-[0.18em] text-[#ffffff]">
                VIDEO EDITOR
              </span>
            </h1>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href="#work"
                onClick={(e) => scrollToSection(e, 'work')}
                className="btn-studio-primary text-sm sm:text-base"
              >
                <Play size={16} className="fill-current" />
                <span>{t.viewProjects}</span>
              </a>

              <a
                href="#about"
                onClick={(e) => scrollToSection(e, 'about')}
                className="btn-studio-secondary text-sm sm:text-base"
              >
                <span>{t.aboutMe}</span>
              </a>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mt-10 pt-8 border-t border-[var(--studio-border)] grid grid-cols-1 sm:grid-cols-3 gap-8">
            {portfolioData.stats.map((s, idx) => (
              <div key={idx} className="flex items-baseline justify-center gap-4 text-center">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--studio-ink)] font-mono-tabular">
                  {s.value}
                </span>
                <span className="text-sm text-[var(--studio-muted)] flex items-center gap-2">
                  <StarburstIcon className="w-2.5 h-2.5 text-[var(--studio-accent-bright)] shrink-0" />
                  {lang === 'en' && DEFAULT_STAT_EN[s.label] ? DEFAULT_STAT_EN[s.label] : s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SEÇÃO 01: ABOUT ME (ESTILO EDITORIAL DA REFERÊNCIA) ── */}
      <section
        id="about"
        className="py-20 lg:py-28 border-t border-[var(--studio-border)] bg-[var(--bg-primary)] overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
            {/* LEFT COLLAGE: Polaroid + Handwritten "About ME" + Hot Pink & White Graphic Accents */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center py-6">
              {/* Top Header: Flame Badge "1" + Handwritten "About ME" */}
              <div className="flex items-center gap-3 mb-5 self-start sm:ml-10">
                <div className="relative w-9 h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 36 44" className="w-full h-full text-[var(--studio-ink)]" fill="currentColor" aria-hidden="true">
                    <path d="M18 1C20 8 28 11 28 21C28 24 26.5 26 26.5 26C29 24 31 20 31 16C34 21 35 28 32 34C29.5 39 24 43 18 43C10 43 3 36 3 27C3 19 9 14 11 10C11 14 13 16 13 16C13 10 16 5 18 1Z" />
                  </svg>
                  <span
                    className="absolute font-marker text-xs font-bold mt-2"
                    style={{ color: '#0a0a0a' }}
                  >
                    1
                  </span>
                </div>

                <div className="relative">
                  <span className="font-handwriting text-4xl sm:text-5xl font-bold tracking-wide text-[var(--studio-ink)] select-none">
                    About ME
                  </span>
                  <svg
                    viewBox="0 0 180 14"
                    fill="none"
                    className="w-36 sm:w-44 h-3 -mt-1 text-[var(--studio-ink)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 6C48 2 125 2 176 5M14 11C62 8 118 8 158 10"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Collage Stage */}
              <div className="relative w-full max-w-[360px] sm:max-w-[400px] mx-auto flex items-center justify-center my-2">
                {/* Hot Pink "X X" Smiley Doodle (Top Left) */}
                <svg
                  viewBox="0 0 90 80"
                  fill="none"
                  className="absolute -top-6 -left-4 sm:-left-10 w-20 h-20 text-[#ff1f6d] z-20 pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    d="M14 20L32 36M32 20L14 36M50 18L68 34M68 18L50 34"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16 54C30 66 56 64 72 48"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Circular Rotating Text Stamp (Left Edge) */}
                <div
                  className="absolute -left-6 sm:-left-14 top-1/2 -translate-y-1/2 w-32 h-32 sm:w-36 sm:h-36 z-20 pointer-events-none select-none flex items-center justify-center"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 140 140" className="w-full h-full seal-spin text-[var(--studio-ink)]">
                    <defs>
                      <path
                        id="about-circle-text"
                        d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                      />
                    </defs>
                    <text
                      fill="currentColor"
                      fontSize="10.5"
                      fontWeight="800"
                      letterSpacing="2.4"
                    >
                      <textPath href="#about-circle-text">
                        VIDEO EDITOR · MOTION · ARTIST ·
                      </textPath>
                    </text>
                  </svg>
                  {/* Inner Hot Pink Emblem */}
                  <svg
                    viewBox="0 0 40 40"
                    fill="none"
                    className="absolute w-10 h-10 text-[#ff1f6d]"
                  >
                    <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="3.5" />
                    <path d="M12 26L28 14M16 14L24 26" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Hot Pink Organic Flame Squiggle (Bottom Right Behind Polaroid) */}
                <svg
                  viewBox="0 0 180 180"
                  fill="none"
                  className="absolute -bottom-10 -right-8 sm:-right-12 w-44 h-44 text-[#ff1f6d] z-0 pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    d="M35 155C72 152 108 138 122 108C136 78 106 42 124 18C144 42 154 78 142 115C130 150 90 172 35 155Z"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M84 128C96 106 86 78 96 58C108 72 112 96 102 118"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Crisp 12-Point Starburst Accent (Right Side) */}
                <div
                  className="absolute right-[-18px] sm:right-[-26px] top-[46%] z-20 pointer-events-none"
                  aria-hidden="true"
                >
                  <StarburstIcon className="w-16 h-16 text-[var(--studio-ink)] drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
                </div>

                {/* Expressive Sticker Badge (Top Right of Polaroid) */}
                <div
                  className="absolute -top-6 -right-2 sm:right-0 z-20 w-16 h-16 rounded-full bg-[#ffffff] text-[#0a0a0a] border-[3px] border-[#0a0a0a] shadow-lg flex items-center justify-center rotate-12 pointer-events-none"
                  aria-hidden="true"
                >
                  <DarkMonogramSvg className="w-9 h-9" />
                </div>

                {/* Main Polaroid Card with Photo */}
                <div className="polaroid-frame relative z-10 w-[260px] sm:w-[290px]">
                  <div className="aspect-[4/4.3] w-full bg-[#111] overflow-hidden border border-black/15">
                    <img
                      src="./830299404_1463873165628289_9008377580111556806_n.jpg"
                      alt="byDARK"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover grayscale contrast-125"
                    />
                  </div>

                  {/* Polaroid Bottom Handwritten Notes */}
                  <div className="pt-3.5 px-1 flex items-end justify-between gap-2 text-[#111]">
                    <div className="leading-none">
                      <span className="font-marker text-lg sm:text-xl tracking-tight border-b-2 border-[#111] pb-0.5 inline-block">
                        {portfolioData.profile.name}
                      </span>
                    </div>
                    <div className="text-right leading-tight">
                      <div className="font-handwriting text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                        PORTFOLIO:
                      </div>
                      <div className="font-marker text-sm sm:text-base tracking-tight border-b-2 border-[#111] pb-0.5 inline-block">
                        PT-EN
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT EDITORIAL BIO BLOCK (Matching Reference "HI!!" + Paragraphs + Geometric "L") */}
            <div className="lg:col-span-6 space-y-6 relative">
              <DoodleExclamationPair className="absolute -top-6 right-2 sm:right-4 w-10 h-12 sm:w-12 sm:h-14 text-[#ff1f6d]/85 rotate-12 pointer-events-none select-none" />
              <div className="space-y-4">
                <h2 className="font-display text-7xl sm:text-8xl lg:text-9xl font-extrabold tracking-wide leading-[0.9] text-[var(--studio-ink)]">
                  HI!!
                </h2>

                <p className="text-base sm:text-lg text-[var(--studio-ink)]/90 leading-relaxed max-w-md font-medium">
                  {displayBio}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <DoodleCoil className="w-14 h-10 sm:w-16 sm:h-11 text-[#ff1f6d]/80 -rotate-6 pointer-events-none select-none" />
                {/* Crisp White Geometric Corner "L" Block from Reference */}
                <div
                  className="w-10 h-14 sm:w-12 sm:h-16 border-l-[10px] border-b-[10px] border-[var(--studio-ink)] shrink-0"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* BOTTOM CENTERED MONOGRAM & PILL CONTACT STRIP (Exact Reference Echo) */}
          <div className="relative mt-16 pt-10 flex flex-col items-center gap-6">
            <div className="flex items-center gap-3">
              <DarkMonogramSvg className="w-8 h-8 text-[var(--studio-ink)]" />
              <div className="text-left leading-none">
                <div className="font-handwriting text-xl font-bold text-[var(--studio-ink)]">
                  byDARK
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-5 text-xs sm:text-sm">
              <a
                href={`mailto:${portfolioData.contacts.email}`}
                className="px-4 py-1.5 rounded-full border border-[var(--studio-border-strong)] text-[var(--studio-ink)] hover:border-[#ff1f6d] hover:text-[#ff1f6d] transition-colors no-underline"
              >
                {portfolioData.contacts.email}
              </a>

              <StarburstIcon className="w-3.5 h-3.5 text-[var(--studio-ink)] shrink-0" />

              <span className="text-[var(--studio-muted)] font-medium">
                {displayStatusText}
              </span>

              {primaryChannelUrl && (
                <>
                  <StarburstIcon className="w-3.5 h-3.5 text-[var(--studio-ink)] shrink-0" />
                  <a
                    href={primaryChannelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-1.5 rounded-full border border-[var(--studio-border-strong)] text-[var(--studio-ink)] hover:border-[#ff1f6d] hover:text-[#ff1f6d] transition-colors no-underline"
                  >
                    {primaryChannelLabel}
                  </a>
                </>
              )}
            </div>
          </div>

          {/* SOFTWARES & HABILIDADES STRIP */}
          <div className="relative mt-14 p-6 sm:p-8 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--studio-border)]">
            <DoodleHatchedBang className="hidden sm:block absolute -top-7 -right-4 w-9 h-12 text-[#ff1f6d]/90 rotate-12 pointer-events-none select-none" />
            <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
              <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] flex items-baseline gap-2">
                <span>{t.softwaresPrefix}</span>
                <span className="font-handwriting normal-case text-2xl sm:text-3xl text-[#ff1f6d]">
                  {t.workflowAccent}
                </span>
              </h3>
              <span className="font-handwriting text-lg text-[var(--studio-muted)]">
                {t.coreTools}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {portfolioData.skills.map((skill, i) => (
                <div key={i} className="space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[var(--studio-ink)]">
                      {skill.name}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#ff1f6d]">
                      {skill.pct}%
                    </span>
                  </div>
                  <div className="studio-meter-track">
                    <div
                      className="studio-meter-fill"
                      style={{ width: `${skill.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SEÇÃO 02: PROJETOS ── */}
      <section id="work" className="relative overflow-hidden py-20 lg:py-28 border-t border-[var(--studio-border)] bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <DoodleBolt className="hidden sm:block absolute -bottom-10 left-12 w-10 h-12 text-[#ff1f6d]/75 rotate-12 pointer-events-none select-none" />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 relative">
              <div className="font-handwriting text-xl sm:text-2xl font-bold text-[var(--studio-accent-bright)]">
                {t.workKicker}
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] flex flex-wrap items-baseline gap-x-3">
                <span>{t.workTitlePrefix}</span>
                <span className="font-handwriting normal-case text-5xl sm:text-6xl text-[var(--studio-accent-bright)]">
                  {t.workTitleAccent}
                </span>
                <DoodlePlayCircle className="inline-block w-11 h-11 text-[#ffffff] self-center -rotate-6 pointer-events-none select-none" />
              </h2>
            </div>
            <div className="flex items-center gap-3 text-sm text-[var(--studio-muted)] font-mono-tabular">
              <span>{t.videosCount(portfolioData.videos.length)}</span>
            </div>
          </div>

          {/* Bloco 1: Vídeos Longos (16:9) */}
          <div className="space-y-6 relative z-10">
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--studio-border)] pb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)]">
                {t.longVideosTitle}
              </h3>
              <span className="font-mono-tabular text-xs sm:text-sm text-[var(--studio-muted)]">
                {t.videosSubCount(longVideos.length)}
              </span>
            </div>

            {longVideos.length === 0 ? (
              <div className="p-8 rounded-xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] text-center text-sm text-[var(--studio-muted)]">
                {t.emptyLongVideos}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {longVideos.map((item, index) => (
                  <div
                    key={item.id || `long-${index}`}
                    onClick={() => handlePanelClick(item)}
                    className="group relative aspect-video rounded-xl overflow-hidden border border-[var(--studio-border)] bg-[var(--bg-secondary)] cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[var(--studio-accent-bright)]"
                    role="button"
                    tabIndex={0}
                    aria-label={t.playVideoAria(index + 1)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePanelClick(item);
                      }
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center">
                      <img
                        src={item.defaultThumb}
                        alt={t.projectAlt(index + 1)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <div className="studio-thumb-overlay" />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

                    <div
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 backdrop-blur-md border border-white/30 flex items-center justify-center text-white group-hover:bg-[#ff1f6d] group-hover:text-white group-hover:border-transparent transition-all duration-200"
                      aria-hidden="true"
                    >
                      <Play size={18} className="fill-current ml-0.5" />
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-zinc-200 pointer-events-none">
                      <span className="font-mono-tabular font-medium">
                        {String(index + 1).padStart(2, '0')} ·{' '}
                        {item.platform === 'tiktok' ? 'TikTok' : 'YouTube'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bloco 2: Shorts / Reels (9:16) */}
          <div className="mt-14 pt-12 border-t border-[var(--studio-border)] space-y-6 relative z-10">
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--studio-border)] pb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] flex items-baseline gap-2.5">
                <span>{t.shortsReelsTitle}</span>
              </h3>
              <span className="font-mono-tabular text-xs sm:text-sm text-[var(--studio-muted)]">
                {t.videosSubCount(shortVideos.length)}
              </span>
            </div>

            {shortVideos.length === 0 ? (
              <div className="p-8 rounded-xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] text-center text-sm text-[var(--studio-muted)]">
                {t.emptyShortsVideos}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {shortVideos.map((item, index) => (
                  <div
                    key={item.id || `short-${index}`}
                    onClick={() => handlePanelClick(item)}
                    className="group relative aspect-[9/16] rounded-xl overflow-hidden border border-[var(--studio-border)] bg-[var(--bg-secondary)] cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[var(--studio-accent-bright)]"
                    role="button"
                    tabIndex={0}
                    aria-label={t.playVideoAria(index + 1)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePanelClick(item);
                      }
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center">
                      <img
                        src={item.defaultThumb}
                        alt={t.projectAlt(index + 1)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <div className="studio-thumb-overlay" />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none" />

                    <div
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 backdrop-blur-md border border-white/30 flex items-center justify-center text-white group-hover:bg-[#ff1f6d] group-hover:text-white group-hover:border-transparent transition-all duration-200"
                      aria-hidden="true"
                    >
                      <Play size={18} className="fill-current ml-0.5" />
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-zinc-200 pointer-events-none">
                      <span className="font-mono-tabular font-medium">
                        {String(index + 1).padStart(2, '0')} ·{' '}
                        {item.platform === 'tiktok' ? 'TikTok' : 'Shorts'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SEÇÃO 03: ESPECIALIDADES ── */}
      <section id="domains" className="relative overflow-hidden py-20 lg:py-28 border-t border-[var(--studio-border)] bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <DoodleBolt className="hidden sm:block absolute -top-2 right-8 w-11 h-13 text-[#ff1f6d]/85 rotate-12 pointer-events-none select-none" />
          <DoodleSparkles className="hidden sm:block absolute -bottom-8 left-4 w-11 h-11 text-[#ffffff] rotate-12 pointer-events-none select-none" />
          <div className="space-y-2 mb-12">
            <div className="font-handwriting text-xl sm:text-2xl font-bold text-[var(--studio-accent-bright)]">
              {t.domainsKicker}
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] flex flex-wrap items-baseline gap-x-3">
              <span>{t.domainsTitlePrefix}</span>
              <span className="font-handwriting normal-case text-5xl sm:text-6xl text-[var(--studio-accent-bright)]">
                {t.domainsTitleAccent}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
            {portfolioData.domains.map((domain, i) => {
              const enDomain = lang === 'en' ? DEFAULT_DOMAIN_EN[domain.name] : undefined;
              const defaultPtDesc = DOMAINS.find((d) => d.name === domain.name)?.desc;
              const domainName = enDomain ? enDomain.name : domain.name;
              const domainDesc =
                enDomain && domain.desc === defaultPtDesc ? enDomain.desc : domain.desc;

              return (
                <div
                  key={i}
                  className="p-6 sm:p-7 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] hover:border-[var(--studio-accent-bright)] transition-colors duration-200"
                >
                  <div className="font-mono-tabular text-xs font-semibold text-[var(--studio-accent-bright)] mb-3">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[var(--studio-ink)] mb-2 leading-tight">
                    {domainName}
                  </h3>
                  <p className="text-sm text-[var(--studio-muted)] leading-relaxed">
                    {domainDesc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SEÇÃO 04: AVALIAÇÕES & DEPOIMENTOS ── */}
      <section
        id="testimonials"
        className="relative overflow-hidden py-20 lg:py-28 border-t border-[var(--studio-border)] bg-[var(--bg-primary)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <div className="font-handwriting text-xl sm:text-2xl font-bold text-[var(--studio-accent-bright)]">
                {t.reviewsKicker}
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] [text-wrap:balance] flex flex-wrap items-baseline gap-x-3">
                <span>{t.reviewsTitlePrefix}</span>
                <span className="font-handwriting normal-case text-5xl sm:text-6xl text-[var(--studio-accent-bright)]">
                  {t.reviewsTitleAccent}
                </span>
              </h2>

              {approvedTestimonials.length > 0 && (
                <div className="flex items-center gap-3 flex-wrap pt-1">
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--studio-ink)] font-mono-tabular">
                    {averageRating}
                  </span>
                  <div className="flex items-center gap-1" aria-label={`${averageRating} de 5 estrelas`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        className={
                          star <= Math.round(Number(averageRating))
                            ? 'text-[#ff1f6d] fill-[#ff1f6d]'
                            : 'text-zinc-700'
                        }
                      />
                    ))}
                  </div>
                  <span className="text-xs sm:text-sm text-[var(--studio-muted)]">
                    · {t.reviewsCount(approvedTestimonials.length)}
                  </span>
                </div>
              )}
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setIsTestimonialModalOpen(true)}
                className="btn-studio-primary text-sm"
              >
                <MessageSquarePlus size={16} />
                <span>{t.leaveReview}</span>
              </button>
            </div>
          </div>

          {approvedTestimonials.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] text-center space-y-4">
              <p className="text-sm sm:text-base text-[var(--studio-muted)]">
                {t.reviewsEmpty}
              </p>
              <button
                type="button"
                onClick={() => setIsTestimonialModalOpen(true)}
                className="btn-studio-secondary text-xs sm:text-sm"
              >
                <MessageSquarePlus size={15} />
                <span>{t.leaveReview}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {approvedTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="p-6 sm:p-7 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] hover:border-[var(--studio-accent-bright)] transition-colors duration-200 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1" aria-label={`${item.rating} de 5 estrelas`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            className={
                              star <= item.rating
                                ? 'text-[#ff1f6d] fill-[#ff1f6d]'
                                : 'text-zinc-700'
                            }
                          />
                        ))}
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-muted)]">
                        {item.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base text-[var(--studio-ink)]/90 leading-relaxed">
                      "{item.comment}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--studio-border)] flex items-center gap-3.5">
                    <div
                      className="w-11 h-11 rounded-full bg-[var(--bg-tertiary)] border border-[var(--studio-border-strong)] flex items-center justify-center font-display text-base font-extrabold tracking-wide text-[#ff1f6d] shrink-0 select-none"
                      aria-hidden="true"
                    >
                      {getInitials(item.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[var(--studio-ink)] truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-[var(--studio-muted)] truncate">
                        {item.role} · <span className="text-[#ff1f6d]">{item.projectType}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── SEÇÃO 05: CONTATO ── */}
      <section id="contact" className="relative overflow-hidden py-24 lg:py-32 border-t border-[var(--studio-border)] bg-[var(--bg-primary)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative">
          <DoodleSpeechDots className="hidden sm:block absolute -top-6 left-2 w-12 h-11 text-[#ffffff] -rotate-12 pointer-events-none select-none" />
          <DoodleStar className="hidden sm:block absolute -top-4 right-2 w-11 h-11 text-[#ff1f6d]/85 rotate-12 pointer-events-none select-none" />

          <div className="font-handwriting text-xl sm:text-2xl font-bold text-[var(--studio-accent-bright)] mb-3">
            {displayStatusText}
          </div>

          <h2 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)] [text-wrap:balance]">
            {t.contactTitlePrefix}{' '}
            <span className="font-handwriting normal-case text-6xl sm:text-7xl text-[var(--studio-accent-bright)]">
              {t.contactTitleAccent}
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[var(--studio-muted)] max-w-xl mx-auto leading-relaxed">
            {t.contactDesc}
          </p>

          <div className="mt-8 inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--studio-border)] flex-wrap justify-center">
            <Mail size={17} className="text-[var(--studio-accent-bright)] shrink-0" />
            <a
              href={`mailto:${portfolioData.contacts.email}`}
              className="text-sm sm:text-base font-medium text-[var(--studio-ink)] no-underline hover:text-[var(--studio-accent-bright)] transition-colors"
            >
              {portfolioData.contacts.email}
            </a>
            <button
              onClick={handleCopyEmail}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-md hover:border-[var(--studio-accent-bright)] flex items-center gap-1.5 cursor-pointer transition-colors"
              title={t.copyEmail}
            >
              {copiedEmail ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              <span>{copiedEmail ? t.copied : t.copy}</span>
            </button>
          </div>

          <div className="mt-8">
            <a
              href={`mailto:${portfolioData.contacts.email}?subject=Projeto%20de%20Video%20-%20byDARK`}
              className="btn-studio-primary text-sm sm:text-base px-7 py-3.5"
            >
              <span>{t.getInTouch}</span>
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
            {portfolioData.contacts.tiktok && (
              <a
                href={portfolioData.contacts.tiktok}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-full border border-[var(--studio-border)] bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:border-[var(--studio-accent-bright)] transition-colors no-underline"
                title="TikTok"
                aria-label="TikTok"
              >
                <svg fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64c.29 0 .58.04.85.12V9.38a6.33 6.33 0 00-.85-.06A6.34 6.34 0 003.15 15.66a6.34 6.34 0 009.68 5.37 6.27 6.27 0 002.9-5.36V8.71a8.18 8.18 0 005-1.78l-1.14-.24z" />
                </svg>
              </a>
            )}

            {portfolioData.contacts.instagram && (
              <a
                href={portfolioData.contacts.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-full border border-[var(--studio-border)] bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:border-[var(--studio-accent-bright)] transition-colors no-underline"
                title="Instagram"
                aria-label="Instagram"
              >
                <svg fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
            )}

            {portfolioData.contacts.discord && (
              <a
                href={portfolioData.contacts.discord}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-full border border-[var(--studio-border)] bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:border-[var(--studio-accent-bright)] transition-colors no-underline"
                title="Discord"
                aria-label="Discord"
              >
                <svg fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5">
                  <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" />
                </svg>
              </a>
            )}

            <a
              href={`mailto:${portfolioData.contacts.email}`}
              className="w-11 h-11 rounded-full border border-[var(--studio-border)] bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:border-[var(--studio-accent-bright)] transition-colors no-underline"
              title={`Email: ${portfolioData.contacts.email}`}
              aria-label={t.sendEmailAria}
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="mt-auto border-t border-[var(--studio-border)] bg-[var(--bg-primary)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <span
              onClick={handleFooterBadgeClick}
              className="font-handwriting text-xl font-bold tracking-wide text-[var(--studio-ink)] select-none touch-manipulation"
            >
              by<span className="text-[var(--studio-accent-bright)]">DARK</span>
            </span>

            <span className="text-xs text-[var(--studio-muted)]">
              {t.footerRights}
            </span>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-3.5 py-2 rounded-lg border border-[var(--studio-border)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:border-[var(--studio-accent-bright)] flex items-center gap-1.5 cursor-pointer transition-colors"
            title={t.backToTopTitle}
          >
            <ArrowUp size={14} />
            <span>{t.top}</span>
          </button>
        </div>
      </footer>

      {/* ── MODAL PLAYER DE VÍDEO ── */}
      {activeVideo && (() => {
        const isVertical = resolveVideoCategory(activeVideo) === 'short';
        return (
          <div
            className="studio-modal-backdrop"
            onClick={() => setActiveVideo(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className={`studio-modal-card ${isVertical ? 'max-w-[440px]' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-[var(--studio-border)] bg-[var(--bg-tertiary)] flex items-center justify-between">
                <span className="font-display text-sm font-bold text-[var(--studio-ink)]">
                  {activeVideo.platform === 'tiktok'
                    ? t.tiktokView
                    : isVertical
                    ? 'YouTube · Shorts / Reels'
                    : t.youtubeView}
                </span>
                <button
                  onClick={() => setActiveVideo(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--bg-secondary)] cursor-pointer transition-colors"
                  title={t.closePlayer}
                  aria-label={t.close}
                >
                  <X size={18} />
                </button>
              </div>

              {activeVideo.platform === 'tiktok' ? (
                <div className="w-full bg-black flex justify-center py-3">
                  <iframe
                    src={`https://www.tiktok.com/embed/v2/${activeVideo.videoId}`}
                    title="TikTok Video Player"
                    className="w-full max-w-[340px] h-[580px] border-0"
                    allow="autoplay; encrypted-media; fullscreen"
                    allowFullScreen
                  ></iframe>
                </div>
              ) : isVertical ? (
                <div className="w-full bg-black flex justify-center py-3">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0&modestbranding=1`}
                    title="YouTube Shorts Video Player"
                    className="w-full max-w-[340px] aspect-[9/16] border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              ) : (
                <div className="studio-modal-video-wrap">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0&modestbranding=1`}
                    title="YouTube Video Player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              <div className="px-5 py-3 bg-[var(--bg-tertiary)] border-t border-[var(--studio-border)] flex items-center justify-between flex-wrap gap-3 text-xs">
                <span className="text-[var(--studio-muted)]">
                  {t.playerFallback}
                </span>
                <a
                  href={activeVideo.directUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-studio-primary px-3.5 py-1.5 text-xs"
                >
                  <ExternalLink size={13} />
                  <span>{activeVideo.platform === 'tiktok' ? t.openTiktok : t.openYoutube}</span>
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {gateOpen && (
        <Suspense fallback={null}>
          <StudioGateModal
            isOpen={gateOpen}
            onClose={() => setGateOpen(false)}
            onSuccess={handleGateSuccess}
          />
        </Suspense>
      )}

      {workspaceOpen && accessToken && (
        <Suspense fallback={null}>
          <StudioWorkspace
            isOpen={workspaceOpen}
            onClose={() => setWorkspaceOpen(false)}
            onLogout={handleWorkspaceSignOut}
            sessionUser={sessionUser}
            data={portfolioData}
            onSave={handleSavePortfolioData}
            onReset={handleResetPortfolioData}
          />
        </Suspense>
      )}

      <TestimonialModal
        isOpen={isTestimonialModalOpen}
        onClose={() => setIsTestimonialModalOpen(false)}
        lang={lang}
        projectOptions={(portfolioData.domains || []).map((d) => d.name)}
        onSubmit={handlePublicTestimonialSubmit}
      />
    </div>
  );
}
