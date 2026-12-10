import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/weddingConfig';

interface NavbarProps {
  onReplayEnvelope: () => void;
}

export default function Navbar({ onReplayEnvelope }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#cronograma', label: 'Cronograma' },
    { href: '#como-llegar', label: 'Cómo llegar' },
    { href: '#alojamiento', label: 'Alojamiento' },
    { href: '#musica', label: 'Música' },
  ];

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAFDFB]/95 border-b border-[#C9DBD0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#inicio"
          className="font-serif text-2xl font-medium tracking-tight text-[#142119] whitespace-nowrap shrink-0"
        >
          {WEDDING_CONFIG.coupleNames}
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#465B4E]">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#142119] hover:underline underline-offset-4 decoration-[#4F7B6A] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action on desktop + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#rsvp"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1F4E3D] hover:bg-[#163A2D] transition-colors whitespace-nowrap shrink-0"
          >
            Confirmar asistencia
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#142119] border border-[#C9DBD0] bg-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#C9DBD0] wc-paper-canvas px-5 py-5 space-y-3">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className="block py-2 text-base font-medium text-[#142119] border-b border-[#C9DBD0]/70"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onReplayEnvelope();
            }}
            className="block w-full text-left py-2 text-sm text-[#465B4E]"
          >
            Volver a ver el sobre 3D
          </button>
          <a
            href="#rsvp"
            onClick={handleNavClick}
            className="block w-full text-center py-3 bg-[#1F4E3D] text-white text-sm font-medium mt-3"
          >
            Confirmar asistencia
          </a>
        </div>
      )}
    </header>
  );
}
