import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquareHeart,
  Pencil,
  Trash2,
} from 'lucide-react';
import type {
  CampaignData,
  DonationRecord,
  SupportMessage,
} from '../types/campaign';
import { formatCurrency, formatShortDate } from '../lib/validation';

interface CommunitySectionProps {
  campaign: CampaignData;
  donations: DonationRecord[];
  messages: SupportMessage[];
  currentUserUid: string | null;
  isAdmin: boolean;
  loadingData: boolean;
  onDonateClick: () => void;
  onEditDonation: (donation: DonationRecord) => void;
  onDeleteDonation: (donation: DonationRecord) => void;
  onToggleDonationStatus: (donation: DonationRecord) => void;
  onWriteMessageClick: () => void;
  onDeleteMessage: (message: SupportMessage) => void;
}

type DonationFilter = 'all' | 'confirmed';

export function CommunitySection({
  campaign,
  donations,
  messages,
  currentUserUid,
  isAdmin,
  loadingData,
  onDonateClick,
  onEditDonation,
  onDeleteDonation,
  onToggleDonationStatus,
  onWriteMessageClick,
  onDeleteMessage,
}: CommunitySectionProps) {
  const [filter, setFilter] = useState<DonationFilter>('all');

  const filteredDonations = useMemo(() => {
    if (filter === 'confirmed') {
      return donations.filter((d) => d.status === 'confirmed');
    }
    return donations;
  }, [donations, filter]);

  return (
    <section className="py-14 lg:py-16">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Compact Aportes column */}
        <div id="aportes" className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#DFD9CC]">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#0D2B5B]">
                Aportes recientes
              </h2>
              <p className="text-xs text-[#4B586B] mt-0.5">
                Avance hacia {formatCurrency(campaign.goalAmount, campaign.currency)}
              </p>
            </div>

            <div className="inline-flex items-center p-0.5 bg-[#F3EFE4] border border-[#DFD9CC] rounded-md">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'confirmed', label: 'Confirmados' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white text-[#0D2B5B]'
                      : 'text-[#4B586B] hover:text-[#132238]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loadingData ? (
            <p className="py-6 text-sm text-[#4B586B]">Cargando aportes...</p>
          ) : filteredDonations.length === 0 ? (
            <div className="py-6 space-y-3 border-b border-[#DFD9CC]">
              <p className="text-sm text-[#4B586B]">
                {filter === 'all'
                  ? 'Aún no hay aportes registrados. Si ya realizaste tu Pago Móvil, puedes sumarlo aquí.'
                  : 'Todavía no hay aportes confirmados.'}
              </p>
              <button
                type="button"
                onClick={onDonateClick}
                className="text-sm font-medium text-[#0A7E73] hover:underline underline-offset-4 cursor-pointer"
              >
                Registrar aporte
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#DFD9CC] border-b border-[#DFD9CC]">
              {filteredDonations.map((donation) => {
                const isOwner =
                  currentUserUid !== null && donation.authorUid === currentUserUid;
                const canEdit = isOwner && donation.status === 'registered';
                const canDelete = isAdmin || canEdit;

                return (
                  <li key={donation.id} className="py-4 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-[#132238] truncate">
                        {donation.isAnonymous ? 'Anónimo' : donation.displayName}
                      </span>
                      <span className="font-mono text-sm font-medium text-[#0D2B5B] tabular-nums shrink-0">
                        {formatCurrency(
                          donation.amount,
                          donation.currency || campaign.currency
                        )}
                      </span>
                    </div>

                    {donation.note && (
                      <p className="text-xs leading-relaxed text-[#4B586B]">
                        {donation.note}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4B586B]">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          donation.status === 'confirmed'
                            ? 'text-[#0A7E73]'
                            : 'text-[#4B586B]'
                        }`}
                      >
                        {donation.status === 'confirmed' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            Confirmado
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            Registrado
                          </>
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{donation.method}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(donation.createdAt)}</span>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onToggleDonationStatus(donation)}
                          className="text-[#0A7E73] hover:underline cursor-pointer"
                        >
                          {donation.status === 'confirmed' ? 'Pendiente' : 'Confirmar'}
                        </button>
                      )}
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEditDonation(donation)}
                          className="inline-flex items-center gap-1 hover:text-[#132238] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Editar
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteDonation(donation)}
                          className="inline-flex items-center gap-1 hover:text-[#8A2C2C] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Eliminar
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Compact Mensajes column */}
        <div id="mensajes" className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#DFD9CC]">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#0D2B5B]">
                Mensajes de ánimo
              </h2>
              <p className="text-xs text-[#4B586B] mt-0.5">
                Deja unas palabras para Abraham
              </p>
            </div>
            <button
              type="button"
              onClick={onWriteMessageClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0D2B5B] bg-[#F3EFE4] hover:bg-[#E7E0CE] border border-[#DFD9CC] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquareHeart className="w-3.5 h-3.5 text-[#0A7E73]" />
              Escribir mensaje
            </button>
          </div>

          {loadingData ? (
            <p className="py-6 text-sm text-[#4B586B]">Cargando mensajes...</p>
          ) : messages.length === 0 ? (
            <div className="py-6 space-y-2 border-b border-[#DFD9CC]">
              <p className="text-sm text-[#4B586B]">
                Aún no hay mensajes. Sé el primero en enviarle palabras de apoyo.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#DFD9CC] border-b border-[#DFD9CC]">
              {messages.map((msg) => {
                const canDelete =
                  isAdmin ||
                  (currentUserUid !== null && msg.authorUid === currentUserUid);
                return (
                  <li key={msg.id} className="py-4 space-y-2">
                    <p className="font-serif italic text-base leading-relaxed text-[#132238]">
                      “{msg.body}”
                    </p>
                    <div className="flex items-center justify-between gap-4 text-xs text-[#4B586B]">
                      <span>
                        <strong className="font-semibold text-[#0D2B5B]">
                          {msg.isAnonymous ? 'Anónimo' : msg.authorName}
                        </strong>
                        <span className="mx-1.5 text-[#DFD9CC]" aria-hidden="true">·</span>
                        {formatShortDate(msg.createdAt)}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg)}
                          className="inline-flex items-center gap-1 hover:text-[#8A2C2C] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Eliminar
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
