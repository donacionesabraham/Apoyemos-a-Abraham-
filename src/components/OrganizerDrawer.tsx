import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CampaignData } from '../types/campaign';
import { LIMITS, sanitizeText } from '../lib/validation';

interface OrganizerDrawerProps {
  open: boolean;
  campaign: CampaignData;
  campaignExists: boolean;
  user: User | null;
  isAdmin: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSaveCampaign: (
    next: Omit<CampaignData, 'updatedAt' | 'updatedByUid'>
  ) => Promise<void>;
}

export function OrganizerDrawer({
  open,
  campaign,
  campaignExists,
  user,
  isAdmin,
  onClose,
  onSignIn,
  onSaveCampaign,
}: OrganizerDrawerProps) {
  const [form, setForm] = useState(campaign);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(campaign);
    setErrorMsg('');
    setSuccessMsg('');
  }, [open, campaign]);

  if (!open) return null;

  const updateField = <K extends keyof CampaignData>(
    key: K,
    value: CampaignData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const goal = Number(form.goalAmount);
    const initial = Number(form.initialRaised);
    if (!Number.isFinite(goal) || goal < LIMITS.goalAmount.min) {
      setErrorMsg('La meta debe ser mayor a 0.');
      return;
    }
    if (!Number.isFinite(initial) || initial < 0) {
      setErrorMsg('El monto ya recaudado debe ser igual o mayor a 0.');
      return;
    }

    setSaving(true);
    try {
      await onSaveCampaign({
        id: 'main',
        colleagueName: sanitizeText(form.colleagueName || 'Abraham', LIMITS.colleagueName.max),
        colleagueRole: sanitizeText(form.colleagueRole || 'Campaña solidaria', LIMITS.colleagueRole.max),
        headline: sanitizeText(form.headline, LIMITS.headline.max),
        subheadline: sanitizeText(form.subheadline, LIMITS.subheadline.max),
        situationTitle: sanitizeText(form.situationTitle, LIMITS.situationTitle.max),
        storyParagraph1: sanitizeText(form.storyParagraph1, LIMITS.storyParagraph1.max),
        storyParagraph2: sanitizeText(form.storyParagraph2, LIMITS.storyParagraphOther.max),
        storyParagraph3: '',
        pullQuote: sanitizeText(form.pullQuote, LIMITS.pullQuote.max),
        goalAmount: Math.round(goal * 100) / 100,
        initialRaised: Math.round(initial * 100) / 100,
        currency: 'VES',
        deadlineLabel: '',
        organizerName: 'Campaña solidaria',
        organizerContact: '',
        bankTitle: sanitizeText(form.bankTitle, LIMITS.bankTitle.max),
        bankHolder: sanitizeText(form.bankHolder, LIMITS.bankHolder.max),
        bankIdentifier: sanitizeText(form.bankIdentifier, LIMITS.bankIdentifier.max),
        bankAlias: sanitizeText(form.bankAlias, LIMITS.bankAlias.max),
        digitalWalletLabel: '',
        digitalWalletValue: '',
        transferNote: sanitizeText(form.transferNote, LIMITS.transferNote.max),
        need1Title: '',
        need1Detail: '',
        need1Percent: 0,
        need2Title: '',
        need2Detail: '',
        need2Percent: 0,
        need3Title: '',
        need3Detail: '',
        need3Percent: 0,
        isSampleData: false,
      });
      setSuccessMsg(
        campaignExists
          ? 'Cambios guardados.'
          : 'Campaña activada. Ya se pueden registrar aportes y mensajes.'
      );
    } catch {
      setErrorMsg('No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="organizer-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#0D2B5B]/60 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md h-full bg-[#FAF7F0] border-l border-[#DFD9CC] flex flex-col">
        <div className="px-6 py-4 bg-[#0D2B5B] text-white flex items-center justify-between gap-4">
          <h2 id="organizer-drawer-title" className="font-serif text-xl font-semibold">
            Administrar campaña
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="p-1.5 text-white/80 hover:text-white rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {!user ? (
            <div className="bg-white border border-[#DFD9CC] rounded-lg p-5 space-y-4">
              <p className="text-sm leading-relaxed text-[#4B586B]">
                Inicia sesión con la cuenta autorizada para activar la campaña, actualizar el monto recaudado o confirmar aportes.
              </p>
              <button
                type="button"
                onClick={() => {
                  void onSignIn();
                }}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#0D2B5B] hover:bg-[#091E40] rounded-md cursor-pointer"
              >
                Iniciar sesión con Google
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="bg-white border border-[#DFD9CC] rounded-lg p-5">
              <p className="text-sm leading-relaxed text-[#4B586B]">
                Esta cuenta no tiene permisos de administración, pero puede registrar aportes y dejar mensajes de ánimo.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              {!campaignExists && (
                <p className="text-xs leading-relaxed text-[#08655C] bg-[#E6F3F1] border border-[#BBDAD5] rounded-md px-3.5 py-2.5">
                  Pulsa <strong>Activar campaña</strong> para habilitar el registro público de aportes y mensajes con los datos actuales.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#132238]">
                    Meta (Bs.)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.goalAmount}
                    onChange={(e) => updateField('goalAmount', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DFD9CC] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#132238]">
                    Ya recaudado (Bs.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.initialRaised}
                    onChange={(e) =>
                      updateField('initialRaised', Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DFD9CC] rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#132238]">
                  Banco
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.bankTitle.max}
                  value={form.bankTitle}
                  onChange={(e) => updateField('bankTitle', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DFD9CC] rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#132238]">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    maxLength={LIMITS.bankAlias.max}
                    value={form.bankAlias}
                    onChange={(e) => updateField('bankAlias', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DFD9CC] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#132238]">
                    Cédula
                  </label>
                  <input
                    type="text"
                    maxLength={LIMITS.bankIdentifier.max}
                    value={form.bankIdentifier}
                    onChange={(e) => updateField('bankIdentifier', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DFD9CC] rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#132238]">
                  Beneficiario
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.bankHolder.max}
                  value={form.bankHolder}
                  onChange={(e) => updateField('bankHolder', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DFD9CC] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#132238]">
                  Texto principal de la situación
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={LIMITS.storyParagraph1.max}
                  value={form.storyParagraph1}
                  onChange={(e) => updateField('storyParagraph1', e.target.value)}
                  className="w-full px-3 py-2 text-sm leading-relaxed bg-white border border-[#DFD9CC] rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#132238]">
                  Segundo párrafo
                </label>
                <textarea
                  rows={3}
                  maxLength={LIMITS.storyParagraphOther.max}
                  value={form.storyParagraph2}
                  onChange={(e) => updateField('storyParagraph2', e.target.value)}
                  className="w-full px-3 py-2 text-sm leading-relaxed bg-white border border-[#DFD9CC] rounded-md"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-[#8A2C2C] bg-[#FDF2F2] border border-[#F2CCCC] rounded-md px-3 py-2">
                  {errorMsg}
                </p>
              )}
              {successMsg && (
                <p className="text-xs text-[#08655C] bg-[#E6F3F1] border border-[#BBDAD5] rounded-md px-3 py-2">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] disabled:opacity-60 rounded-md cursor-pointer"
              >
                {saving
                  ? 'Guardando...'
                  : campaignExists
                  ? 'Guardar cambios'
                  : 'Activar campaña'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
