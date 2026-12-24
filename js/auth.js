/* ==========================================================
   PYTHONNEUROBOT
   AUTENTICACIÓN Y SESIÓN DE USUARIO
   Requiere Supabase JS v2 y configuración pública del proyecto.
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.AUTH = (function () {
  "use strict";

  let client = null;
  let session = null;
  let profile = null;
  let initialized = false;
  let authGeneration = 0;

  function config() {
    return window.ACADEMIA.CONFIG &&
      window.ACADEMIA.CONFIG.supabase
      ? window.ACADEMIA.CONFIG.supabase
      : {};
  }

  function isConfigured() {
    const value = config();
    return Boolean(
      value.url &&
      value.anonKey &&
      window.supabase &&
      typeof window.supabase.createClient === "function"
    );
  }

  async function loadProfile(userId, generation = authGeneration) {
    const { data, error } = await client
      .from("profiles")
      .select("id, username, display_name, role, status")
      .eq("id", userId)
      .maybeSingle();

    if (error || !data || data.status !== "active") {
      throw new Error("La cuenta no está habilitada. Contacta al administrador.");
    }

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    const currentSession = sessionData && sessionData.session;
    if (sessionError || !currentSession ||
        currentSession.user.id !== userId ||
        generation !== authGeneration) {
      throw new Error("La sesión cambió durante la validación del perfil.");
    }

    profile = data;
    session = currentSession;
    window.ACADEMIA.PROGRESS.setStudentIdProvider(() => {
      if (!profile || !profile.id) {
        throw new Error("No existe una identidad autenticada.");
      }
      return profile.id;
    });
    return profile;
  }

  function clearIdentity() {
    authGeneration += 1;
    session = null;
    profile = null;
    window.ACADEMIA.PROGRESS.setStudentIdProvider(null);
  }

  async function initialize() {
    initialized = true;

    if (!isConfigured()) {
      renderConfigurationError();
      return false;
    }

    if (!window.__ACADEMIA_AUTH_EVENTS_BOUND__) {
      document.addEventListener("click", function (event) {
        const button = event.target && event.target.closest
          ? event.target.closest("#auth-logout")
          : null;
        if (button) {
          signOut().catch(function (error) {
            console.error("No se pudo cerrar la sesión:", error);
          });
        }
      });
      window.__ACADEMIA_AUTH_EVENTS_BOUND__ = true;
    }

    const value = config();
    client = window.supabase.createClient(value.url, value.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });

    client.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT" || !nextSession) {
        clearIdentity();
        if (window.ACADEMIA.APP) renderLogin();
        return;
      }

      // Evitar operaciones Supabase dentro del callback de Auth:
      // su mutex interno puede bloquear llamadas asíncronas anidadas.
      const generation = ++authGeneration;
      window.setTimeout(function () {
        loadProfile(nextSession.user.id, generation).catch(async function (error) {
          // Una respuesta antigua nunca debe cerrar una sesión más reciente.
          if (generation !== authGeneration) return;
          console.error("La sesión no tiene un perfil activo:", error);
          await client.auth.signOut();
          if (generation !== authGeneration) return;
          clearIdentity();
          renderLogin("La cuenta no está habilitada. Contacta al administrador.");
        });
      }, 0);
    });

    const { data, error } = await client.auth.getSession();
    if (error) {
      clearIdentity();
      renderLogin();
      return false;
    }

    if (data.session) {
      try {
        await loadProfile(data.session.user.id, authGeneration);
        return true;
      } catch (profileError) {
        await client.auth.signOut();
        clearIdentity();
        console.error("No se pudo validar el perfil autenticado:", profileError);
      }
    }

    return false;
  }

  async function signIn(username, password) {
    if (!client) throw new Error("La autenticación no está configurada.");

    const value = config();
    const response = await fetch(value.url.replace(/\/$/, "") + "/functions/v1/username-login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": value.anonKey,
      },
      body: JSON.stringify({ username, password }),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token || !payload.refresh_token) {
      throw new Error(payload.error || "No se pudo iniciar sesión.");
    }

    const { error } = await client.auth.setSession({
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
    });
    if (error) throw new Error("No se pudo establecer la sesión.");

    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData || !userData.user) {
      throw new Error("No se pudo verificar la identidad de la sesión.");
    }

    await loadProfile(userData.user.id, authGeneration);
    return profile;
  }

  async function signOut() {
    if (!client) return;
    const { error } = await client.auth.signOut();
    clearIdentity();
    if (error) throw error;
    renderLogin();
  }

  function isAuthenticated() {
    return Boolean(session && profile && profile.status === "active");
  }

  function getProfile() {
    return profile ? { ...profile } : null;
  }

  function renderConfigurationError() {
    const app = document.getElementById("app");
    if (!app) return;
    app.innerHTML = `
      <main class="auth-screen">
        <section class="auth-card" role="alert">
          <div class="auth-brand">Py</div>
          <h1>PythonNeurobot</h1>
          <h2>Configuración pendiente</h2>
          <p>La plataforma todavía no está conectada a su servicio de autenticación.</p>
          <p class="auth-help">Configura la URL y la clave pública de Supabase, aplica las migraciones y despliega las funciones antes de habilitar el acceso.</p>
        </section>
      </main>
    `;
  }

  function renderLogin(message = "") {
    const app = document.getElementById("app");
    if (!app) return;

    app.innerHTML = `
      <main class="auth-screen">
        <section class="auth-card">
          <div class="auth-brand">Py</div>
          <p class="auth-eyebrow">PLATAFORMA DE APRENDIZAJE</p>
          <h1>Bienvenido</h1>
          <p class="auth-subtitle">Ingresa con las credenciales proporcionadas por tu administrador.</p>
          <form id="auth-login-form" novalidate>
            <label for="auth-username">Nombre de usuario</label>
            <input id="auth-username" name="username" type="text"
              autocomplete="username" minlength="3" maxlength="32"
              required placeholder="Tu nombre de usuario">
            <label for="auth-password">Contraseña</label>
            <input id="auth-password" name="password" type="password"
              autocomplete="current-password" required maxlength="256"
              placeholder="Tu contraseña">
            <p class="auth-error" id="auth-error" role="alert">${message}</p>
            <button class="btn btn-primary auth-submit" id="auth-submit" type="submit">
              Iniciar sesión
            </button>
          </form>
          <p class="auth-footnote">¿Necesitas una cuenta? Solicítala al administrador de tu academia.</p>
        </section>
      </main>
    `;

    const form = document.getElementById("auth-login-form");
    const button = document.getElementById("auth-submit");
    const errorBox = document.getElementById("auth-error");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const username = form.elements.username.value.trim();
      const password = form.elements.password.value;
      errorBox.textContent = "";

      if (!form.reportValidity()) return;

      button.disabled = true;
      button.textContent = "Verificando...";
      try {
        await signIn(username, password);
        window.ACADEMIA.APP.goHome();
      } catch (error) {
        errorBox.textContent = error.message || "No se pudo iniciar sesión.";
      } finally {
        button.disabled = false;
        button.textContent = "Iniciar sesión";
      }
    });
  }

  return {
    initialize,
    signIn,
    signOut,
    isAuthenticated,
    getProfile,
    renderLogin,
    renderConfigurationError,
    isConfigured,
    getSupabaseClient: () => isAuthenticated() ? client : null,
    isInitialized: () => initialized,
  };
})();
