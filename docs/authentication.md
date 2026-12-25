# Autenticación y administración de usuarios

## Modelo

- Supabase Auth administra las credenciales y emite las sesiones.
- El inicio de sesión visible utiliza username y contraseña.
- El username se resuelve exclusivamente en la Edge Function `username-login`.
- Cada usuario tiene un UUID de Supabase Auth y una fila propia en `public.profiles`.
- Los roles admitidos son `admin`, `teacher` y `student`; el alta administrativa crea únicamente estudiantes.
- No existe registro abierto desde el frontend.
- El cliente solo puede leer su propio perfil. No puede crear perfiles ni cambiar roles o estados.

## Alias interno de autenticación

Supabase Auth requiere correo o teléfono para `signInWithPassword`. Para no exigir ni almacenar el correo personal de estudiantes, el sistema utiliza un alias técnico derivado del username:

`<username-normalizado>@auth.pythonneurobot.invalid`

Este alias no es una dirección de correo real ni se utiliza para comunicaciones. La función de login consulta primero el perfil activo, deriva el alias y realiza la autenticación contra Supabase Auth. Los mensajes de error no revelan si el username existe.

## Protección contra intentos repetidos

La Edge Function `username-login` utiliza un contador atómico en PostgreSQL:

- Se permiten hasta 10 solicitudes por combinación de username y dirección IP dentro de una ventana de 15 minutos.
- Se aplica además un límite general de 600 solicitudes por IP dentro de la misma ventana, con un margen amplio para redes escolares compartidas.
- Al superar cualquiera de los límites, esa combinación o IP queda temporalmente bloqueada durante 15 minutos.
- La respuesta de bloqueo utiliza HTTP 429 y el encabezado `Retry-After`.
- Un inicio de sesión correcto reinicia el contador de la combinación username/IP; el contador general de IP expira por ventana.
- Las claves de ambos contadores se almacenan como HMAC-SHA-256 usando una clave secreta del servidor; la tabla no conserva usernames ni direcciones IP en texto plano.
- La IP se obtiene del encabezado de infraestructura `cf-connecting-ip`, con `x-real-ip` como alternativa.
- La tabla está en el esquema no expuesto `private`. Las funciones RPC públicas solo pueden ejecutarse con el rol interno `service_role`; los roles `anon` y `authenticated` no reciben acceso.

Esta protección en la función complementa, pero no sustituye, los límites nativos de Supabase Auth ni CAPTCHA/controles antiabuso adicionales antes de una exposición pública amplia.

## Alta de estudiantes

La Edge Function `admin-create-user`:

1. Valida el token del solicitante con Supabase Auth.
2. Comprueba en el servidor que el perfil del solicitante tenga rol `admin` y estado `active`.
3. Crea el usuario de Auth y su perfil con rol fijo `student`.
4. Si falla la creación del perfil, elimina el usuario de Auth para evitar cuentas huérfanas.

No acepta un rol enviado por el cliente.

## Configuración y despliegue

1. Crear el proyecto Supabase.
2. Aplicar las migraciones en orden:
   - `20261224000100_progress_sync.sql`
   - `20261224000200_user_profiles.sql`
   - `20261224000300_username_login_rate_limit.sql`
3. Configurar en el frontend `ACADEMIA.CONFIG.supabase.url` y `anonKey`. La publishable key (`sb_publishable_...`) es la única clave de API que puede estar en el navegador. Nunca uses la secret/service_role key en el frontend.
4. Configurar el secreto personalizado de Edge Functions `APP_ORIGIN` con el origen público exacto (por ejemplo, `https://academia.example.com`), sin ruta ni barra final. Supabase inyecta las variables de proyecto `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS` y `SUPABASE_SECRET_KEYS` cuando están disponibles; el código conserva compatibilidad con las variables legacy.
5. Conservar `supabase/config.toml`: `username-login` debe aceptar llamadas sin sesión previa (`verify_jwt = false`) y `admin-create-user` debe exigir JWT (`verify_jwt = true`). Desplegar ambas funciones después de aplicar sus migraciones requeridas.
6. Crear el primer administrador mediante un procedimiento manual y seguro desde Supabase: crear usuario Auth con su alias interno en minúsculas e insertar su perfil con username en minúsculas y rol `admin`. Nunca exponer la secret/service_role key en el navegador ni en el repositorio.
7. Antes de producción, revisar los límites nativos de Supabase Auth y configurar CAPTCHA/controles antiabuso adecuados para el entorno de publicación.
8. Verificar dominio exacto permitido, HTTPS, expiración/renovación de sesión y recuperación de cuentas mediante un proceso administrativo.

## Estado y limitaciones

Las migraciones `20261224000100_progress_sync.sql` y `20261224000200_user_profiles.sql` fueron aplicadas y verificadas en el proyecto Supabase PythonNeurobot. La migración `20261224000300_username_login_rate_limit.sql` debe aplicarse antes de desplegar la versión de `username-login` que invoca sus funciones RPC.

Las Edge Functions `username-login` y `admin-create-user` ya fueron desplegadas previamente. Cualquier cambio posterior en su código requiere un nuevo despliegue.

La primera versión no implementa todavía panel visual de administración, recuperación autónoma de contraseña, invitaciones docentes ni asignación de aulas. El endpoint de alta está limitado a cuentas de estudiante.

La protección por IP y username/IP reduce intentos automatizados, pero no elimina todos los riesgos de abuso: antes de producción debe complementarse con los límites nativos de Supabase Auth y, según el riesgo, CAPTCHA.
