import { useState } from 'react';
import { Check, Copy, ExternalLink, Gift } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/weddingConfig';

export default function AccommodationGiftSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyIban = async () => {
    try {
      await navigator.clipboard.writeText(WEDDING_CONFIG.gift.iban.replace(/\s+/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="alojamiento" className="border-b border-[#C9DBD0] bg-white py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
            03. Estancia y Detalles
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#142119] [text-wrap:balance]">
            Alojamientos recomendados
          </h2>
          <p className="mt-3 text-base text-[#465B4E] leading-relaxed">
            Hemos bloqueado habitaciones con tarifa especial en estos alojamientos cercanos. Indica nuestro código al realizar tu reserva.
          </p>
        </div>

        {/* 3 Hotels in clean watercolor stationery grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16 border-b border-[#C9DBD0]">
          {WEDDING_CONFIG.hotels.map((hotel) => (
            <article
              key={hotel.name}
              className="flex flex-col justify-between border border-[#C9DBD0] wc-stationery-card p-7"
            >
              <div>
                <p className="text-xs text-[#465B4E] mb-2">
                  {hotel.category} · <span className="tabular-nums">{hotel.distance}</span>
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#142119] mb-3">
                  {hotel.name}
                </h3>
                <p className="text-sm text-[#465B4E] leading-relaxed mb-5">
                  {hotel.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#C9DBD0] flex items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#465B4E]">
                    Código descuento
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#1F4E3D]">
                    {hotel.promoCode}
                  </span>
                </div>
                <a
                  href={hotel.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#142119] hover:text-[#1F4E3D] transition-colors whitespace-nowrap shrink-0"
                >
                  Ver hotel
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Gift Registry Editorial Block */}
        <div className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
              <Gift className="w-4 h-4" />
              <span>Mesa de regalos</span>
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#142119] [text-wrap:balance]">
              {WEDDING_CONFIG.gift.title}
            </h3>
            <p className="mt-3 text-base text-[#465B4E] leading-relaxed max-w-2xl">
              {WEDDING_CONFIG.gift.message}
            </p>
          </div>

          <div className="lg:col-span-5 border border-[#C9DBD0] wc-tinted-card p-7">
            <p className="text-xs uppercase tracking-wider text-[#465B4E] mb-1">
              Titulares: {WEDDING_CONFIG.gift.holder}
            </p>
            <p className="font-mono text-base sm:text-lg font-medium text-[#142119] tracking-wide tabular-nums break-all mb-4">
              {WEDDING_CONFIG.gift.iban}
            </p>
            <button
              type="button"
              onClick={handleCopyIban}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#C9DBD0] text-sm font-medium text-[#142119] hover:bg-[#EAF3EE] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#1F4E3D]" />
                  <span>Cuenta copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#1F4E3D]" />
                  <span>Copiar número de cuenta</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
