import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { LIMITS, sanitizeText } from '../lib/validation';

interface MessageModalProps {
  open: boolean;
  campaignExists: boolean;
  user: User | null;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onOpenOrganizer: () => void;
  onSubmit: (payload: {
    authorName: string;
    relationship: string;
    body: string;
    isAnonymous: boolean;
  }) => Promise<void>;
}

export function MessageModal({
  open,
  campaignExists,
  user,
  onClose,
  onSignIn,
  onOpenOrganizer,
  onSubmit,
}: MessageModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [body, setBody] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setAuthorName(user?.displayName || '');
    setBody('');
    setIsAnonymous(false);
  }, [open, user?.displayName]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanBody = sanitizeText(body, LIMITS.messageBody.max);
    if (cleanBody.length < LIMITS.messageBody.min) {
      setErrorMsg('Escribe al menos unas palabras de ánimo.');
      return;
    }

    const cleanName = isAnonymous
      ? 'Anónimo'
      : sanitizeText(authorName, LIMITS.messageAuthorName.max);
    if (!isAnonymous && cleanName.length < LIMITS.messageAuthorName.min) {
      setErrorMsg('Indica tu nombre o elige publicar como anónimo.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        authorName: cleanName,
        relationship: '',
        body: cleanBody,
        isAnonymous,
      });
      onClose();
    } catch {
      setErrorMsg('No se pudo publicar tu mensaje. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="message-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D2B5B]/60 backdrop-blur-[2px]"
    >
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border border-[#DFD9CC] rounded-lg p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFD9CC]">
          <div>
            <h2
              id="message-modal-title"
              className="font-serif text-2xl font-semibold text-[#0D2B5B]"
            >
              Escribir mensaje de ánimo
            </h2>
            <p className="text-xs text-[#4B586B] mt-0.5">
              Unas palabras sinceras también acompañan a Abraham.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 text-[#4B586B] hover:text-[#0D2B5B] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!campaignExists ? (
          <div className="py-5 space-y-4">
            <p className="text-sm leading-relaxed text-[#4B586B]">
              Primero se debe activar la campaña desde <strong>Administrar campaña</strong> para habilitar los mensajes.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrganizer();
                }}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] rounded-md cursor-pointer"
              >
                Administrar campaña
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#132238] border border-[#DFD9CC] rounded-md cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : !user ? (
          <div className="py-5 space-y-4">
            <p className="text-sm leading-relaxed text-[#4B586B]">
              Inicia sesión con Google para publicar tu mensaje. Tu correo nunca se mostrará en la página.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  void onSignIn();
                }}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D2B5B] hover:bg-[#091E40] rounded-md cursor-pointer"
              >
                Continuar con Google
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#132238] border border-[#DFD9CC] rounded-md cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-5 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="message-body"
                  className="block text-xs font-medium text-[#132238]"
                >
                  Tu mensaje
                </label>
                <span className="text-xs font-mono text-[#4B586B] tabular-nums">
                  {body.length}/{LIMITS.messageBody.max}
                </span>
              </div>
              <textarea
                id="message-body"
                rows={4}
                required
                minLength={LIMITS.messageBody.min}
                maxLength={LIMITS.messageBody.max}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Mucho ánimo Abraham, saldrás adelante."
                className="w-full px-3 py-2 text-sm leading-relaxed bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73]"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-[#132238] cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 accent-[#0A7E73]"
              />
              Publicar como anónimo
            </label>

            {!isAnonymous && (
              <input
                id="message-name"
                type="text"
                required={!isAnonymous}
                maxLength={LIMITS.messageAuthorName.max}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73]"
              />
            )}

            {errorMsg && (
              <p className="text-xs text-[#8A2C2C] bg-[#FDF2F2] border border-[#F2CCCC] rounded-md px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-[#4B586B] hover:text-[#132238] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] disabled:opacity-60 rounded-md cursor-pointer"
              >
                {submitting ? 'Publicando...' : 'Publicar mensaje'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
