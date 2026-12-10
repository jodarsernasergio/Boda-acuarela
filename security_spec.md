# Especificación de Seguridad Firestore

## 1. Invariantes de Datos
- Cada documento en `/rsvps/{rsvpId}` tiene un ID alfanumérico válido (`^[a-zA-Z0-9_-]+$`, máx. 128 caracteres), campos estrictos (`hasAll` + `hasOnly`), límites de longitud exactos y `createdAt == request.time`.
- Los datos personales de los invitados (`email`, `allergies`, `dietaryNotes`, `message`, `guestName`) en `/rsvps` jamás pueden ser leídos (`get` o `list`) por usuarios no administradores.
- Cada documento en `/songRequests/{songId}` carece de información personal sensible (PII), admite lectura pública acotada para mostrar la lista de canciones de la fiesta y restringe modificación/eliminación a administradores verificados.
- El acceso de administrador requiere `request.auth != null`, correo verificado (`email_verified == true`) o registro explícito en `/admins/{uid}`.

## 2. "Dirty Dozen" Payloads de Prueba
1. Crear `/rsvps` con campo sombra `isAdmin: true`. -> `PERMISSION_DENIED`
2. Crear `/rsvps` con `guestName` de más de 100 caracteres. -> `PERMISSION_DENIED`
3. Crear `/rsvps` con `busOption: "helicopter"`. -> `PERMISSION_DENIED`
4. Crear `/rsvps` con `guestsCount: 99`. -> `PERMISSION_DENIED`
5. Crear `/rsvps` con `createdAt` falsificado (no `request.time`). -> `PERMISSION_DENIED`
6. Crear `/rsvps` con `allergies` fuera de la lista permitida o más de 6 elementos. -> `PERMISSION_DENIED`
7. Leer (`get` o `list`) `/rsvps` como invitado anónimo o usuario autenticado no administrador. -> `PERMISSION_DENIED`
8. Leer `/rsvps` como usuario con email `jodarsernasergio@gmail.com` pero `email_verified: false`. -> `PERMISSION_DENIED`
9. Crear `/rsvps` con ID malicioso `../../admins/evil`. -> `PERMISSION_DENIED`
10. Actualizar `/rsvps` modificando `createdAt`. -> `PERMISSION_DENIED`
11. Crear `/songRequests` con `title` vacío o > 100 caracteres o campo extra `approved: true`. -> `PERMISSION_DENIED`
12. Eliminar `/songRequests` como usuario no administrador. -> `PERMISSION_DENIED`
