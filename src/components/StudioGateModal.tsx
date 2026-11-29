import React, { useState, useEffect } from 'react';
import { Lock, User, KeyRound, AlertCircle, X, CheckCircle2, ShieldCheck } from 'lucide-react';

interface StudioGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, username: string) => void;
  playClickSound?: (type?: 'pop' | 'action' | 'click') => void;
}

async function fetchGateStatus(): Promise<{ configured: boolean }> {
  const res = await fetch('/api/studio/status', { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error('Não foi possível verificar o status de acesso no servidor.');
  }
  return (await res.json()) as { configured: boolean };
}

async function verifyStudioAccess(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  const res = await fetch('/api/studio/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.token) {
    throw new Error(payload?.error || 'Usuário ou senha incorretos.');
  }
  return { token: payload.token, username: payload.username || username.trim() };
}

async function claimStudioAccess(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  const res = await fetch('/api/studio/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.token) {
    throw new Error(payload?.error || 'Erro ao configurar acesso no servidor.');
  }
  return { token: payload.token, username: payload.username || username.trim() };
}

export const StudioGateModal: React.FC<StudioGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  playClickSound
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setErrorMsg('');
    setIsSuccess(false);
    setIsCheckingStatus(true);

    fetchGateStatus()
      .then((res) => {
        if (active) {
          setNeedsSetup(!res.configured);
        }
      })
      .catch(() => {
        if (active) {
          setNeedsSetup(false);
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingStatus(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (playClickSound) playClickSound('action');

    const cleanUser = username.trim();
    if (needsSetup) {
      if (cleanUser.length < 3) {
        setErrorMsg('O usuário deve ter pelo menos 3 caracteres.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('As senhas não coincidem.');
        return;
      }
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const result = needsSetup
        ? await claimStudioAccess(cleanUser, password)
        : await verifyStudioAccess(cleanUser, password);

      setIsSuccess(true);
      if (playClickSound) playClickSound('pop');
      setTimeout(() => {
        setIsSuccess(false);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        onSuccess(result.token, result.username);
      }, 300);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Usuário ou senha incorretos. Verifique suas credenciais.');
      if (playClickSound) playClickSound('click');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="studio-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-gate-title"
    >
      <div
        className="studio-modal-card max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--studio-border)] bg-[var(--bg-tertiary)]">
          <div className="flex items-center gap-2.5">
            {needsSetup ? (
              <ShieldCheck size={18} className="text-[var(--studio-accent)]" />
            ) : (
              <Lock size={18} className="text-[var(--studio-accent)]" />
            )}
            <h2 id="studio-gate-title" className="font-display text-base font-bold tracking-tight text-[var(--studio-ink)]">
              {needsSetup ? 'Configurar Acesso' : 'Acesso Restrito'}
            </h2>
          </div>
          <button
            onClick={() => {
              if (playClickSound) playClickSound('pop');
              onClose();
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            title="Fechar"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[var(--studio-muted)] leading-relaxed">
            {needsSetup
              ? 'Primeiro acesso: defina seu usuário e senha para proteger o gerenciamento do portfólio.'
              : 'Entre com suas credenciais para gerenciar os projetos em vídeo, informações de perfil e avaliações.'}
          </p>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isSuccess && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Acesso autorizado. Abrindo painel...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--studio-muted)] flex items-center gap-1.5">
                <User size={14} /> Usuário
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Nome de usuário"
                className="w-full px-3.5 py-2.5 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-lg text-sm focus:outline-none focus:border-[var(--studio-accent)] transition-colors"
                autoFocus
                disabled={isCheckingStatus || isSubmitting || isSuccess}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--studio-muted)] flex items-center gap-1.5">
                <KeyRound size={14} /> Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={needsSetup ? 'Mínimo 6 caracteres' : 'Senha de acesso'}
                className="w-full px-3.5 py-2.5 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-lg text-sm focus:outline-none focus:border-[var(--studio-accent)] transition-colors"
                disabled={isCheckingStatus || isSubmitting || isSuccess}
                required
              />
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--studio-muted)] flex items-center gap-1.5">
                  <KeyRound size={14} /> Confirmar senha
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Repita a senha"
                  className="w-full px-3.5 py-2.5 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-lg text-sm focus:outline-none focus:border-[var(--studio-accent)] transition-colors"
                  disabled={isCheckingStatus || isSubmitting || isSuccess}
                  required
                />
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isCheckingStatus || isSubmitting || isSuccess}
                className="w-full btn-studio-primary text-sm py-2.5 disabled:opacity-60"
              >
                <Lock size={15} />
                <span>
                  {isCheckingStatus
                    ? 'Verificando...'
                    : isSubmitting
                    ? 'Autenticando...'
                    : needsSetup
                    ? 'Definir e Entrar'
                    : 'Entrar'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
