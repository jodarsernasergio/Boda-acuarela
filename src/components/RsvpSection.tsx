import { FormEvent, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2 } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/weddingConfig';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BotanicalWreathCrest } from './BotanicalDivider';

type BusOption = 'none' | 'outbound' | 'return' | 'both';

const BUS_LABELS: { value: BusOption; label: string }[] = [
  { value: 'both', label: 'Sí, autobús ida y vuelta' },
  { value: 'outbound', label: 'Solo autobús de ida' },
  { value: 'return', label: 'Solo autobús de vuelta' },
  { value: 'none', label: 'No, iré en vehículo propio' },
];

export default function RsvpSection() {
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState<boolean>(true);
  const [guestsCount, setGuestsCount] = useState<number>(1);
  const [busOption, setBusOption] = useState<BusOption>('both');
  const [allergies, setAllergies] = useState<string[]>([]);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    guestName: string;
    attending: boolean;
    guestsCount: number;
  } | null>(null);

  const toggleAllergy = (item: string) => {
    setAllergies((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item].slice(0, 6),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = guestName.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 150);
    const cleanDietary = dietaryNotes.trim().slice(0, 300);
    const cleanMessage = message.trim().slice(0, 500);

    if (cleanName.length < 2) {
      setErrorMsg('Por favor escribe tu nombre y apellidos.');
      return;
    }

    const finalGuestsCount = attending ? Math.min(6, Math.max(1, guestsCount)) : 0;
    const finalBusOption: BusOption = attending ? busOption : 'none';
    const finalAllergies = attending ? allergies.slice(0, 6) : [];

    setSubmitting(true);
    const rsvpId = `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = `rsvps/${rsvpId}`;

    const payload: Record<string, unknown> = {
      guestName: cleanName,
      attending,
      guestsCount: finalGuestsCount,
      busOption: finalBusOption,
      allergies: finalAllergies,
      createdAt: serverTimestamp(),
    };
    if (cleanEmail) payload.email = cleanEmail;
    if (attending && cleanDietary) payload.dietaryNotes = cleanDietary;
    if (cleanMessage) payload.message = cleanMessage;

    try {
      await setDoc(doc(db, 'rsvps', rsvpId), payload);
      setSubmittedReceipt({
        guestName: cleanName,
        attending,
        guestsCount: finalGuestsCount,
      });
    } catch (error) {
      setErrorMsg(
        'Hubo un problema al enviar tu confirmación. Por favor inténtalo de nuevo en unos segundos.',
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged structurally
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedReceipt(null);
    setGuestName('');
    setEmail('');
    setAttending(true);
    setGuestsCount(1);
    setBusOption('both');
    setAllergies([]);
    setDietaryNotes('');
    setMessage('');
  };

  return (
    <section id="rsvp" className="bg-white py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <BotanicalWreathCrest className="w-28 h-28 mx-auto mb-3" />
          <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
            05. Confirmación de Asistencia
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#142119] [text-wrap:balance]">
            ¿Nos acompañas?
          </h2>
          <p className="mt-3 text-base text-[#465B4E]">
            Por favor confirma antes del <span className="font-medium text-[#142119]">{WEDDING_CONFIG.rsvpDeadline}</span> para organizar las mesas, menús y autobuses.
          </p>
        </div>

        {submittedReceipt ? (
          <div className="border border-[#C9DBD0] wc-tinted-card p-8 sm:p-12 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#1F4E3D] mx-auto mb-4" />
            <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#142119]">
              {submittedReceipt.attending
                ? `¡Qué alegría contar contigo, ${submittedReceipt.guestName}!`
                : `Gracias por avisarnos, ${submittedReceipt.guestName}`}
            </h3>
            <p className="text-base text-[#465B4E] mt-3 max-w-lg mx-auto leading-relaxed">
              {submittedReceipt.attending
                ? `Hemos registrado tu confirmación para ${submittedReceipt.guestsCount} ${
                    submittedReceipt.guestsCount === 1 ? 'persona' : 'personas'
                  }. Nos vemos el ${WEDDING_CONFIG.dateDisplay} en ${WEDDING_CONFIG.venue.shortName}.`
                : 'Sentimos mucho que no puedas acompañarnos ese día, pero brindaremos por ti.'}
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="mt-7 px-6 py-3 bg-white border border-[#C9DBD0] text-sm font-medium text-[#142119] hover:bg-[#EAF3EE] transition-colors cursor-pointer"
            >
              Confirmar otro invitado o familia
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="border border-[#C9DBD0] wc-tinted-card p-6 sm:p-10 space-y-7"
          >
            {/* Attendance segmented choice */}
            <div>
              <span className="block text-sm font-medium text-[#142119] mb-2.5">
                Asistencia *
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAttending(true)}
                  className={`py-3.5 px-4 text-sm font-medium border text-center transition-colors cursor-pointer ${
                    attending
                      ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                      : 'bg-white text-[#142119] border-[#C9DBD0] hover:bg-[#EAF3EE]'
                  }`}
                >
                  Sí, allí estaré con vosotros
                </button>
                <button
                  type="button"
                  onClick={() => setAttending(false)}
                  className={`py-3.5 px-4 text-sm font-medium border text-center transition-colors cursor-pointer ${
                    !attending
                      ? 'bg-[#142119] text-white border-[#142119]'
                      : 'bg-white text-[#142119] border-[#C9DBD0] hover:bg-[#EAF3EE]'
                  }`}
                >
                  No podré asistir lamentablemente
                </button>
              </div>
            </div>

            {/* Guest Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="rsvp-name" className="block text-sm font-medium text-[#142119] mb-1.5">
                  Nombre y apellidos *
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Ej. Elena Martínez y Javier Ruiz"
                  className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
                />
              </div>
              <div>
                <label htmlFor="rsvp-email" className="block text-sm font-medium text-[#142119] mb-1.5">
                  Correo electrónico (opcional)
                </label>
                <input
                  id="rsvp-email"
                  type="email"
                  maxLength={150}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
                />
              </div>
            </div>

            {attending && (
              <>
                {/* Guests count & Bus */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="rsvp-count"
                      className="block text-sm font-medium text-[#142119] mb-1.5"
                    >
                      Número total de asistentes
                    </label>
                    <select
                      id="rsvp-count"
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] focus:outline-none focus:border-[#1F4E3D]"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'persona' : 'personas'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rsvp-bus"
                      className="block text-sm font-medium text-[#142119] mb-1.5"
                    >
                      ¿Necesitas autobús?
                    </label>
                    <select
                      id="rsvp-bus"
                      value={busOption}
                      onChange={(e) => setBusOption(e.target.value as BusOption)}
                      className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] focus:outline-none focus:border-[#1F4E3D]"
                    >
                      {BUS_LABELS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Allergies checkboxes */}
                <div>
                  <span className="block text-sm font-medium text-[#142119] mb-2.5">
                    Alergias o preferencias alimentarias
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {WEDDING_CONFIG.allergyOptions.map((item) => {
                      const active = allergies.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleAllergy(item)}
                          aria-pressed={active}
                          className={`px-3.5 py-2 text-xs sm:text-sm border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                              : 'bg-white text-[#142119] border-[#C9DBD0] hover:bg-[#EAF3EE]'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rsvp-dietary"
                    className="block text-sm font-medium text-[#142119] mb-1.5"
                  >
                    Otras alergias o menús infantiles
                  </label>
                  <input
                    id="rsvp-dietary"
                    type="text"
                    maxLength={300}
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="Indícanos si algún asistente es celíaco, alérgico al huevo, menú infantil..."
                    className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="rsvp-message" className="block text-sm font-medium text-[#142119] mb-1.5">
                Mensaje para los novios (opcional)
              </label>
              <textarea
                id="rsvp-message"
                rows={3}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Unas palabras, un recuerdo o cualquier detalle que debamos saber..."
                className="w-full px-3.5 py-3 bg-white border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-4 py-3">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#1F4E3D] text-white text-sm sm:text-base font-medium hover:bg-[#163A2D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Enviando confirmación...' : 'Enviar confirmación'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
