/* ==========================================================
   ACADEMIA PYTHON
   MÓDULO: PANTALLA DE INICIO
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.HOME = {

  render: function () {

    const app = document.getElementById("app");

    if (!app) {

      console.error(
        "No se encontró el contenedor principal."
      );

      return;

    }


    const migrationPreview = window.ACADEMIA.PROGRESS.getLocalMigrationPreview();
    const currentProfile = window.ACADEMIA.AUTH.getProfile();
    const migrationUsername = currentProfile && currentProfile.username
      ? currentProfile.username
      : "tu cuenta";
    const migrationNotice = migrationPreview.hasLocalProgress
      ? `
        <section class="card local-progress-migration" aria-labelledby="local-migration-title">
          <h2 id="local-migration-title">Progreso guardado en este dispositivo</h2>
          <p>Encontramos ${migrationPreview.attempts} intentos en ${migrationPreview.challenges} retos
            (${migrationPreview.solved} aprobados) que todavía no están vinculados a esta cuenta.</p>
          <p>Cuenta de destino: <strong>@${migrationUsername}</strong>.</p>
          <p>Verifica que esta sea la cuenta correcta. La incorporación combina ambos historiales y no tiene una función automática para deshacerla. El progreso original del dispositivo se conservará.</p>
          <button class="btn btn-primary" id="migrate-local-progress" type="button">
            Incorporar mi progreso
          </button>
        </section>
      `
      : "";

    app.innerHTML = `

      <div class="app-container">

        <header class="main-header">

          <div class="header-content">

            <div class="brand">

              <div class="brand-icon">
                Py
              </div>

              <div class="brand-name">
                Academia Python
              </div>

            </div>

            <button
              class="header-auth-control"
              id="auth-logout"
              type="button"
              title="Cerrar sesión"
            >Cerrar sesión</button>

          </div>

        </header>

        <main class="main-content">

          ${migrationNotice}


          <!-- PORTADA -->

          <section class="home-hero">

            <div class="hero-content">

              <span class="hero-label">
                TU AVENTURA COMIENZA AQUÍ
              </span>

              <h1>

                Aprende a programar

                <span>con Python</span>

              </h1>

              <p class="hero-description">

                Descubre el mundo de la programación
                construyendo algoritmos mediante bloques
                y aprendiendo a comprender el código Python.

              </p>

              <div class="hero-actions">

                <button
                  class="btn btn-primary"
                  id="start-button"
                >
                  Comenzar aprendizaje
                </button>

              </div>

            </div>


            <div class="hero-visual">

              <div class="code-card">

                <div class="code-card-header">

                  <div class="code-dots">

                    <span></span>
                    <span></span>
                    <span></span>

                  </div>

                  <span>mi_programa.py</span>

                </div>


                <div class="code-card-body">

                  <p>

                    <span class="code-purple">
                      nombre
                    </span>

                    =

                    <span class="code-green">
                      "Estudiante"
                    </span>

                  </p>


                  <p>

                    <span class="code-blue">
                      print
                    </span>

                    (<span class="code-green">"Hola, "</span>
                    + nombre)

                  </p>


                  <br>


                  <div class="code-result">

                    <span>RESULTADO</span>

                    <strong>
                      Hola, Estudiante
                    </strong>

                  </div>

                </div>

              </div>

            </div>

          </section>


          <!-- CARACTERÍSTICAS -->

          <section
            class="home-features"
            id="features-section"
          >

            <div class="section-heading">

              <span class="section-label">
                APRENDE HACIENDO
              </span>

              <h2>
                Tu camino hacia la programación
              </h2>

              <p>
                Aprende paso a paso, practica y desarrolla
                tu pensamiento computacional.
              </p>

            </div>


            <div class="features-grid">


              <article class="card feature-card">

                <div class="feature-icon feature-blue">
                  🧩
                </div>

                <h3>
                  Programa con bloques
                </h3>

                <p>
                  Construye algoritmos conectando
                  instrucciones visuales.
                </p>

              </article>


              <article class="card feature-card">

                <div class="feature-icon feature-purple">
                  🐍
                </div>

                <h3>
                  Descubre Python
                </h3>

                <p>
                  Observa cómo tus bloques se convierten
                  en código real.
                </p>

              </article>


              <article class="card feature-card">

                <div class="feature-icon feature-green">
                  🚀
                </div>

                <h3>
                  Supera desafíos
                </h3>

                <p>
                  Resuelve retos y avanza
                  a tu propio ritmo.
                </p>

              </article>


            </div>

          </section>




        </main>


        <footer class="main-footer">

          <p>
            Academia Python · Plataforma educativa
          </p>

          <p>
            Versión ${window.ACADEMIA.CONFIG.version}
          </p>

        </footer>

      </div>

    `;


    /* ==============================================
       EVENTOS
       ============================================== */

    const startButton =
      document.getElementById("start-button");




    startButton.addEventListener("click", function () {

      window.ACADEMIA.APP.goTopics();

    });

    const migrateButton = document.getElementById("migrate-local-progress");
    if (migrateButton) {
      migrateButton.addEventListener("click", function () {
        const preview = window.ACADEMIA.PROGRESS.getLocalMigrationPreview();
        const confirmed = window.confirm(
          "¿Deseas incorporar " + preview.attempts + " intentos de " +
          preview.challenges + " retos a @" + migrationUsername +
          "? Verifica que esta sea tu cuenta. La combinación no se puede deshacer automáticamente; el progreso original del dispositivo se conservará."
        );
        if (!confirmed) return;

        migrateButton.disabled = true;
        try {
          const result = window.ACADEMIA.PROGRESS.migrateLocalProgressToCurrentAccount();
          if (result.migrated) {
            window.alert(
              "Se incorporaron " + result.attempts +
              " intentos y se consolidó el progreso de " + result.challenges +
              " retos. El progreso original permanece en este dispositivo. La sincronización remota continuará en segundo plano."
            );
            window.ACADEMIA.HOME.render();
            if (window.ACADEMIA.SYNC) window.ACADEMIA.SYNC.schedule();
          } else {
            window.alert("No se encontró progreso local pendiente para incorporar.");
            window.ACADEMIA.HOME.render();
          }
        } catch (error) {
          window.alert(error.message || "No se pudo incorporar el progreso local.");
          migrateButton.disabled = false;
        }
      });
    }

  }

};