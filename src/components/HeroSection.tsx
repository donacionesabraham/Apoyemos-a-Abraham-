import { useState } from 'react';
import { ArrowDown, Heart } from 'lucide-react';
import { LOGO_IMAGE, type CampaignData } from '../types/campaign';
import { formatCurrency } from '../lib/validation';

interface HeroSectionProps {
  campaign: CampaignData;
  totalRaised: number;
  supportersCount: number;
  onDonateClick: () => void;
}

export function HeroSection({
  campaign,
  totalRaised,
  supportersCount,
  onDonateClick,
}: HeroSectionProps) {
  const [logoError, setLogoError] = useState(false);

  const safeGoal = campaign.goalAmount > 0 ? campaign.goalAmount : 135000;
  const remaining = Math.max(0, safeGoal - totalRaised);
  const progressPct = Math.min(100, Math.max(0, Math.round((totalRaised / safeGoal) * 100)));

  return (
    <section
      id="inicio"
      className="bg-[#0D2B5B] text-white border-b border-[#091E40]"
    >
      <div className="max-w-5xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Core plea + live Bs. 135.000 goal progress */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F4C025]">
                Campaña solidaria
              </p>

              <h1
                className="font-serif text-[clamp(2.5rem,4.8vw,3.75rem)] leading-[1.06] font-semibold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {campaign.headline}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-white/85 max-w-[50ch]">
                {campaign.subheadline}
              </p>

              <div className="w-12 h-1 bg-[#F4C025] rounded-full" aria-hidden="true" />
            </div>

            {/* Compact live fundraising bar */}
            <div className="pt-2 space-y-2.5 max-w-lg">
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="font-mono text-2xl sm:text-3xl font-medium text-white tabular-nums">
                    {formatCurrency(totalRaised, campaign.currency)}
                  </span>
                  <span className="text-sm text-white/75 tabular-nums">
                    de {formatCurrency(safeGoal, campaign.currency)}
                  </span>
                </div>
                <span className="font-mono text-sm font-medium text-[#F4C025] tabular-nums">
                  {progressPct}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progreso hacia la meta"
                className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-[#19A89A] rounded-full transition-transform duration-500 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, progressPct / 100))})`,
                  }}
                />
              </div>

              <p className="text-xs text-white/75 tabular-nums">
                {supportersCount} {supportersCount === 1 ? 'aporte registrado' : 'aportes registrados'}
                <span className="mx-2 text-white/30" aria-hidden="true">·</span>
                {remaining > 0
                  ? `Faltan ${formatCurrency(remaining, campaign.currency)}`
                  : '¡Meta alcanzada!'}
                <span className="mx-2 text-white/30" aria-hidden="true">·</span>
                Cualquier monto suma
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#pago-movil"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Ver datos de Pago Móvil
                <ArrowDown className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onDonateClick}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Registrar mi aporte
              </button>
            </div>
          </div>

          {/* Right: Official emblem logo provided by user */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 rounded-full overflow-hidden ring-2 ring-[#F4C025]/60 bg-[#0D2B5B]">
              {!logoError ? (
                <img
                  src={LOGO_IMAGE}
                  alt="Emblema de la campaña solidaria: manos sosteniendo un corazón dorado con lazo de apoyo"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#F4C025]">
                  <Heart className="w-16 h-16 fill-current" />
                  <span className="font-serif text-lg text-white">Apoyemos a Abraham</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
