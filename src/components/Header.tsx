import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LOGO_IMAGE } from '../types/campaign';

interface HeaderProps {
  onDonateClick: () => void;
}

const NAV_ITEMS = [
  { href: '#situacion', label: 'Situación' },
  { href: '#pago-movil', label: 'Pago Móvil' },
  { href: '#aportes', label: 'Aportes' },
  { href: '#mensajes', label: 'Mensajes' },
];

export function Header({ onDonateClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0D2B5B]/95 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup with logo emblem */}
        <a
          href="#inicio"
          className="inline-flex items-center gap-2.5 text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C025]"
        >
          <img
            src={LOGO_IMAGE}
            alt=""
            className="w-8 h-8 rounded-full object-cover ring-1 ring-[#F4C025]/50"
          />
          <span className="font-serif text-lg font-semibold tracking-tight">
            Apoyemos a Abraham
          </span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-white/80"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-white hover:underline underline-offset-4 decoration-[#F4C025]/70 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDonateClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Colaborar
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-white border border-white/20 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0D2B5B] px-6 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-base font-medium text-white/90 border-b border-white/10 last:border-b-0"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onDonateClick();
              }}
              className="w-full py-3 px-5 text-sm font-medium text-white bg-[#0A7E73] hover:bg-[#08655C] rounded-md transition-colors cursor-pointer"
            >
              Colaborar
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
