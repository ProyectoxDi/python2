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

      window.ACADEMIA.AUTH.initialize()
        .catch(function (error) {
          console.error("No se pudo inicializar la autenticación:", error);
          window.ACADEMIA.AUTH.renderLogin("No se pudo conectar con el servicio. Inténtalo más tarde.");
          return false;
        })
        .then(function () {
          window.ACADEMIA.APP.initialize();
        });

    } else {

      console.error(
        "No se pudieron cargar los módulos de Academia Python."
      );

    }

  }
);