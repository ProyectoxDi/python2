# Autenticación y administración de usuarios

## Modelo

- Supabase Auth administra las credenciales y emite las sesiones.
- El inicio de sesión visible utiliza username y contraseña.
- El username se resuelve exclusivamente en la Edge Function `username-login`.
- Cada usuario tiene un UUID de Supabase Auth y una fila propia en `public.profiles`.
- Los roles admitidos son `admin`, `teacher` y `student`; el alta pública crea únicamente estudiantes.
- No existe registro abierto desde el frontend.
- El cliente solo puede leer su propio perfil. No puede crear perfiles ni cambiar roles o estados.

## Alias interno de autenticación

Supabase Auth requiere correo o teléfono para `signInWithPassword`. Para no exigir ni almacenar el correo personal de estudiantes, el sistema utiliza un alias técnico derivado del username:

`<username-normalizado>@auth.pythonneurobot.invalid`

Este alias no es una dirección de correo real ni se utiliza para comunicaciones. La función de login consulta primero el perfil activo, deriva el alias y realiza la autenticación contra Supabase Auth. Los mensajes de error no revelan si el username existe.

## Alta de estudiantes

La Edge Function `admin-create-user`:
1. Valida el token del solicitante con Supabase Auth.
2. Comprueba en el servidor que el perfil del solicitante tenga rol `admin` y estado `active`.
3. Crea el usuario de Auth y su perfil con rol fijo `student`.
4. Si falla la creación del perfil, elimina el usuario de Auth para evitar cuentas huérfanas.

No acepta un rol enviado por el cliente.

## Configuración requerida antes de desplegar

1. Crear el proyecto Supabase.
2. Aplicar primero `20261224000100_progress_sync.sql` y luego `20261224000200_user_profiles.sql`.
3. Configurar en el frontend `ACADEMIA.CONFIG.supabase.url` y `anonKey`. La publishable key (`sb_publishable_...`) es la única clave de API que puede estar en el navegador. Nunca uses la secret/service_role key en el frontend.
4. Configurar los secretos de Edge Functions: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y `APP_ORIGIN`.
   - `APP_ORIGIN` debe ser el origen público exacto de la aplicación (por ejemplo, `https://academia.example.com`), sin ruta ni barra final. Las funciones rechazan solicitudes si el secreto falta o el encabezado `Origin` no coincide exactamente.
5. Conservar `supabase/config.toml`: `username-login` debe aceptar llamadas sin sesión previa (`verify_jwt = false`) y `admin-create-user` debe exigir JWT (`verify_jwt = true`). Desplegar ambas funciones respetando esta configuración.
6. Crear el primer administrador mediante un procedimiento manual desde Supabase: crear usuario Auth con su alias interno en minúsculas e insertar su perfil con username en minúsculas y rol `admin`. Nunca exponer la service role key en el navegador ni en el repositorio.
7. Configurar límites de intentos/rate limiting para login en la capa perimetral antes de producción.
8. Verificar dominio exacto permitido, HTTPS, expiración/renovación de sesión y recuperación de cuentas mediante un proceso administrativo.

## Estado y limitaciones

Las dos migraciones SQL (`20261224000100_progress_sync.sql` y `20261224000200_user_profiles.sql`) ya se aplicaron y verificaron en el proyecto Supabase PythonNeurobot. Las Edge Functions aún no se han desplegado y sus secretos todavía deben configurarse. El acceso remoto permanecerá cerrado hasta completar y probar esos pasos.

La primera versión no implementa todavía panel visual de administración, recuperación autónoma de contraseña, invitaciones docentes ni asignación de aulas. El endpoint de alta está limitado a cuentas de estudiante. Estas funciones corresponden a los bloques de roles y gestión institucional.
