import { useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { FLYER_IMAGE, type CampaignData } from '../types/campaign';

interface HowToHelpSectionProps {
  campaign: CampaignData;
  onDonateClick: () => void;
  onShareClick: () => void;
  shareCopied: boolean;
}

export function HowToHelpSection({
  campaign,
  onDonateClick,
  onShareClick,
  shareCopied,
}: HowToHelpSectionProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [flyerError, setFlyerError] = useState(false);

  const copyText = async (key: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement('textarea');
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2200);
  };

  const rows = [
    { key: 'bank', label: 'Banco', value: campaign.bankTitle, mono: false, copyable: true },
    { key: 'phone', label: 'Teléfono', value: campaign.bankAlias, mono: true, copyable: true },
    { key: 'id', label: 'Cédula', value: campaign.bankIdentifier, mono: true, copyable: true },
    { key: 'holder', label: 'Beneficiario', value: campaign.bankHolder, mono: false, copyable: false },
  ].filter((r) => r.value.trim().length > 0);

  const fullPagoMovil = [
    `Banco: ${campaign.bankTitle}`,
    `Teléfono: ${campaign.bankAlias}`,
    `C.I.: ${campaign.bankIdentifier}`,
    `Beneficiario: ${campaign.bankHolder}`,
  ].join('\n');

  return (
    <section id="pago-movil" className="py-14 lg:py-16 bg-[#F3EFE4] border-b border-[#DFD9CC]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Exact Pago Movil Card */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0D2B5B]">
                Datos de Pago Móvil
              </h2>
              <p className="text-sm text-[#4B586B]">
                Realiza tu aporte directo por el monto que esté a tu alcance. No hay mínimo.
              </p>
            </div>

            <div className="bg-white border border-[#DFD9CC] rounded-lg overflow-hidden">
              <div className="bg-[#0D2B5B] text-white px-6 py-3 flex items-center justify-between gap-4 text-xs font-semibold tracking-wide">
                <span>Dato</span>
                <span>Información</span>
              </div>

              <dl className="divide-y divide-[#DFD9CC]">
                {rows.map((row) => (
                  <div
                    key={row.key}
                    className="px-6 py-4 flex items-center justify-between gap-4"
                  >
                    <dt className="text-sm text-[#4B586B] shrink-0">{row.label}</dt>
                    <div className="flex items-center gap-3 min-w-0">
                      <dd
                        className={`text-sm sm:text-base font-semibold text-[#0D2B5B] text-right truncate ${
                          row.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {row.value}
                      </dd>
                      {row.copyable && (
                        <button
                          type="button"
                          onClick={() => copyText(row.key, row.value)}
                          aria-label={`Copiar ${row.label}`}
                          className="inline-flex items-center justify-center w-8 h-8 text-[#4B586B] hover:text-[#0A7E73] hover:bg-[#E6F3F1] rounded-md transition-colors shrink-0 cursor-pointer"
                        >
                          {copiedKey === row.key ? (
                            <Check className="w-4 h-4 text-[#0A7E73]" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => copyText('all', fullPagoMovil)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedKey === 'all' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Datos copiados
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar todos los datos
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onDonateClick}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#0D2B5B] hover:bg-[#091E40] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Registrar mi aporte
              </button>

              <button
                type="button"
                onClick={onShareClick}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#132238] bg-white hover:bg-[#FAF7F0] border border-[#DFD9CC] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-4 h-4 text-[#0A7E73]" />
                    Enlace copiado
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    Compartir enlace
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Compact downloadable flyer for WhatsApp / social sharing */}
          {!flyerError && (
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end space-y-3">
              <div className="w-full max-w-[290px] rounded-lg overflow-hidden border border-[#DFD9CC] bg-white">
                <img
                  src={FLYER_IMAGE}
                  alt="Imagen informativa de la campaña Apoyemos a Abraham con datos de Pago Móvil"
                  onError={() => setFlyerError(true)}
                  className="w-full h-auto object-cover"
                />
              </div>
              <a
                href={FLYER_IMAGE}
                download="Apoyemos-a-Abraham.jpg"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#0D2B5B] hover:text-[#0A7E73] hover:underline underline-offset-4 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar imagen para compartir
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
