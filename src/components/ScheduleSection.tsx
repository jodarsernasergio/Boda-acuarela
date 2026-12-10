import { useState } from 'react';
import { WEDDING_CONFIG } from '../config/weddingConfig';

export default function ScheduleSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="cronograma" className="border-b border-[#C9DBD0] bg-white py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
            01. El Gran Día
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#142119] [text-wrap:balance]">
            Cronograma de la celebración
          </h2>
          <p className="mt-3 text-base text-[#465B4E] leading-relaxed">
            Todo tendrá lugar entre los jardines y patios de la misma finca para que solo tengáis que disfrutar sin desplazamientos intermedios.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Timeline column */}
          <div className="lg:col-span-7 divide-y divide-[#C9DBD0] border-y border-[#C9DBD0]">
            {WEDDING_CONFIG.timeline.map((item) => (
              <div
                key={item.time}
                className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <div className="sm:col-span-3">
                  <span className="font-serif text-2xl sm:text-3xl font-medium text-[#1F4E3D] tabular-nums">
                    {item.time}
                  </span>
                </div>
                <div className="sm:col-span-9">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-sm text-[#465B4E] mb-1">
                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#142119]">
                      {item.title}
                    </h3>
                    <span aria-hidden="true">·</span>
                    <span className="text-xs sm:text-sm text-[#465B4E]">{item.location}</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#465B4E] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Dress code & watercolor banquet plate column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#C9DBD0] wc-tinted-card p-7 sm:p-8">
              <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
                Código de vestimenta
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#142119] mb-3">
                {WEDDING_CONFIG.dressCode.title}
              </h3>
              <p className="text-sm sm:text-base text-[#25362B] leading-relaxed mb-4">
                {WEDDING_CONFIG.dressCode.summary}
              </p>
              <div className="pt-4 border-t border-[#C9DBD0]">
                <p className="text-xs font-medium text-[#142119] mb-1">Consejo práctico</p>
                <p className="text-sm text-[#465B4E] leading-relaxed">
                  {WEDDING_CONFIG.dressCode.tip}
                </p>
              </div>
            </div>

            <div>
              <div className="border border-[#C9DBD0] bg-white p-2.5 sm:p-3 shadow-[0_14px_34px_-20px_rgba(31,78,61,0.16)] aspect-[4/3] overflow-hidden">
                {!imgError ? (
                  <img
                    src={WEDDING_CONFIG.images.banquetEvening}
                    alt="Acuarela de la mesa imperial de boda iluminada al anochecer con ramas de olivo y rosas blancas"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center wc-tinted-card">
                    <p className="font-serif text-2xl text-[#142119]">Claustro de Piedra · 21:30 h</p>
                  </div>
                )}
              </div>
              <p className="text-xs font-serif italic text-[#465B4E] mt-2">
                Lámina II — Banquete en acuarela bajo las luces y ramas de olivo en el Claustro de Piedra.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
