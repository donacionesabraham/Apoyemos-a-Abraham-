import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CampaignData,
  CurrencyCode,
  DonationMethod,
  DonationRecord,
} from '../types/campaign';
import {
  DONATION_METHODS,
  LIMITS,
  formatCurrency,
  getSuggestedAmounts,
  sanitizeText,
} from '../lib/validation';

interface DonationModalProps {
  open: boolean;
  campaign: CampaignData;
  campaignExists: boolean;
  user: User | null;
  editingDonation: DonationRecord | null;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onOpenOrganizer: () => void;
  onSubmit: (payload: {
    id?: string;
    displayName: string;
    isAnonymous: boolean;
    amount: number;
    currency: CurrencyCode;
    method: DonationMethod;
    note: string;
  }) => Promise<void>;
}

export function DonationModal({
  open,
  campaign,
  campaignExists,
  user,
  editingDonation,
  onClose,
  onSignIn,
  onOpenOrganizer,
  onSubmit,
}: DonationModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [method, setMethod] = useState<DonationMethod>('Pago Móvil');
  const [displayName, setDisplayName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const currency: CurrencyCode = editingDonation?.currency || campaign.currency || 'VES';

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (editingDonation) {
      setAmountInput(String(editingDonation.amount));
      setMethod(editingDonation.method);
      setDisplayName(
        editingDonation.displayName === 'Anónimo' ? '' : editingDonation.displayName
      );
      setIsAnonymous(editingDonation.isAnonymous);
      setNote(editingDonation.note);
    } else {
      setAmountInput('');
      setMethod('Pago Móvil');
      setDisplayName(user?.displayName || '');
      setIsAnonymous(false);
      setNote('');
    }
  }, [open, editingDonation, user?.displayName]);

  if (!open) return null;

  const suggested = getSuggestedAmounts(currency);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedAmount = Number(amountInput.replace(',', '.'));
    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < LIMITS.donationAmount.min ||
      parsedAmount > LIMITS.donationAmount.max
    ) {
      setErrorMsg('Ingresa un monto mayor a 0.');
      return;
    }

    const cleanName = isAnonymous
      ? 'Anónimo'
      : sanitizeText(displayName, LIMITS.donationDisplayName.max);
    if (!isAnonymous && cleanName.length < LIMITS.donationDisplayName.min) {
      setErrorMsg('Escribe tu nombre o elige registrar el aporte como anónimo.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        id: editingDonation?.id,
        displayName: cleanName,
        isAnonymous,
        amount: Math.round(parsedAmount * 100) / 100,
        currency,
        method,
        note: sanitizeText(note, LIMITS.donationNote.max),
      });
      onClose();
    } catch {
      setErrorMsg('No se pudo guardar el registro. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D2B5B]/60 backdrop-blur-[2px]"
    >
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border border-[#DFD9CC] rounded-lg p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFD9CC]">
          <div>
            <h2
              id="donation-modal-title"
              className="font-serif text-2xl font-semibold text-[#0D2B5B]"
            >
              {editingDonation ? 'Editar aporte' : 'Registrar aporte'}
            </h2>
            <p className="text-xs text-[#4B586B] mt-0.5">
              Cualquier monto suma hacia la meta de {formatCurrency(campaign.goalAmount, campaign.currency)}.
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
              Primero se debe activar la campaña desde <strong>Administrar campaña</strong> para guardar aportes en la base de datos.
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
              Inicia sesión con Google para registrar tu aporte de forma segura. Tu correo nunca se mostrará en la página.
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
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#4B586B]">
                Referencias rápidas (o escribe cualquier monto)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {suggested.map((val) => {
                  const active = Number(amountInput) === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmountInput(String(val))}
                      className={`py-2 px-1 text-[11px] font-mono font-medium rounded-md border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#E6F3F1] border-[#0A7E73] text-[#0A7E73]'
                          : 'bg-[#FAF7F0] border-[#DFD9CC] text-[#132238] hover:border-[#0A7E73]'
                      }`}
                    >
                      {formatCurrency(val, currency)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="donation-amount"
                  className="block text-xs font-medium text-[#132238]"
                >
                  Monto ({currency === 'VES' ? 'Bs.' : currency})
                </label>
                <input
                  id="donation-amount"
                  type="number"
                  step="any"
                  min={LIMITS.donationAmount.min}
                  max={LIMITS.donationAmount.max}
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Cualquier monto"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="donation-method"
                  className="block text-xs font-medium text-[#132238]"
                >
                  Medio
                </label>
                <select
                  id="donation-method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value as DonationMethod)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73]"
                >
                  {DONATION_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[#132238] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-[#0A7E73]"
                />
                Registrar como anónimo
              </label>

              {!isAnonymous && (
                <input
                  id="donation-name"
                  type="text"
                  maxLength={LIMITS.donationDisplayName.max}
                  required={!isAnonymous}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Tu nombre (visible públicamente)"
                  className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73]"
                />
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="donation-note"
                className="block text-xs font-medium text-[#132238]"
              >
                Referencia o mensaje corto (opcional)
              </label>
              <textarea
                id="donation-note"
                rows={2}
                maxLength={LIMITS.donationNote.max}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Últimos dígitos de referencia o saludo."
                className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#DFD9CC] rounded-md text-[#132238] focus:outline-none focus:border-[#0A7E73] resize-none"
              />
            </div>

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
                {submitting
                  ? 'Guardando...'
                  : editingDonation
                  ? 'Guardar'
                  : 'Registrar aporte'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
