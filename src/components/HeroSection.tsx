import { useEffect, useState } from 'react';
import { MailOpen } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/weddingConfig';
import BotanicalSprig from './BotanicalDivider';

interface HeroSectionProps {
  onReplayEnvelope: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
}

function getTimeLeft(): TimeLeft {
  const target = new Date(WEDDING_CONFIG.isoDate).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
  };
}

export default function HeroSection({ onReplayEnvelope }: HeroSectionProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="inicio" className="border-b border-[#C9DBD0] wc-paper-canvas">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <BotanicalSprig className="w-28 h-8 mb-4" />

              <div className="flex flex-wrap items-center gap-2 text-xs tracking-wider text-[#465B4E] mb-4">
                <span className="font-semibold text-[#1F4E3D]">Invitación de boda</span>
                <span aria-hidden="true">·</span>
                <span>{WEDDING_CONFIG.weekdayDisplay}</span>
                <span aria-hidden="true">·</span>
                <span>{WEDDING_CONFIG.city}</span>
              </div>

              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-[#142119] leading-[1.03] [text-wrap:balance]">
                {WEDDING_CONFIG.coupleNames}
              </h1>

              <p className="mt-4 font-serif italic text-xl sm:text-2xl text-[#465B4E]">
                {WEDDING_CONFIG.venue.name} · {WEDDING_CONFIG.timeDisplay}
              </p>

              <div className="mt-8 py-6 border-y border-[#C9DBD0]">
                <p className="text-base sm:text-lg leading-relaxed text-[#25362B] max-w-xl">
                  {WEDDING_CONFIG.storyQuote}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#rsvp"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-[#1F4E3D] text-white text-sm font-medium hover:bg-[#163A2D] transition-colors whitespace-nowrap shrink-0"
                >
                  Confirmar asistencia
                </a>
                <button
                  type="button"
                  onClick={onReplayEnvelope}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white border border-[#C9DBD0] text-[#142119] text-sm font-medium hover:bg-[#EAF3EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MailOpen className="w-4 h-4 text-[#1F4E3D]" />
                  Ver sobre 3D
                </button>
              </div>
            </div>

            {/* Clean tabular countdown strip */}
            <div className="mt-10 pt-6 border-t border-[#C9DBD0] grid grid-cols-3 gap-4 max-w-md">
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-medium text-[#142119] tabular-nums">
                  {timeLeft.days}
                </p>
                <p className="text-xs text-[#465B4E] mt-1">Días restantes</p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-medium text-[#142119] tabular-nums">
                  {String(timeLeft.hours).padStart(2, '0')}
                </p>
                <p className="text-xs text-[#465B4E] mt-1">Horas</p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-medium text-[#142119] tabular-nums">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </p>
                <p className="text-xs text-[#465B4E] mt-1">Minutos</p>
              </div>
            </div>
          </div>

          {/* Right hand-painted watercolor illustration column */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 min-h-[320px] sm:min-h-[420px] border border-[#C9DBD0] bg-white p-3 sm:p-4 shadow-[0_14px_34px_-20px_rgba(31,78,61,0.18)] overflow-hidden">
              {!imgError ? (
                <img
                  src={WEDDING_CONFIG.images.heroCourtyard}
                  alt="Ilustración en acuarela botánica del patio de olivos y arco floral de Finca Los Olivos"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center wc-tinted-card">
                  <p className="font-serif text-3xl text-[#142119]">{WEDDING_CONFIG.venue.name}</p>
                  <p className="text-sm text-[#465B4E] mt-2">{WEDDING_CONFIG.venue.address}</p>
                </div>
              )}
            </div>
            <p className="text-xs font-serif italic text-[#465B4E] mt-2.5">
              Lámina I — Acuarela del Patio de los Naranjos y Jardín de los Olivos, {WEDDING_CONFIG.city}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
