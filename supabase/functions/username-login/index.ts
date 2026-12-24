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
    return response({ error: "Servicio de autenticación no configurado." }, 503);
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return response({ error: "Solicitud no válida." }, 400);
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/.test(username) ||
      password.length < 1 || password.length > 256) {
    return response({ error: "Usuario o contraseña incorrectos." }, 401);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profile } = await admin
    .from("profiles")
    .select("id, status")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profile || profile.status !== "active") {
    return response({ error: "Usuario o contraseña incorrectos." }, 401);
  }

  const internalEmail = username.toLowerCase() + "@auth.pythonneurobot.invalid";
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await authClient.auth.signInWithPassword({
    email: internalEmail,
    password,
  });

  if (error || !data.session || data.user.id !== profile.id) {
    return response({ error: "Usuario o contraseña incorrectos." }, 401);
  }

  return response({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    token_type: data.session.token_type,
    expires_in: data.session.expires_in,
  });
});
