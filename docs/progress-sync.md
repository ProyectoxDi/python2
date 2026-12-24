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
7. Si la lectura remota falla o expira la sesión, el progreso local permanece intacto y la sincronización queda pendiente.
8. Un perfil local anónimo no se asigna automáticamente a una cuenta. La vinculación requiere sesión autenticada y migración explícita para evitar mezclar estudiantes de un mismo dispositivo.

## Privacidad y seguridad

- RLS está habilitado en ambas tablas.
- El rol `authenticated` no tiene permiso de borrado.
- No se guardan contraseñas, tokens, correos, nombres ni código fuente en estas tablas.
- Las credenciales privilegiadas nunca se incluyen en el frontend.
- El progreso enviado desde el navegador es información declarada por el cliente, no una certificación inviolable. Las evaluaciones oficiales necesitarán validación del lado servidor.
- El acceso docente/institucional se añadirá después mediante relaciones de aula y políticas específicas.

## Dependencias para activar la sincronización

- Crear el proyecto Supabase y aplicar esta migración.
- Implementar autenticación y resolver username de forma segura.
- Inyectar el UUID autenticado mediante el adaptador de identidad existente.
- Implementar el exportador/conciliador local y las operaciones remotas idempotentes.
- Probar migración, reintentos, sesiones vencidas, dos dispositivos y conflictos antes de activar sincronización automática.
