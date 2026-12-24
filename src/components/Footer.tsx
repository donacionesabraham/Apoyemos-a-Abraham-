import { Check, Heart, LogOut, Share2, SlidersHorizontal } from 'lucide-react';

interface FooterProps {
  isSignedIn: boolean;
  shareCopied: boolean;
  onShareClick: () => void;
  onOpenOrganizer: () => void;
  onSignOut: () => void;
}

export function Footer({
  isSignedIn,
  shareCopied,
  onShareClick,
  onOpenOrganizer,
  onSignOut,
}: FooterProps) {
  return (
    <footer className="bg-[#0D2B5B] text-white py-12">
      <div className="max-w-5xl mx-auto px-6 text-center space-y-5">
        <Heart className="w-7 h-7 text-[#F4C025] fill-current mx-auto" aria-hidden="true" />
        <div className="space-y-2">
          <h2 className="font-serif text-3xl font-semibold tracking-tight">
            ¡Gracias por tu apoyo!
          </h2>
          <p className="text-sm text-white/80 max-w-md mx-auto leading-relaxed">
            Si no puedes aportar, compartir esta información ya es de gran ayuda.
          </p>
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/75">
          <button
            type="button"
            onClick={onShareClick}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
          >
            {shareCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#F4C025]" />
                Enlace copiado
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                Compartir página
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenOrganizer}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Administrar campaña
          </button>

          {isSignedIn && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
