import React, { useState, useEffect } from 'react';
import { X, Star, Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface TestimonialModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'pt' | 'en';
  projectOptions: string[];
  onSubmit: (input: {
    name: string;
    role: string;
    projectType: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
}

const MODAL_TEXT = {
  pt: {
    title: 'Deixar uma avaliação',
    subtitle: 'Conte como foi trabalhar no seu projeto de vídeo.',
    nameLabel: 'Nome',
    namePlaceholder: 'Ex: Lucas Ferreira',
    roleLabel: 'Cargo / Empresa ou Canal',
    rolePlaceholder: 'Ex: Criador de Conteúdo · Studio Pulse',
    projectLabel: 'Serviço contratado',
    otherOption: 'Outro projeto',
    ratingLabel: 'Sua nota',
    ratingHints: ['Muito ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'],
    commentLabel: 'Depoimento',
    commentPlaceholder: 'Descreva o resultado da edição, comunicação e impacto no seu conteúdo...',
    submit: 'Enviar avaliação',
    submitting: 'Enviando...',
    cancel: 'Cancelar',
    close: 'Fechar',
    requiredError: 'Preencha todos os campos obrigatórios antes de enviar.',
    successMessage: 'Obrigado! Sua avaliação foi enviada e será exibida após aprovação.',
    sendAnother: 'Enviar outra',
    done: 'Voltar ao portfólio'
  },
  en: {
    title: 'Leave a review',
    subtitle: 'Share how it was working together on your video project.',
    nameLabel: 'Name',
    namePlaceholder: 'e.g. Lucas Ferreira',
    roleLabel: 'Role / Company or Channel',
    rolePlaceholder: 'e.g. Content Creator · Studio Pulse',
    projectLabel: 'Service contracted',
    otherOption: 'Other project',
    ratingLabel: 'Your rating',
    ratingHints: ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'],
    commentLabel: 'Testimonial',
    commentPlaceholder: 'Share how the pacing, visuals, and communication worked for your content...',
    submit: 'Submit review',
    submitting: 'Submitting...',
    cancel: 'Cancel',
    close: 'Close',
    requiredError: 'Please fill in all required fields before submitting.',
    successMessage: 'Thank you! Your review has been submitted and will be displayed after approval.',
    sendAnother: 'Submit another',
    done: 'Back to portfolio'
  }
} as const;

export const TestimonialModal: React.FC<TestimonialModalProps> = ({
  isOpen,
  onClose,
  lang,
  projectOptions,
  onSubmit
}) => {
  const t = MODAL_TEXT[lang];
  const allOptions = Array.from(new Set([...projectOptions, t.otherOption]));

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [projectType, setProjectType] = useState(allOptions[0] || 'Motion Design');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setIsSuccess(false);
      if (!projectType && allOptions.length > 0) {
        setProjectType(allOptions[0]);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeRating = hoverRating ?? rating;

  const handleResetForm = () => {
    setName('');
    setRole('');
    setProjectType(allOptions[0] || 'Motion Design');
    setRating(5);
    setHoverRating(null);
    setComment('');
    setError('');
    setIsSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !projectType.trim() || !comment.trim()) {
      setError(t.requiredError);
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        role: role.trim(),
        projectType: projectType.trim(),
        rating,
        comment: comment.trim()
      });
      setName('');
      setRole('');
      setComment('');
      setRating(5);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err?.message || t.requiredError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[var(--bg-primary)] text-[var(--studio-ink)] border border-[var(--studio-border)] rounded-lg text-sm focus:outline-none focus:border-[var(--studio-accent-bright)] transition-colors';

  return (
    <div
      className="studio-modal-backdrop overflow-y-auto py-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="testimonial-modal-title"
    >
      <div
        className="studio-modal-card max-w-lg w-full my-auto mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--studio-border)] bg-[var(--bg-tertiary)] flex items-center justify-between gap-4">
          <div>
            <h3
              id="testimonial-modal-title"
              className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--studio-ink)]"
            >
              {t.title}
            </h3>
            <p className="text-xs text-[var(--studio-muted)] mt-0.5">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--studio-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--bg-secondary)] cursor-pointer transition-colors"
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {isSuccess ? (
          <div className="p-6 sm:p-8 text-center space-y-5 bg-[var(--bg-secondary)]">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 size={28} />
            </div>
            <div className="space-y-2">
              <p className="text-base font-semibold text-[var(--studio-ink)] leading-relaxed">
                {t.successMessage}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
              <button
                type="button"
                onClick={handleResetForm}
                className="btn-studio-secondary px-4 py-2 text-xs"
              >
                {t.sendAnother}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-studio-primary px-5 py-2 text-xs"
              >
                {t.done}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-[var(--bg-secondary)]">
            {error && (
              <div className="p-3 rounded-lg border border-red-500/35 bg-red-500/10 text-red-400 text-xs font-medium flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--studio-muted)] block">
                  {t.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--studio-muted)] block">
                  {t.roleLabel} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={t.rolePlaceholder}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--studio-muted)] block">
                {t.projectLabel} *
              </label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className={inputClass}
              >
                {allOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--studio-muted)]">
                  {t.ratingLabel} *
                </label>
                <span className="font-mono-tabular text-xs font-semibold text-[#ff1f6d]">
                  {activeRating}/5 · {t.ratingHints[activeRating - 1]}
                </span>
              </div>
              <div
                className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--studio-border)]"
                onMouseLeave={() => setHoverRating(null)}
                role="radiogroup"
                aria-label={t.ratingLabel}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= activeRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => setRating(star)}
                      className="p-1.5 rounded-md cursor-pointer transition-transform hover:scale-110 focus-visible:outline-[#ff1f6d]"
                      aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
                      aria-checked={rating === star}
                      role="radio"
                    >
                      <Star
                        size={24}
                        className={
                          filled
                            ? 'text-[#ff1f6d] fill-[#ff1f6d] transition-colors'
                            : 'text-zinc-600 transition-colors'
                        }
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--studio-muted)]">
                  {t.commentLabel} *
                </label>
                <span className="font-mono-tabular text-[11px] text-[var(--studio-muted)]">
                  {comment.length}/600
                </span>
              </div>
              <textarea
                rows={4}
                required
                maxLength={600}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.commentPlaceholder}
                className={`${inputClass} leading-relaxed resize-none`}
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-studio-secondary px-4 py-2 text-xs"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-studio-primary px-5 py-2 text-xs disabled:opacity-50"
              >
                <Send size={13} />
                <span>{isSubmitting ? t.submitting : t.submit}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
