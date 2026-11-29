import React, { useState } from 'react';
import {
  X,
  Save,
  RotateCcw,
  LogOut,
  Film,
  User,
  Mail,
  Sliders,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Play,
  Cloud,
  Database,
  Copy,
  Check,
  BarChart3,
  MessageSquareQuote,
  Star,
  CheckCircle,
  EyeOff
} from 'lucide-react';
import {
  PortfolioData,
  VideoPanelItem,
  VideoCategory,
  TestimonialItem,
  TestimonialStatus,
  DEFAULT_PORTFOLIO_DATA,
  parseVideoUrl,
  resolveVideoCategory
} from '../data/portfolioData';
import {
  isSupabaseConfigured,
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  testSupabaseConnection
} from '../services/portfolioService';

interface StudioWorkspaceProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  sessionUser?: string | null;
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<{ success: boolean; message: string; source: string } | boolean | void>;
  onReset?: () => Promise<PortfolioData | void>;
  playClickSound?: (type?: 'pop' | 'action' | 'click') => void;
}

type TabType = 'videos' | 'profile' | 'contacts' | 'domains' | 'testimonials' | 'cloud';

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  isOpen,
  onClose,
  onLogout,
  sessionUser,
  data,
  onSave,
  onReset,
  playClickSound
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('videos');
  const [formData, setFormData] = useState<PortfolioData>(data);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<VideoPanelItem | null>(null);

  const [isCloudActive, setIsCloudActive] = useState<boolean>(() => isSupabaseConfigured());
  const [supabaseUrlInput, setSupabaseUrlInput] = useState(() => getSupabaseConfig()?.url || '');
  const [supabaseKeyInput, setSupabaseKeyInput] = useState(() => getSupabaseConfig()?.anonKey || '');
  const [isTestingCloud, setIsTestingCloud] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Moderation state for testimonials
  const [testimonialFilter, setTestimonialFilter] = useState<TestimonialStatus>('pending');
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  React.useEffect(() => {
    setFormData(data);
  }, [data]);

  React.useEffect(() => {
    const clientConfigured = isSupabaseConfigured();
    setIsCloudActive(clientConfigured);
    const cfg = getSupabaseConfig();
    if (cfg) {
      setSupabaseUrlInput(cfg.url);
      setSupabaseKeyInput(cfg.anonKey);
    }
    setConfirmingReset(false);

    if (isOpen && !clientConfigured) {
      fetch('/api/studio/status', { cache: 'no-cache' })
        .then((res) => (res.ok ? res.json() : null))
        .then((status) => {
          if (status?.cloudConfigured) {
            setIsCloudActive(true);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const handleTestAndSaveCloud = async () => {
    if (!supabaseUrlInput.trim() || !supabaseKeyInput.trim()) {
      setCloudStatusMsg({
        type: 'error',
        text: 'Preencha a URL do projeto (https://...) e a chave anon antes de testar.'
      });
      return;
    }

    if (playClickSound) playClickSound('action');
    setIsTestingCloud(true);
    setCloudStatusMsg(null);

    try {
      const res = await testSupabaseConnection(supabaseUrlInput, supabaseKeyInput);
      if (res.success) {
        saveSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
        setIsCloudActive(true);
        setCloudStatusMsg({
          type: res.tableReady ? 'success' : 'warning',
          text: res.message
        });
        if (res.tableReady) {
          try {
            await onSave(formData);
          } catch {}
        }
      } else {
        setCloudStatusMsg({
          type: 'error',
          text: res.message
        });
      }
    } catch (err: any) {
      setCloudStatusMsg({
        type: 'error',
        text: err?.message || 'Falha ao conectar com o Supabase.'
      });
    } finally {
      setIsTestingCloud(false);
    }
  };

  const handleDisconnectCloud = () => {
    if (playClickSound) playClickSound('pop');
    clearSupabaseConfig();
    setSupabaseUrlInput('');
    setSupabaseKeyInput('');
    setIsCloudActive(false);
    setCloudStatusMsg({
      type: 'warning',
      text: 'Supabase desconectado do navegador. O site continuará salvando localmente de forma persistente.'
    });
  };

  if (!isOpen) return null;

  const handleVideoUrlChange = (index: number, newUrl: string) => {
    const updatedVideos = [...formData.videos];
    const current = updatedVideos[index];
    const parsed = parseVideoUrl(newUrl);

    if (parsed) {
      updatedVideos[index] = {
        ...current,
        ...parsed,
        directUrl: newUrl
      };
    } else {
      updatedVideos[index] = {
        ...current,
        directUrl: newUrl
      };
    }

    setFormData({
      ...formData,
      videos: updatedVideos
    });
  };

  const handleVideoFieldChange = (index: number, field: keyof VideoPanelItem, value: any) => {
    const updatedVideos = [...formData.videos];
    updatedVideos[index] = {
      ...updatedVideos[index],
      [field]: value
    };
    setFormData({
      ...formData,
      videos: updatedVideos
    });
  };

  const handleVideoCategoryChange = (index: number, category: VideoCategory) => {
    const updatedVideos = [...formData.videos];
    updatedVideos[index] = {
      ...updatedVideos[index],
      category,
      aspectRatio: category === 'short' ? '9:16' : '16:9'
    };
    setFormData({
      ...formData,
      videos: updatedVideos
    });
  };

  const handleAddVideoSlot = (defaultCategory: VideoCategory = 'long') => {
    if (playClickSound) playClickSound('pop');
    const newSlot: VideoPanelItem =
      defaultCategory === 'short'
        ? {
            id: `panel-${Date.now()}`,
            platform: 'tiktok',
            videoId: '7623940966507957524',
            directUrl: 'https://www.tiktok.com/@by_darkz/video/7623940966507957524',
            aspectRatio: '9:16',
            category: 'short',
            defaultThumb: '/tiktok-cover.jpg'
          }
        : {
            id: `panel-${Date.now()}`,
            platform: 'youtube',
            videoId: 'HUl4jGHsWRI',
            youtubeId: 'HUl4jGHsWRI',
            directUrl: 'https://www.youtube.com/watch?v=HUl4jGHsWRI',
            aspectRatio: '16:9',
            category: 'long',
            defaultThumb: 'https://img.youtube.com/vi/HUl4jGHsWRI/hqdefault.jpg'
          };
    setFormData({
      ...formData,
      videos: [...formData.videos, newSlot]
    });
  };

  const handleRemoveVideoSlot = (index: number) => {
    if (formData.videos.length <= 1) {
      setFeedback({
        type: 'error',
        message: 'É necessário manter pelo menos 1 slot de vídeo no portfólio.'
      });
      return;
    }
    if (playClickSound) playClickSound('click');
    const updated = formData.videos.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      videos: updated
    });
  };

  const handleSaveAll = async () => {
    if (playClickSound) playClickSound('action');
    setIsSaving(true);
    setFeedback(null);

    try {
      const result = await onSave(formData);
      if (typeof result === 'object' && result !== null && 'message' in result) {
        setFeedback({
          type: result.success ? 'success' : 'error',
          message: result.message
        });
      } else {
        setFeedback({
          type: 'success',
          message: isCloudActive
            ? 'Alterações gravadas permanentemente no Supabase Cloud.'
            : 'Alterações gravadas com sucesso.'
        });
      }
      setTimeout(() => setFeedback(null), 6000);
    } catch (err: any) {
      if (playClickSound) playClickSound('click');
      setFeedback({
        type: 'error',
        message: err?.message || 'Falha ao salvar alterações. Verifique sua conexão ou credenciais.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    if (playClickSound) playClickSound('pop');
    setConfirmingReset(false);
    setIsSaving(true);
    setFeedback(null);
    try {
      if (onReset) {
        const res = await onReset();
        if (res) setFormData(res);
        else setFormData(DEFAULT_PORTFOLIO_DATA);
      } else {
        setFormData(DEFAULT_PORTFOLIO_DATA);
        await onSave(DEFAULT_PORTFOLIO_DATA);
      }
      setFeedback({
        type: 'success',
        message: 'Dados padrão restaurados com sucesso.'
      });
      setTimeout(() => setFeedback(null), 4500);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Falha ao restaurar dados padrão.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const testimonialsList = formData.testimonials || [];
  const pendingReviewsCount = testimonialsList.filter((item) => item.status === 'pending').length;
  const approvedReviewsCount = testimonialsList.filter((item) => item.status === 'approved').length;
  const rejectedReviewsCount = testimonialsList.filter((item) => item.status === 'rejected').length;

  const persistTestimonialsUpdate = async (updatedTestimonials: TestimonialItem[], successMsg: string) => {
    const nextData: PortfolioData = {
      ...formData,
      testimonials: updatedTestimonials
    };
    setFormData(nextData);
    try {
      await onSave(nextData);
      setFeedback({ type: 'success', message: successMsg });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Erro ao atualizar avaliações.'
      });
    }
  };

  const handleTestimonialStatusChange = async (id: string, status: TestimonialStatus) => {
    if (playClickSound) playClickSound('action');
    const updated = testimonialsList.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    const label =
      status === 'approved'
        ? 'Avaliação aprovada e publicada na página principal.'
        : status === 'rejected'
        ? 'Avaliação ocultada e movida para Rejeitadas.'
        : 'Avaliação movida para Pendentes.';
    await persistTestimonialsUpdate(updated, label);
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (confirmDeleteReviewId !== id) {
      setConfirmDeleteReviewId(id);
      return;
    }
    if (playClickSound) playClickSound('click');
    setConfirmDeleteReviewId(null);
    const updated = testimonialsList.filter((item) => item.id !== id);
    await persistTestimonialsUpdate(updated, 'Avaliação excluída permanentemente.');
  };

  const sqlSetupScript = `-- 1. Tabela pública do portfólio (leitura pública, escrita segura via API Vercel)
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir salvar alterações anon" ON public.portfolio_settings;
DROP POLICY IF EXISTS "Permitir leitura pública" ON public.portfolio_settings;
CREATE POLICY "Permitir leitura pública"
ON public.portfolio_settings
FOR SELECT
USING (true);

-- 2. Tabela privada de credenciais admin (acessada apenas pela API Vercel)
CREATE TABLE IF NOT EXISTS public.studio_auth (
  id TEXT PRIMARY KEY DEFAULT 'primary',
  username TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.studio_auth ENABLE ROW LEVEL SECURITY;`;

  const copySqlToClipboard = () => {
    if (playClickSound) playClickSound('click');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(sqlSetupScript).catch(() => {});
    }
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const inputClass =
    'w-full px-3 py-2 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-lg text-sm focus:outline-none focus:border-[var(--studio-accent)] transition-colors';

  return (
    <div
      className="studio-modal-backdrop overflow-y-auto py-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-workspace-title"
    >
      <div
        className="studio-modal-card max-w-5xl w-full my-auto mx-4 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--studio-border)] bg-[var(--bg-tertiary)] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 id="studio-workspace-title" className="font-display text-lg font-bold tracking-tight text-[var(--studio-ink)]">
                Painel de Gerenciamento
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('cloud')}
                className={`text-xs font-medium px-2.5 py-0.5 rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isCloudActive
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20'
                }`}
                title="Gerenciar sincronização em nuvem"
              >
                {isCloudActive ? <Database size={12} /> : <Cloud size={12} />}
                <span>{isCloudActive ? 'Supabase Ativo' : 'Armazenamento Local'}</span>
              </button>
            </div>
            <p className="text-xs text-[var(--studio-muted)] mt-0.5">
              {sessionUser ? `Sessão autenticada como ${sessionUser}` : 'Sessão autenticada'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                if (playClickSound) playClickSound('click');
                onLogout();
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 border border-red-500/25 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Encerrar sessão"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sair</span>
            </button>

            <button
              onClick={() => {
                if (playClickSound) playClickSound('pop');
                onClose();
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              title="Fechar painel"
              aria-label="Fechar painel"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 pb-0 border-b border-[var(--studio-border)] bg-[var(--bg-secondary)] overflow-x-auto shrink-0">
          {[
            { id: 'videos' as TabType, label: `Vídeos (${formData.videos.length})`, icon: Film },
            { id: 'profile' as TabType, label: 'Perfil & Bio', icon: User },
            { id: 'contacts' as TabType, label: 'Contatos', icon: Mail },
            { id: 'domains' as TabType, label: 'Especialidades', icon: Sparkles },
            {
              id: 'testimonials' as TabType,
              label: 'Gerenciar Avaliações',
              icon: MessageSquareQuote,
              badge: pendingReviewsCount
            },
            { id: 'cloud' as TabType, label: 'Nuvem & Vercel', icon: Database }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (playClickSound) playClickSound('click');
                  setActiveTab(tab.id);
                }}
                className={`px-3.5 py-2.5 text-xs font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[var(--studio-accent)] text-[var(--studio-ink)]'
                    : 'border-transparent text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold font-mono-tabular rounded-full bg-[#ff1f6d] text-white leading-none">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[var(--bg-primary)]">
          {feedback && (
            <div
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                  : 'bg-red-500/10 text-red-500 border-red-500/30'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {feedback.type === 'success' ? (
                  <CheckCircle2 size={18} className="shrink-0" />
                ) : (
                  <AlertCircle size={18} className="shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
              <button
                onClick={() => setFeedback(null)}
                className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
              >
                Fechar
              </button>
            </div>
          )}

          {/* TAB 1: VÍDEOS */}
          {activeTab === 'videos' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3 p-4 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl">
                <p className="text-xs sm:text-sm text-[var(--studio-muted)]">
                  Links de TikTok e YouTube Shorts vão automaticamente para <strong className="text-[var(--studio-ink)]">Shorts / Reels</strong>, com ajuste manual em cada card.
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleAddVideoSlot('long')}
                    className="btn-studio-secondary px-3.5 py-2 text-xs"
                  >
                    <Plus size={14} /> Vídeo Longo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddVideoSlot('short')}
                    className="btn-studio-primary px-3.5 py-2 text-xs"
                  >
                    <Plus size={14} /> Short / Reel
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.videos.map((video, idx) => {
                  const currentCategory = resolveVideoCategory(video);
                  const isShort = currentCategory === 'short';

                  return (
                    <div
                      key={video.id || idx}
                      className="p-4 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-accent)]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-medium text-[var(--studio-muted)]">
                            {isShort ? 'Shorts / Reels · 9:16' : 'Vídeo Longo · 16:9'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewVideo(video)}
                            className="px-2.5 py-1 bg-[var(--bg-tertiary)] text-[var(--studio-ink)] font-medium text-xs border border-[var(--studio-border)] rounded-md hover:border-[var(--studio-accent)] flex items-center gap-1 cursor-pointer transition-colors"
                            title="Pré-visualizar vídeo"
                          >
                            <Play size={11} /> Testar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveVideoSlot(idx)}
                            className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md cursor-pointer transition-colors"
                            title="Excluir vídeo"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[var(--studio-muted)]">
                          Link do Vídeo
                        </label>
                        <input
                          type="url"
                          value={video.directUrl}
                          onChange={(e) => handleVideoUrlChange(idx, e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... ou tiktok.com/..."
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[var(--studio-muted)]">
                            Categoria
                          </label>
                          <select
                            value={currentCategory}
                            onChange={(e) =>
                              handleVideoCategoryChange(idx, e.target.value as VideoCategory)
                            }
                            className={inputClass}
                          >
                            <option value="long">Vídeos Longos (16:9)</option>
                            <option value="short">Shorts / Reels (9:16)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[var(--studio-muted)]">
                            Plataforma
                          </label>
                          <select
                            value={video.platform}
                            onChange={(e) => {
                              const plat = e.target.value as 'youtube' | 'tiktok';
                              const updatedVideos = [...formData.videos];
                              updatedVideos[idx] = {
                                ...updatedVideos[idx],
                                platform: plat,
                                ...(plat === 'tiktok'
                                  ? { category: 'short' as VideoCategory, aspectRatio: '9:16' as const }
                                  : {})
                              };
                              setFormData({
                                ...formData,
                                videos: updatedVideos
                              });
                            }}
                            className={inputClass}
                          >
                            <option value="youtube">YouTube</option>
                            <option value="tiktok">TikTok</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[var(--studio-muted)]">
                            ID do Vídeo
                          </label>
                          <input
                            type="text"
                            value={video.videoId}
                            onChange={(e) => {
                              handleVideoFieldChange(idx, 'videoId', e.target.value);
                              if (video.platform === 'youtube') {
                                handleVideoFieldChange(
                                  idx,
                                  'defaultThumb',
                                  `https://img.youtube.com/vi/${e.target.value}/hqdefault.jpg`
                                );
                              }
                            }}
                            className={`${inputClass} font-mono-tabular`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[var(--studio-muted)]">
                          URL da Thumbnail
                        </label>
                        <input
                          type="url"
                          value={video.defaultThumb}
                          onChange={(e) => handleVideoFieldChange(idx, 'defaultThumb', e.target.value)}
                          placeholder="URL da imagem de capa"
                          className={inputClass}
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <div
                          className={`${
                            isShort ? 'w-9 h-14' : 'w-16 h-10'
                          } rounded-md border border-[var(--studio-border)] bg-black overflow-hidden shrink-0 flex items-center justify-center`}
                        >
                          <img
                            src={video.defaultThumb}
                            alt="Miniatura"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                        <span className="text-xs text-[var(--studio-muted)] font-mono-tabular truncate">
                          {video.videoId ? `ID: ${video.videoId}` : 'Sem ID detectado'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: PERFIL & BIO */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4">
                <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)] flex items-center gap-2">
                  <User size={16} className="text-[var(--studio-accent)]" /> Identidade & Apresentação
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--studio-muted)]">
                      Nome Artístico
                    </label>
                    <input
                      type="text"
                      value={formData.profile.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          profile: { ...formData.profile, name: e.target.value }
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--studio-muted)]">
                      Especialidade Principal (Subtítulo)
                    </label>
                    <input
                      type="text"
                      value={formData.profile.heroBadge}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          profile: { ...formData.profile, heroBadge: e.target.value }
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">
                    Frase de Destaque (Hero)
                  </label>
                  <input
                    type="text"
                    value={formData.profile.tagline}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        profile: { ...formData.profile, tagline: e.target.value }
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">
                    Biografia (Sobre Mim)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.profile.bio}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        profile: { ...formData.profile, bio: e.target.value }
                      })
                    }
                    className={`${inputClass} leading-relaxed`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--studio-muted)]">
                      Status de Disponibilidade
                    </label>
                    <input
                      type="text"
                      value={formData.profile.statusText}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          profile: { ...formData.profile, statusText: e.target.value }
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-5">
                    <input
                      type="checkbox"
                      id="avail-check"
                      checked={formData.profile.availableForProjects}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          profile: { ...formData.profile, availableForProjects: e.target.checked }
                        })
                      }
                      className="w-4 h-4 accent-[var(--studio-accent)] rounded cursor-pointer"
                    />
                    <label htmlFor="avail-check" className="text-xs font-medium text-[var(--studio-ink)] cursor-pointer">
                      Disponível para novos projetos
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4">
                <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)] flex items-center gap-2">
                  <BarChart3 size={16} className="text-[var(--studio-accent)]" /> Métricas em Destaque
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {formData.stats.map((st, i) => (
                    <div
                      key={i}
                      className="p-3 bg-[var(--bg-tertiary)] border border-[var(--studio-border)] rounded-lg space-y-2"
                    >
                      <div className="space-y-1">
                        <label className="text-xs text-[var(--studio-muted)]">Valor</label>
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const newStats = [...formData.stats];
                            newStats[i].value = e.target.value;
                            setFormData({ ...formData, stats: newStats });
                          }}
                          className={`${inputClass} font-mono-tabular`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-[var(--studio-muted)]">Descrição</label>
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const newStats = [...formData.stats];
                            newStats[i].label = e.target.value;
                            setFormData({ ...formData, stats: newStats });
                          }}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4">
                <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)] flex items-center gap-2">
                  <Sliders size={16} className="text-[var(--studio-accent)]" /> Softwares & Domínio Técnico
                </h3>
                <div className="space-y-3">
                  {formData.skills.map((sk, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-3 border border-[var(--studio-border)] rounded-lg"
                    >
                      <input
                        type="text"
                        value={sk.name}
                        onChange={(e) => {
                          const newSkills = [...formData.skills];
                          newSkills[i].name = e.target.value;
                          setFormData({ ...formData, skills: newSkills });
                        }}
                        className="w-40 px-2.5 py-1.5 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-md text-xs font-medium"
                      />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sk.pct}
                        onChange={(e) => {
                          const newSkills = [...formData.skills];
                          newSkills[i].pct = Number(e.target.value);
                          setFormData({ ...formData, skills: newSkills });
                        }}
                        className="flex-1 accent-[var(--studio-accent)] cursor-pointer"
                      />
                      <span className="w-12 text-right font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                        {sk.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTATOS */}
          {activeTab === 'contacts' && (
            <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4">
              <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)] flex items-center gap-2">
                <Mail size={16} className="text-[var(--studio-accent)]" /> Canais de Comunicação
              </h3>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">E-mail Profissional</label>
                  <input
                    type="email"
                    value={formData.contacts.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contacts: { ...formData.contacts, email: e.target.value }
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">TikTok</label>
                  <input
                    type="url"
                    value={formData.contacts.tiktok}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contacts: { ...formData.contacts, tiktok: e.target.value }
                      })
                    }
                    placeholder="https://www.tiktok.com/@..."
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">Instagram</label>
                  <input
                    type="url"
                    value={formData.contacts.instagram}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contacts: { ...formData.contacts, instagram: e.target.value }
                      })
                    }
                    placeholder="https://instagram.com/..."
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">Discord</label>
                  <input
                    type="url"
                    value={formData.contacts.discord}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contacts: { ...formData.contacts, discord: e.target.value }
                      })
                    }
                    placeholder="https://discord.com/users/..."
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--studio-muted)]">YouTube</label>
                  <input
                    type="url"
                    value={formData.contacts.youtube}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contacts: { ...formData.contacts, youtube: e.target.value }
                      })
                    }
                    placeholder="https://www.youtube.com/@..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ESPECIALIDADES */}
          {activeTab === 'domains' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formData.domains.map((dom, i) => (
                <div
                  key={i}
                  className="p-4 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-accent)] px-1.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={dom.name}
                      onChange={(e) => {
                        const newDoms = [...formData.domains];
                        newDoms[i].name = e.target.value;
                        setFormData({ ...formData, domains: newDoms });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={dom.desc}
                    onChange={(e) => {
                      const newDoms = [...formData.domains];
                      newDoms[i].desc = e.target.value;
                      setFormData({ ...formData, domains: newDoms });
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: GERENCIAR AVALIAÇÕES */}
          {activeTab === 'testimonials' && (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="flex items-center justify-between flex-wrap gap-3 p-4 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl">
                <div className="flex items-center gap-1.5 p-1 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg flex-wrap">
                  {[
                    { id: 'pending' as TestimonialStatus, label: 'Pendentes', count: pendingReviewsCount },
                    { id: 'approved' as TestimonialStatus, label: 'Aprovadas', count: approvedReviewsCount },
                    { id: 'rejected' as TestimonialStatus, label: 'Rejeitadas', count: rejectedReviewsCount }
                  ].map((flt) => {
                    const isActive = testimonialFilter === flt.id;
                    return (
                      <button
                        key={flt.id}
                        type="button"
                        onClick={() => {
                          setTestimonialFilter(flt.id);
                          setConfirmDeleteReviewId(null);
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[var(--studio-accent)] text-white'
                            : 'text-[var(--studio-muted)] hover:text-[var(--studio-ink)]'
                        }`}
                      >
                        <span>{flt.label}</span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono-tabular rounded-full leading-none ${
                            isActive
                              ? 'bg-black/25 text-white'
                              : flt.id === 'pending' && flt.count > 0
                              ? 'bg-[#ff1f6d] text-white'
                              : 'bg-[var(--bg-tertiary)] text-[var(--studio-muted)]'
                          }`}
                        >
                          {flt.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[var(--studio-muted)]">
                  Apenas avaliações <strong className="text-[var(--studio-ink)]">Aprovadas</strong> aparecem no site público.
                </p>
              </div>

              {/* Filtered List */}
              {(() => {
                const filtered = testimonialsList.filter((item) => item.status === testimonialFilter);
                if (filtered.length === 0) {
                  return (
                    <div className="p-10 text-center bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-2">
                      <MessageSquareQuote size={28} className="mx-auto text-[var(--studio-muted)]" />
                      <p className="text-sm font-medium text-[var(--studio-ink)]">
                        Nenhuma avaliação em "{testimonialFilter === 'pending' ? 'Pendentes' : testimonialFilter === 'approved' ? 'Aprovadas' : 'Rejeitadas'}".
                      </p>
                      <p className="text-xs text-[var(--studio-muted)]">
                        Novos depoimentos enviados pelo portfólio aparecerão em Pendentes para sua aprovação.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {filtered.map((item) => {
                      const isConfirmingDelete = confirmDeleteReviewId === item.id;
                      const formattedDate = new Date(item.createdAt).toLocaleDateString('pt-PT', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      });

                      return (
                        <div
                          key={item.id}
                          className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4"
                        >
                          <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <span className="font-semibold text-sm text-[var(--studio-ink)]">
                                  {item.name}
                                </span>
                                <span className="text-xs text-[var(--studio-muted)]">
                                  · {item.role}
                                </span>
                              </div>
                              <div className="text-xs text-[var(--studio-muted)] flex items-center gap-2 flex-wrap">
                                <span className="text-[#ff1f6d] font-medium">{item.projectType}</span>
                                <span>·</span>
                                <span className="font-mono-tabular">{formattedDate}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={15}
                                  className={
                                    star <= item.rating
                                      ? 'text-[#ff1f6d] fill-[#ff1f6d]'
                                      : 'text-zinc-600'
                                  }
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-sm text-[var(--studio-ink)]/90 leading-relaxed">
                            "{item.comment}"
                          </p>

                          <div className="pt-3 border-t border-[var(--studio-border)] flex items-center justify-between flex-wrap gap-2">
                            <span className="text-xs font-medium text-[var(--studio-muted)]">
                              Status:{' '}
                              <strong
                                className={
                                  item.status === 'approved'
                                    ? 'text-emerald-400'
                                    : item.status === 'rejected'
                                    ? 'text-red-400'
                                    : 'text-amber-400'
                                }
                              >
                                {item.status === 'approved'
                                  ? 'Aprovada'
                                  : item.status === 'rejected'
                                  ? 'Rejeitada'
                                  : 'Pendente'}
                              </strong>
                            </span>

                            <div className="flex items-center gap-2 flex-wrap">
                              {item.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleTestimonialStatusChange(item.id, 'approved')}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 flex items-center gap-1.5 cursor-pointer transition-colors"
                                >
                                  <CheckCircle size={13} />
                                  <span>Aprovar</span>
                                </button>
                              )}

                              {item.status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => handleTestimonialStatusChange(item.id, 'rejected')}
                                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--studio-muted)] border border-[var(--studio-border)] hover:text-amber-400 hover:border-amber-500/40 flex items-center gap-1.5 cursor-pointer transition-colors"
                                >
                                  <EyeOff size={13} />
                                  <span>{item.status === 'approved' ? 'Ocultar' : 'Rejeitar'}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteTestimonial(item.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  isConfirmingDelete
                                    ? 'bg-red-500/20 text-red-400 border-red-500/50'
                                    : 'text-red-400 border-red-500/25 hover:bg-red-500/10'
                                }`}
                              >
                                <Trash2 size={13} />
                                <span>{isConfirmingDelete ? 'Confirmar exclusão?' : 'Excluir'}</span>
                              </button>

                              {isConfirmingDelete && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReviewId(null)}
                                  className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-ink)] px-1.5 cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 6: NUVEM & VERCEL */}
          {activeTab === 'cloud' && (
            <div className="space-y-5">
              <div
                className={`p-4 border rounded-xl ${
                  isCloudActive
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-amber-500/10 border-amber-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  {isCloudActive ? (
                    <Database size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Cloud size={20} className="text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-semibold text-[var(--studio-ink)]">
                      {isCloudActive
                        ? 'Supabase Cloud conectado'
                        : 'Armazenamento local ativo (Configure Supabase para produção na Vercel)'}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--studio-muted)] leading-relaxed">
                      {isCloudActive
                        ? 'Todas as alterações são sincronizadas em nuvem e no navegador, permanecendo ativas para qualquer visitante na Vercel.'
                        : 'No preview local os dados são salvos automaticamente. Para persistir alterações e login em nuvem ao hospedar na Vercel, conecte seu projeto Supabase abaixo.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-4">
                <div className="border-b border-[var(--studio-border)] pb-3 flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-display text-sm font-semibold text-[var(--studio-ink)] flex items-center gap-2">
                    <Database size={16} className="text-[var(--studio-accent)]" />
                    <span>Conectar Supabase em Tempo Real</span>
                  </h4>
                  {isCloudActive && (
                    <span className="text-xs font-medium text-emerald-500">Conectado</span>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--studio-muted)]">
                      Project URL
                    </label>
                    <input
                      type="url"
                      value={supabaseUrlInput}
                      onChange={(e) => setSupabaseUrlInput(e.target.value)}
                      placeholder="https://xyzcompany.supabase.co"
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--studio-muted)]">
                      Anon Public Key
                    </label>
                    <input
                      type="password"
                      value={supabaseKeyInput}
                      onChange={(e) => setSupabaseKeyInput(e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>

                  {cloudStatusMsg && (
                    <div
                      className={`p-3 rounded-lg border text-xs font-medium ${
                        cloudStatusMsg.type === 'success'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : cloudStatusMsg.type === 'warning'
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                          : 'bg-red-500/10 text-red-500 border-red-500/30'
                      }`}
                    >
                      {cloudStatusMsg.text}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1 flex-wrap">
                    <button
                      onClick={handleTestAndSaveCloud}
                      disabled={isTestingCloud}
                      className="btn-studio-primary px-4 py-2 text-xs disabled:opacity-50"
                    >
                      <Database size={14} />
                      <span>{isTestingCloud ? 'Testando...' : 'Testar e Ativar Supabase'}</span>
                    </button>

                    {isCloudActive && (
                      <button
                        onClick={handleDisconnectCloud}
                        className="px-3.5 py-2 text-xs font-medium text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500/10 cursor-pointer transition-colors"
                      >
                        Desconectar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--studio-border)] rounded-xl space-y-5">
                <h4 className="font-display text-sm font-semibold text-[var(--studio-ink)] border-b border-[var(--studio-border)] pb-2.5">
                  Configuração na Vercel (Passo a Passo)
                </h4>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--studio-ink)]">
                    01. Crie um projeto gratuito no Supabase
                  </div>
                  <p className="text-xs text-[var(--studio-muted)]">
                    Acesse{' '}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-[var(--studio-ink)]"
                    >
                      supabase.com
                    </a>{' '}
                    e crie um novo projeto.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-semibold text-[var(--studio-ink)]">
                      02. Execute o SQL no SQL Editor do Supabase
                    </span>
                    <button
                      onClick={copySqlToClipboard}
                      className="px-3 py-1 bg-[var(--bg-tertiary)] text-[var(--studio-ink)] font-medium text-xs border border-[var(--studio-border)] rounded-md flex items-center gap-1.5 cursor-pointer hover:border-[var(--studio-accent)]"
                    >
                      {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedSql ? 'Copiado' : 'Copiar SQL'}</span>
                    </button>
                  </div>
                  <pre className="p-3 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg text-[11px] font-mono-tabular overflow-x-auto text-[var(--studio-muted)]">
                    {sqlSetupScript}
                  </pre>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--studio-ink)]">
                    03. Configure as variáveis de ambiente na Vercel
                  </div>
                  <p className="text-xs text-[var(--studio-muted)]">
                    No painel da Vercel em Project Settings &gt; Environment Variables, adicione:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono-tabular">
                    <div className="p-3 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg">
                      <div className="text-[11px] text-[var(--studio-muted)]">Frontend</div>
                      <div className="font-semibold text-[var(--studio-ink)] select-all mt-0.5">
                        VITE_SUPABASE_URL
                      </div>
                    </div>
                    <div className="p-3 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg">
                      <div className="text-[11px] text-[var(--studio-muted)]">Frontend</div>
                      <div className="font-semibold text-[var(--studio-ink)] select-all mt-0.5">
                        VITE_SUPABASE_ANON_KEY
                      </div>
                    </div>
                    <div className="p-3 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg">
                      <div className="text-[11px] text-[var(--studio-muted)]">Servidor API</div>
                      <div className="font-semibold text-[var(--studio-ink)] select-all mt-0.5">
                        SUPABASE_URL
                      </div>
                    </div>
                    <div className="p-3 bg-[var(--bg-primary)] border border-[var(--studio-border)] rounded-lg">
                      <div className="text-[11px] text-[var(--studio-muted)]">Servidor API (Privada)</div>
                      <div className="font-semibold text-[var(--studio-ink)] select-all mt-0.5">
                        SUPABASE_SERVICE_ROLE_KEY
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[var(--studio-border)] bg-[var(--bg-tertiary)] flex items-center justify-between flex-wrap gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDefaults}
              className={`px-3.5 py-2 text-xs font-medium border rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
                confirmingReset
                  ? 'bg-red-500/15 text-red-500 border-red-500/40'
                  : 'bg-[var(--bg-secondary)] text-[var(--studio-muted)] border-[var(--studio-border)] hover:text-[var(--studio-ink)]'
              }`}
            >
              <RotateCcw size={14} />
              <span>{confirmingReset ? 'Confirmar restauração?' : 'Restaurar Padrões'}</span>
            </button>
            {confirmingReset && (
              <button
                onClick={() => setConfirmingReset(false)}
                className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-ink)] px-2 cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                if (playClickSound) playClickSound('pop');
                onClose();
              }}
              className="btn-studio-secondary px-4 py-2 text-xs"
            >
              Cancelar
            </button>

            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="btn-studio-primary px-5 py-2 text-xs disabled:opacity-50"
            >
              <Save size={14} />
              <span>{isSaving ? 'Salvando...' : 'Salvar alterações'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewVideo && (
        <div
          className="fixed inset-0 z-[1100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewVideo(null)}
        >
          <div
            className="studio-modal-card max-w-xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[var(--studio-border)] bg-[var(--bg-tertiary)] flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[var(--studio-ink)]">
                Pré-visualização
              </span>
              <button
                onClick={() => setPreviewVideo(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] cursor-pointer"
                aria-label="Fechar pré-visualização"
              >
                <X size={16} />
              </button>
            </div>
            {previewVideo.platform === 'tiktok' ? (
              <div className="p-4 bg-black flex justify-center">
                <iframe
                  src={`https://www.tiktok.com/embed/v2/${previewVideo.videoId}`}
                  title="TikTok Preview"
                  className="w-[320px] h-[480px] rounded-lg"
                  allowFullScreen
                ></iframe>
              </div>
            ) : resolveVideoCategory(previewVideo) === 'short' ? (
              <div className="p-4 bg-black flex justify-center">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${previewVideo.videoId}?autoplay=1`}
                  title="YouTube Shorts Preview"
                  className="w-[300px] aspect-[9/16] rounded-lg"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                ></iframe>
              </div>
            ) : (
              <div className="studio-modal-video-wrap">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${previewVideo.videoId}?autoplay=1`}
                  title="YouTube Preview"
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
