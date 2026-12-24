import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function readKeyMap(name: string): string | null {
  const raw = Deno.env.get(name);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed.default === "string" ? parsed.default : null;
  } catch {
    return null;
  }
}

function getPublishableKey(): string | null {
  return readKeyMap("SUPABASE_PUBLISHABLE_KEYS") ??
    Deno.env.get("SUPABASE_ANON_KEY") ?? null;
}

function getSecretKey(): string | null {
  return readKeyMap("SUPABASE_SECRET_KEYS") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? null;
}

function corsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function response(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  const allowedOrigin = Deno.env.get("APP_ORIGIN");
  const origin = req.headers.get("origin");
  if (!allowedOrigin || !origin || origin !== allowedOrigin) {
    return new Response(JSON.stringify({ error: "Origen no autorizado o servicio no configurado." }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return response({ error: "Solicitud no válida." }, 405, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = getPublishableKey();
  const serviceRoleKey = getSecretKey();
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response({ error: "Servicio administrativo no configurado." }, 503, origin);
  }

  const authorization = req.headers.get("Authorization") ?? "";
  const bearerMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!bearerMatch) return response({ error: "No autorizado." }, 401, origin);
  const accessToken = bearerMatch[1];

  if (Number(req.headers.get("content-length") || 0) > 16384) {
    return response({ error: "Solicitud demasiado grande." }, 413, origin);
  }

  let body: { username?: unknown; display_name?: unknown; password?: unknown };
  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 16384) {
      return response({ error: "Solicitud demasiado grande." }, 413, origin);
    }
    body = JSON.parse(rawBody);
  } catch {
    return response({ error: "Solicitud no válida." }, 400, origin);
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const displayName = typeof body.display_name === "string" ? body.display_name.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/.test(username) ||
      !displayName || displayName.length > 80 ||
      password.length < 10 || password.length > 128) {
    return response({ error: "Revisa el usuario, nombre visible y contraseña (mínimo 10 caracteres)." }, 400, origin);
  }

  try {
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: actorData, error: actorError } = await authClient.auth.getUser(accessToken);
    if (actorError || !actorData.user) return response({ error: "No autorizado." }, 401, origin);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: actorProfile, error: actorProfileError } = await admin
      .from("profiles")
      .select("role, status")
      .eq("id", actorData.user.id)
      .maybeSingle();

    if (actorProfileError || !actorProfile || actorProfile.role !== "admin" || actorProfile.status !== "active") {
      return response({ error: "No tienes permisos para crear cuentas." }, 403, origin);
    }

    const email = username.toLowerCase() + "@auth.pythonneurobot.invalid";
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createError || !created.user) {
      return response({ error: "No se pudo crear la cuenta. Verifica que el usuario no exista." }, 409, origin);
    }

    const { error: profileError } = await admin.from("profiles").insert({
      id: created.user.id,
      username: username.toLowerCase(),
      display_name: displayName,
      role: "student",
      status: "active",
    });

    if (profileError) {
      const { error: rollbackError } = await admin.auth.admin.deleteUser(created.user.id);
      if (rollbackError) console.error("No se pudo revertir el usuario sin perfil:", rollbackError);
      return response({ error: "No se pudo completar el perfil de la cuenta." }, 500, origin);
    }

    return response({
      user: { id: created.user.id, username, display_name: displayName, role: "student" },
    }, 201, origin);
  } catch (error) {
    console.error("Error interno en admin-create-user:", error);
    return response({ error: "No se pudo completar la creación de la cuenta." }, 500, origin);
  }
});
