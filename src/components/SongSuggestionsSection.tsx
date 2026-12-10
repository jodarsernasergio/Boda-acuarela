import { FormEvent, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Check, Music, Plus } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface SongRequestItem {
  id: string;
  title: string;
  artist: string;
  suggestedBy: string;
  note?: string;
}

export default function SongSuggestionsSection() {
  const [songs, setSongs] = useState<SongRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [suggestedBy, setSuggestedBy] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchSongs = async () => {
    setLoading(true);
    setLoadError(null);
    const path = 'songRequests';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));
      const snap = await getDocs(q);
      const loaded: SongRequestItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          artist: String(data.artist || ''),
          suggestedBy: String(data.suggestedBy || ''),
          note: typeof data.note === 'string' ? data.note : undefined,
        };
      });
      setSongs(loaded);
    } catch (error) {
      setLoadError('No pudimos cargar la lista de canciones en este momento.');
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Error logged via handleFirestoreError; keep UI friendly for guests
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSongs();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedSuccess(false);

    const cleanTitle = title.trim().slice(0, 100);
    const cleanArtist = artist.trim().slice(0, 100);
    const cleanSuggestedBy = suggestedBy.trim().slice(0, 80);
    const cleanNote = note.trim().slice(0, 200);

    if (!cleanTitle || !cleanArtist || !cleanSuggestedBy) {
      setFormError('Por favor indica el título, el artista y tu nombre.');
      return;
    }

    setSubmitting(true);
    const docId = `song_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = `songRequests/${docId}`;

    const payload: Record<string, unknown> = {
      title: cleanTitle,
      artist: cleanArtist,
      suggestedBy: cleanSuggestedBy,
      createdAt: serverTimestamp(),
    };
    if (cleanNote) {
      payload.note = cleanNote;
    }

    try {
      await setDoc(doc(db, 'songRequests', docId), payload);
      setSongs((prev) => [
        {
          id: docId,
          title: cleanTitle,
          artist: cleanArtist,
          suggestedBy: cleanSuggestedBy,
          note: cleanNote || undefined,
        },
        ...prev,
      ]);
      setTitle('');
      setArtist('');
      setSuggestedBy('');
      setNote('');
      setSubmittedSuccess(true);
      window.setTimeout(() => setSubmittedSuccess(false), 4000);
    } catch (error) {
      setFormError('No se pudo guardar tu canción. Inténtalo de nuevo en unos segundos.');
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged structurally
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="musica" className="border-b border-[#C9DBD0] wc-wash-band py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
            04. Banda Sonora
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#142119] [text-wrap:balance]">
            Sugerencia de canciones para la fiesta
          </h2>
          <p className="mt-3 text-base text-[#465B4E] leading-relaxed">
            Queremos que la pista no pare ni un segundo. ¿Qué canción te levanta de la silla en cuanto suena?
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 border border-[#C9DBD0] wc-stationery-card p-7 sm:p-8 space-y-5"
          >
            <div>
              <label htmlFor="song-title" className="block text-sm font-medium text-[#142119] mb-1.5">
                Título de la canción *
              </label>
              <input
                id="song-title"
                type="text"
                maxLength={100}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Mi Gran Noche"
                className="w-full px-3.5 py-2.5 bg-[#FAFDFB] border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
              />
            </div>

            <div>
              <label htmlFor="song-artist" className="block text-sm font-medium text-[#142119] mb-1.5">
                Artista o grupo *
              </label>
              <input
                id="song-artist"
                type="text"
                maxLength={100}
                required
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Ej. Raphael"
                className="w-full px-3.5 py-2.5 bg-[#FAFDFB] border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
              />
            </div>

            <div>
              <label htmlFor="song-guest" className="block text-sm font-medium text-[#142119] mb-1.5">
                Tu nombre *
              </label>
              <input
                id="song-guest"
                type="text"
                maxLength={80}
                required
                value={suggestedBy}
                onChange={(e) => setSuggestedBy(e.target.value)}
                placeholder="Ej. Laura G."
                className="w-full px-3.5 py-2.5 bg-[#FAFDFB] border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
              />
            </div>

            <div>
              <label htmlFor="song-note" className="block text-sm font-medium text-[#142119] mb-1.5">
                Dedicatoria (opcional)
              </label>
              <input
                id="song-note"
                type="text"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Para bailar con los primos..."
                className="w-full px-3.5 py-2.5 bg-[#FAFDFB] border border-[#C9DBD0] text-sm text-[#142119] placeholder:text-[#738A7C] focus:outline-none focus:border-[#1F4E3D]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-3.5 py-2.5">
                {formError}
              </p>
            )}

            {submittedSuccess && (
              <div className="flex items-center gap-2 text-sm text-[#1F4E3D] bg-[#EAF3EE] border border-[#C9DBD0] px-3.5 py-2.5">
                <Check className="w-4 h-4 shrink-0" />
                <span>¡Canción añadida a la lista de la fiesta!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1F4E3D] text-white text-sm font-medium hover:bg-[#163A2D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Añadiendo canción...' : 'Añadir a la playlist'}</span>
            </button>
          </form>

          {/* Playlist wall */}
          <div className="lg:col-span-7 border border-[#C9DBD0] wc-stationery-card p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#C9DBD0]">
              <div className="flex items-center gap-2 text-sm font-medium text-[#142119]">
                <Music className="w-4 h-4 text-[#1F4E3D]" />
                <span>Canciones propuestas por los invitados</span>
              </div>
              <span className="text-xs text-[#465B4E] tabular-nums">
                {songs.length} {songs.length === 1 ? 'tema' : 'temas'}
              </span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-[#465B4E]">
                Cargando propuestas musicales...
              </div>
            ) : loadError ? (
              <div className="py-8 text-sm text-rose-800">{loadError}</div>
            ) : songs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-serif text-2xl text-[#142119]">Sé el primero en estrenar la pista</p>
                <p className="text-sm text-[#465B4E] mt-2">
                  Añade tu canción favorita en el formulario para que aparezca aquí.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#C9DBD0] max-h-[440px] overflow-y-auto pr-1">
                {songs.map((song) => (
                  <li key={song.id} className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <div>
                      <p className="text-base font-medium text-[#142119]">
                        {song.title}{' '}
                        <span className="font-normal text-[#465B4E]">— {song.artist}</span>
                      </p>
                      {song.note && (
                        <p className="text-xs font-serif italic text-[#465B4E] mt-0.5">
                          «{song.note}»
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-[#465B4E] whitespace-nowrap shrink-0">
                      Propuesta por {song.suggestedBy}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
