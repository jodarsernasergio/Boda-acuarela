/**
 * Especificación de pruebas de reglas Firestore para los 12 payloads maliciosos ("Dirty Dozen").
 * Verifica que toda escritura con campos sombra, tipos inválidos, tamaños excedidos,
 * suplantación de correo no verificado o lectura de PII en /rsvps sea rechazada con PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  description: string;
  collection: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    description: 'Shadow field isAdmin in /rsvps create',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'Invitado', attending: true, guestsCount: 1, busOption: 'none', allergies: [], isAdmin: true },
  },
  {
    id: 2,
    description: 'Oversized guestName (>100 chars) in /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'A'.repeat(101), attending: true, guestsCount: 1, busOption: 'none', allergies: [] },
  },
  {
    id: 3,
    description: 'Invalid busOption enum in /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'Carlos', attending: true, guestsCount: 1, busOption: 'helicopter', allergies: [] },
  },
  {
    id: 4,
    description: 'Out-of-bounds guestsCount (99) in /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'Carlos', attending: true, guestsCount: 99, busOption: 'none', allergies: [] },
  },
  {
    id: 5,
    description: 'Spoofed client timestamp in /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'Carlos', attending: true, guestsCount: 1, busOption: 'none', allergies: [], createdAt: '2025-01-01T00:00:00Z' },
  },
  {
    id: 6,
    description: 'Disallowed allergy item in /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { guestName: 'Carlos', attending: true, guestsCount: 1, busOption: 'none', allergies: ['X'.repeat(200)] },
  },
  {
    id: 7,
    description: 'Non-admin list/get on PII /rsvps',
    collection: 'rsvps',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    description: 'Unverified email spoofing admin on /rsvps',
    collection: 'rsvps',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    description: 'Path poisoning ID on /rsvps',
    collection: 'rsvps',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    description: 'Mutating immutable createdAt on /rsvps update',
    collection: 'rsvps',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    description: 'Shadow field or oversized title on /songRequests',
    collection: 'songRequests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { title: '', artist: 'Artist', suggestedBy: 'Ana', approved: true },
  },
  {
    id: 12,
    description: 'Non-admin delete on /songRequests',
    collection: 'songRequests',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
];
