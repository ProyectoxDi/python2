# Contrato de sincronización del progreso

## Alcance

La aplicación conserva actualmente el progreso en `academia-python.progress.v1` dentro de LocalStorage. Esta etapa prepara el esquema remoto y las reglas de conciliación; no activa llamadas de red ni presupone que exista una sesión autenticada.

## Datos remotos

- `student_progress`: resumen por estudiante, tema y reto.
- `challenge_attempts`: historial de intentos, con `local_attempt_id` para evitar duplicados al reintentar sincronizaciones.
- La identidad remota es el UUID de Supabase Auth (`auth.users.id`), nunca el identificador local `local-...`.
- El código fuente del estudiante no se sincroniza. Se conserva localmente hasta definir una política explícita de retención y privacidad.

## Conciliación no destructiva

1. Cada cuenta solo puede leer y modificar filas cuyo `student_id` coincida con `auth.uid()`.
2. Los intentos usan la clave única (`student_id`, `local_attempt_id`); repetir una operación debe ser idempotente.
3. Un intento local sin equivalente remoto se agrega; uno remoto sin equivalente local se conserva.
4. La aprobación es monotónica: `passed=true` nunca vuelve a `false` durante una fusión.
5. `first_passed_at` conserva la fecha válida más antigua; `last_attempt_at`, la más reciente.
6. El total de intentos se recalcula desde el conjunto conciliado; nunca se suman contadores locales y remotos a ciegas.
7. Los triggers de PostgreSQL preservan la aprobación, el conteo y las fechas monotónicas incluso si dos dispositivos escriben en paralelo. Un intento ya completado conserva su resultado y su identidad.
7. Si la lectura remota falla o expira la sesión, el progreso local permanece intacto y la sincronización queda pendiente.
8. Un perfil local anónimo no se asigna automáticamente a una cuenta. La vinculación requiere sesión autenticada y migración explícita para evitar mezclar estudiantes de un mismo dispositivo.

## Privacidad y seguridad

- RLS está habilitado en ambas tablas.
- El rol `authenticated` no tiene permiso de borrado.
- No se guardan contraseñas, tokens, correos, nombres ni código fuente en estas tablas.
- Las credenciales privilegiadas nunca se incluyen en el frontend.
- El progreso enviado desde el navegador es información declarada por el cliente, no una certificación inviolable. Las evaluaciones oficiales necesitarán validación del lado servidor.
- El acceso docente/institucional se añadirá después mediante relaciones de aula y políticas específicas.

## Implementación preparada y límites

- `js/sync.js` descarga por páginas, concilia antes de subir y realiza upserts idempotentes por lotes.
- Los intentos se sincronizan sin el campo `code`; el código fuente permanece exclusivamente en el navegador.
- La sincronización se programa al entrar a la aplicación, al cambiar el progreso y al recuperar conexión. Los errores dejan los datos locales intactos y se reintentan posteriormente.
- La migración explícita del progreso anónimo local a una cuenta autenticada todavía debe implementarse con una confirmación visible del usuario.

## Dependencias para activar la sincronización

- Crear el proyecto Supabase y aplicar esta migración.
- Crear el proyecto Supabase, configurar las claves públicas y los secretos del servidor, y aplicar las migraciones en orden.
- Desplegar las Edge Functions de autenticación y configurar el origen público exacto.
- Implementar una pantalla de consentimiento para migrar el progreso anónimo local a la cuenta autenticada; no se vincula automáticamente.
- Probar migración, reintentos, sesiones vencidas, dos dispositivos, concurrencia y conflictos en una instancia real antes de activar sincronización en producción.
