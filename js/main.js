/* ==========================================================
   ACADEMIA PYTHON
   PUNTO DE ENTRADA
   ========================================================== */

document.addEventListener(
  "DOMContentLoaded",
  function () {

    if (
      window.ACADEMIA &&
      window.ACADEMIA.APP
    ) {

      const auth = window.ACADEMIA.AUTH;

      if (!auth || typeof auth.initialize !== "function") {
        console.error("El módulo de autenticación no está disponible.");
        return;
      }

      auth.initialize()
        .then(function (authenticated) {
          if (authenticated && auth.isAuthenticated()) {
            window.ACADEMIA.APP.initialize();
          } else if (auth.isConfigured()) {
            auth.renderLogin();
          } else {
            auth.renderConfigurationError();
          }
        })
        .catch(function (error) {
          console.error("No se pudo inicializar la autenticación:", error);
          if (auth.isConfigured()) {
            auth.renderLogin("No se pudo conectar con el servicio. Inténtalo más tarde.");
          } else {
            auth.renderConfigurationError();
          }
        });

    } else {

      console.error(
        "No se pudieron cargar los módulos de Academia Python."
      );

    }

  }
);