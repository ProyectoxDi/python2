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

function rateLimitedResponse(retryAfterSeconds: number, origin: string) {
  return new Response(JSON.stringify({
    error: "Demasiados intentos. Intenta de nuevo más tarde.",
  }), {
    status: 429,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
      "Retry-After": String(retryAfterSeconds),
    },
  });
}

async function createRateLimitHash(value: string, secretKey: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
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
    return response({ error: "Servicio de autenticación no configurado." }, 503, origin);
  }

  if (Number(req.headers.get("content-length") || 0) > 4096) {
    return response({ error: "Solicitud demasiado grande." }, 413, origin);
  }

  let body: { username?: unknown; password?: unknown };
  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 4096) {
      return response({ error: "Solicitud demasiado grande." }, 413, origin);
    }
    body = JSON.parse(rawBody);
  } catch {
    return response({ error: "Solicitud no válida." }, 400, origin);
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/.test(username) ||
      password.length < 1 || password.length > 256) {
    return response({ error: "Usuario o contraseña incorrectos." }, 401, origin);
  }

  try {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const clientIp = (
      req.headers.get("cf-connecting-ip") ??
      req.headers.get("x-real-ip") ??
      "unknown"
    ).trim().slice(0, 64);
    const usernameIpHash = await createRateLimitHash(
      username.toLowerCase() + "\n" + clientIp,
      serviceRoleKey,
    );
    const ipHash = await createRateLimitHash("ip\n" + clientIp, serviceRoleKey);
    const { data: rateLimitData, error: rateLimitError } = await admin.rpc(
      "consume_username_login_attempt",
      {
        p_username_ip_hash: usernameIpHash,
        p_ip_hash: ipHash,
      },
    );
    const rateLimit = Array.isArray(rateLimitData) ? rateLimitData[0] : rateLimitData;

    if (rateLimitError || !rateLimit || typeof rateLimit.allowed !== "boolean") {
      console.error("No se pudo consultar el límite de intentos de inicio de sesión.");
      return response({ error: "Servicio de autenticación temporalmente no disponible." }, 503, origin);
    }

    if (!rateLimit.allowed) {
      const retryAfter = Number.isInteger(rateLimit.retry_after_seconds)
        ? Math.max(1, rateLimit.retry_after_seconds)
        : 900;
      return rateLimitedResponse(retryAfter, origin);
    }

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, status")
      .eq("username", username.toLowerCase())
      .maybeSingle();

    if (profileError || !profile || profile.status !== "active") {
      return response({ error: "Usuario o contraseña incorrectos." }, 401, origin);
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
      return response({ error: "Usuario o contraseña incorrectos." }, 401, origin);
    }

    const { error: resetRateLimitError } = await admin.rpc(
      "reset_username_login_attempts",
      { p_username_ip_hash: usernameIpHash },
    );
    if (resetRateLimitError) {
      console.error("No se pudo reiniciar el contador de intentos tras un acceso correcto.");
    }

    return response({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      token_type: data.session.token_type,
      expires_in: data.session.expires_in,
    }, 200, origin);
  } catch (error) {
    console.error("Error interno en username-login:", error);
    return response({ error: "No se pudo completar el inicio de sesión." }, 500, origin);
  }
});
