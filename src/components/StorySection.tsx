import { Coins, Heart, Share2 } from 'lucide-react';
import type { CampaignData } from '../types/campaign';

interface StorySectionProps {
  campaign: CampaignData;
}

export function StorySection({ campaign }: StorySectionProps) {
  return (
    <section id="situacion" className="py-14 lg:py-16 border-b border-[#DFD9CC]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Concise, dignified situation explanation */}
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0D2B5B]">
              {campaign.situationTitle}
            </h2>

            <div className="space-y-4 text-base leading-relaxed text-[#132238] max-w-[58ch]">
              <p>{campaign.storyParagraph1}</p>
              {campaign.storyParagraph2 && (
                <p className="text-[#4B586B]">{campaign.storyParagraph2}</p>
              )}
              {campaign.storyParagraph3 && (
                <p className="text-[#4B586B]">{campaign.storyParagraph3}</p>
              )}
            </div>

            {campaign.pullQuote && (
              <p className="pt-4 border-t border-[#DFD9CC] font-serif italic text-xl text-[#0D2B5B]">
                “{campaign.pullQuote}”
              </p>
            )}
          </div>

          {/* Right: Tres formas de sumar (from PDF page 3) */}
          <div className="lg:col-span-5 bg-[#F3EFE4] border border-[#DFD9CC] rounded-lg p-6 space-y-5">
            <h3 className="font-serif text-xl font-semibold text-[#0D2B5B]">
              Tres formas de sumar
            </h3>

            <ul className="divide-y divide-[#DFD9CC]">
              <li className="py-3.5 first:pt-0 flex items-start gap-3.5">
                <span className="mt-0.5 text-[#0A7E73] shrink-0">
                  <Coins className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#132238]">Aporte directo</p>
                  <p className="text-xs leading-relaxed text-[#4B586B] mt-0.5">
                    Cualquier monto en bolívares suma hoy hacia la meta.
                  </p>
                </div>
              </li>
              <li className="py-3.5 flex items-start gap-3.5">
                <span className="mt-0.5 text-[#D99B1E] shrink-0">
                  <Share2 className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#132238]">Difusión</p>
                  <p className="text-xs leading-relaxed text-[#4B586B] mt-0.5">
                    Si no puedes aportar, compartir esta página ya es de gran ayuda.
                  </p>
                </div>
              </li>
              <li className="py-3.5 last:pb-0 flex items-start gap-3.5">
                <span className="mt-0.5 text-[#0D2B5B] shrink-0">
                  <Heart className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#132238]">Empatía</p>
                  <p className="text-xs leading-relaxed text-[#4B586B] mt-0.5">
                    Un mensaje sincero de ánimo acompaña y da fuerza.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
