import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Solicitud no válida." }, 405);

  const origin = req.headers.get("origin");
  const allowedOrigin = Deno.env.get("APP_ORIGIN");
  if (allowedOrigin && origin !== allowedOrigin) {
    return response({ error: "Origen no autorizado." }, 403);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response({ error: "Servicio administrativo no configurado." }, 503);
  }

  const authorization = req.headers.get("Authorization") ?? "";
  const accessToken = authorization.replace(/^Bearer\s+/i, "");
  if (!accessToken) return response({ error: "No autorizado." }, 401);

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: actorData, error: actorError } = await authClient.auth.getUser(accessToken);
  if (actorError || !actorData.user) return response({ error: "No autorizado." }, 401);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: actorProfile } = await admin
    .from("profiles")
    .select("role, status")
    .eq("id", actorData.user.id)
    .maybeSingle();

  if (!actorProfile || actorProfile.role !== "admin" || actorProfile.status !== "active") {
    return response({ error: "No tienes permisos para crear cuentas." }, 403);
  }

  let body: { username?: unknown; display_name?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return response({ error: "Solicitud no válida." }, 400);
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const displayName = typeof body.display_name === "string" ? body.display_name.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/.test(username) ||
      !displayName || displayName.length > 80 ||
      password.length < 10 || password.length > 128) {
    return response({ error: "Revisa el usuario, nombre visible y contraseña (mínimo 10 caracteres)." }, 400);
  }

  const email = username.toLowerCase() + "@auth.pythonneurobot.invalid";
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    return response({ error: "No se pudo crear la cuenta. Verifica que el usuario no exista." }, 409);
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    username: username.toLowerCase(),
    display_name: displayName,
    role: "student",
    status: "active",
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return response({ error: "No se pudo completar el perfil de la cuenta." }, 500);
  }

  return response({
    user: {
      id: created.user.id,
      username,
      display_name: displayName,
      role: "student",
    },
  }, 201);
});
