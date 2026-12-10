import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Download, LogOut, Trash2, X } from 'lucide-react';
import { ADMIN_EMAIL, auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';

interface AdminRsvpRecord {
  id: string;
  guestName: string;
  email?: string;
  attending: boolean;
  guestsCount: number;
  busOption: string;
  allergies: string[];
  dietaryNotes?: string;
  message?: string;
}

interface AdminSongRecord {
  id: string;
  title: string;
  artist: string;
  suggestedBy: string;
}

interface AdminDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

const BUS_TEXT: Record<string, string> = {
  both: 'Ida y vuelta',
  outbound: 'Solo ida',
  return: 'Solo vuelta',
  none: 'Vehículo propio',
};

export default function AdminDashboardModal({ open, onClose }: AdminDashboardModalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [rsvps, setRsvps] = useState<AdminRsvpRecord[]>([]);
  const [songs, setSongs] = useState<AdminSongRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!open || !authReady || !user) return;

    const loadAdminData = async () => {
      setLoading(true);
      setError(null);
      try {
        const rsvpSnap = await getDocs(
          query(collection(db, 'rsvps'), orderBy('createdAt', 'desc'), limit(200)),
        );
        const rsvpList: AdminRsvpRecord[] = rsvpSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            guestName: String(data.guestName || ''),
            email: typeof data.email === 'string' ? data.email : undefined,
            attending: Boolean(data.attending),
            guestsCount: Number(data.guestsCount || 0),
            busOption: String(data.busOption || 'none'),
            allergies: Array.isArray(data.allergies) ? data.allergies.map(String) : [],
            dietaryNotes: typeof data.dietaryNotes === 'string' ? data.dietaryNotes : undefined,
            message: typeof data.message === 'string' ? data.message : undefined,
          };
        });
        setRsvps(rsvpList);

        const songSnap = await getDocs(
          query(collection(db, 'songRequests'), orderBy('createdAt', 'desc'), limit(100)),
        );
        setSongs(
          songSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              artist: String(data.artist || ''),
              suggestedBy: String(data.suggestedBy || ''),
            };
          }),
        );
      } catch (err) {
        setError(
          `Esta cuenta (${user.email || 'sin correo'}) no tiene permisos de administrador para leer las confirmaciones privadas.`,
        );
        try {
          handleFirestoreError(err, OperationType.LIST, 'rsvps');
        } catch {
          // Structured log emitted
        }
      } finally {
        setLoading(false);
      }
    };

    void loadAdminData();
  }, [open, authReady, user]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setError('No se pudo completar el inicio de sesión con Google.');
    }
  };

  const handleDeleteSong = async (songId: string) => {
    try {
      await deleteDoc(doc(db, 'songRequests', songId));
      setSongs((prev) => prev.filter((s) => s.id !== songId));
    } catch (err) {
      setError('No se pudo eliminar la canción.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `songRequests/${songId}`);
      } catch {
        // Logged
      }
    }
  };

  const handleExportCsv = () => {
    const headers = ['Nombre', 'Email', 'Asiste', 'Asistentes', 'Autobús', 'Alergias', 'Notas dieta', 'Mensaje'];
    const rows = rsvps.map((r) => [
      r.guestName,
      r.email || '',
      r.attending ? 'Sí' : 'No',
      String(r.guestsCount),
      BUS_TEXT[r.busOption] || r.busOption,
      r.allergies.join(' / '),
      r.dietaryNotes || '',
      r.message || '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'confirmaciones-boda.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const confirmedGuests = rsvps
    .filter((r) => r.attending)
    .reduce((acc, r) => acc + r.guestsCount, 0);
  const busSeatsNeeded = rsvps
    .filter((r) => r.attending && r.busOption !== 'none')
    .reduce((acc, r) => acc + r.guestsCount, 0);
  const allergyEntries = rsvps.filter(
    (r) => r.attending && (r.allergies.length > 0 || Boolean(r.dietaryNotes)),
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Panel privado de los novios"
    >
      <div className="wc-stationery-card border border-[#C9DBD0] w-full max-w-4xl max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#C9DBD0]">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#142119]">
              Panel privado de invitados
            </h2>
            <p className="text-xs text-[#465B4E]">
              Acceso exclusivo para {ADMIN_EMAIL}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="p-2 text-[#465B4E] hover:text-[#142119] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!user ? (
            <div className="py-10 text-center space-y-4">
              <p className="text-sm text-[#465B4E] max-w-md mx-auto">
                Inicia sesión con tu cuenta de Google para consultar las confirmaciones RSVP, plazas de autobús y alergias alimentarias.
              </p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-6 py-3 bg-[#1F4E3D] text-white text-sm font-medium hover:bg-[#163A2D] transition-colors cursor-pointer"
              >
                Entrar con Google
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C9DBD0]">
                <p className="text-sm text-[#465B4E]">
                  Sesión iniciada como <span className="font-medium text-[#142119]">{user.email}</span>
                </p>
                <div className="flex items-center gap-3">
                  {rsvps.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EAF3EE] border border-[#C9DBD0] text-xs font-medium text-[#142119] hover:bg-[#DCECE3] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Descargar CSV
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void signOut(auth)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9DBD0] text-xs font-medium text-[#465B4E] hover:text-[#142119] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Cerrar sesión
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-4 py-3">{error}</p>
              )}

              {loading ? (
                <p className="text-sm text-[#465B4E] py-6">Cargando confirmaciones...</p>
              ) : !error && (
                <>
                  {/* KPI strip */}
                  <div className="grid grid-cols-3 gap-4 border-b border-[#C9DBD0] pb-6">
                    <div>
                      <p className="font-serif text-3xl font-medium text-[#142119] tabular-nums">
                        {confirmedGuests}
                      </p>
                      <p className="text-xs text-[#465B4E]">Invitados confirmados</p>
                    </div>
                    <div>
                      <p className="font-serif text-3xl font-medium text-[#142119] tabular-nums">
                        {busSeatsNeeded}
                      </p>
                      <p className="text-xs text-[#465B4E]">Plazas de autobús</p>
                    </div>
                    <div>
                      <p className="font-serif text-3xl font-medium text-[#142119] tabular-nums">
                        {allergyEntries}
                      </p>
                      <p className="text-xs text-[#465B4E]">Registros con alergias</p>
                    </div>
                  </div>

                  {/* RSVPs list */}
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#142119] mb-3">
                      Confirmaciones recibidas ({rsvps.length})
                    </h3>
                    {rsvps.length === 0 ? (
                      <p className="text-sm text-[#465B4E]">Aún no hay confirmaciones registradas.</p>
                    ) : (
                      <div className="divide-y divide-[#C9DBD0] border-y border-[#C9DBD0]">
                        {rsvps.map((r) => (
                          <div key={r.id} className="py-3.5 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <p className="font-medium text-[#142119]">
                                {r.guestName}{' '}
                                <span className="font-normal text-[#465B4E]">
                                  · {r.attending ? `${r.guestsCount} asistentes` : 'No asiste'} · {BUS_TEXT[r.busOption] || r.busOption}
                                </span>
                              </p>
                              {(r.allergies.length > 0 || r.dietaryNotes) && (
                                <p className="text-xs text-[#1F4E3D] mt-0.5">
                                  Dieta: {[...r.allergies, r.dietaryNotes].filter(Boolean).join(', ')}
                                </p>
                              )}
                              {r.message && (
                                <p className="text-xs italic text-[#465B4E] mt-0.5">«{r.message}»</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Songs moderation */}
                  {songs.length > 0 && (
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[#142119] mb-3">
                        Moderar canciones ({songs.length})
                      </h3>
                      <div className="divide-y divide-[#C9DBD0] border-y border-[#C9DBD0]">
                        {songs.map((s) => (
                          <div key={s.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                            <span>
                              <strong>{s.title}</strong> — {s.artist}{' '}
                              <span className="text-xs text-[#465B4E]">({s.suggestedBy})</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDeleteSong(s.id)}
                              aria-label={`Eliminar ${s.title}`}
                              className="p-1.5 text-[#465B4E] hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
