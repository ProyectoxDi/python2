
/* ==========================================================
   ACADEMIA PYTHON
   MÓDULO ACADÉMICO
   CATÁLOGO - NIVELES - RETOS - PRESENTACIÓN
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.ACADEMY = {

  /* ========================================================
     CONFIGURACIÓN DE NIVELES
     ======================================================== */

  levels: [
    {
      id: 1,
      name: "Explorador",
      description: "Reconoce y comprende las instrucciones.",
      detail: "Primeros pasos con orientación.",
      icon: "🌱",
      challenges: "01 - 02"
    },
    {
      id: 2,
      name: "Constructor",
      description: "Construye programas con ayuda.",
      detail: "Practica y conecta instrucciones.",
      icon: "🧱",
      challenges: "03 - 04"
    },
    {
      id: 3,
      name: "Programador",
      description: "Aplica lo que has aprendido.",
      detail: "Resuelve actividades de manera independiente.",
      icon: "💻",
      challenges: "05 - 06"
    },
    {
      id: 4,
      name: "Resolutor",
      description: "Resuelve problemas utilizando algoritmos.",
      detail: "Analiza y encuentra soluciones.",
      icon: "🧠",
      challenges: "07 - 08"
    },
    {
      id: 5,
      name: "Experto",
      description: "Integra tus conocimientos.",
      detail: "Demuestra lo que puedes crear.",
      icon: "🏆",
      challenges: "09 - 10"
    }
  ],


  /* ========================================================
     UTILIDADES DE PRESENTACIÓN
     ======================================================== */

  escapeHTML: function (value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return entities[character];

    });

  },


  renderTextList: function (items, tagName) {

    if (!Array.isArray(items) || items.length === 0) {
      return "";
    }

    const tag = tagName === "ol" ? "ol" : "ul";

    return `
      <${tag}>
        ${items.map(item => `
          <li>${this.escapeHTML(item)}</li>
        `).join("")}
      </${tag}>
    `;

  },


  getChallengeManager: function () {

    const manager = window.ACADEMIA.CHALLENGE_MANAGER;

    if (
      !manager ||
      typeof manager.getChallenge !== "function" ||
      typeof manager.getChallengesByLevel !== "function"
    ) {
      console.error(
        "Academia Python: CHALLENGE_MANAGER no está disponible."
      );

      return null;
    }

    return manager;

  },


  /* ========================================================
     CATÁLOGO DE TEMAS
     ======================================================== */

  renderTopics: function () {

    const app = document.getElementById("app");
    const topics = window.ACADEMIA.TOPICS;

    if (!app) {
      console.error(
        "Academia Python: no se encontró el contenedor #app."
      );
      return;
    }

    if (!Array.isArray(topics)) {
      console.error(
        "Academia Python: el catálogo de temas no está disponible."
      );
      return;
    }

    const categories = [
      "Todos",
      "Fundamentos",
      "Decisiones",
      "Repeticiones",
      "Datos",
      "Funciones",
      "Integración"
    ];

    let selectedCategory = "Todos";

    function renderCards() {

      const filteredTopics = selectedCategory === "Todos"
        ? topics
        : topics.filter(topic =>
            topic.category === selectedCategory
          );

      const cards = filteredTopics.map(topic => {
        const manager = window.ACADEMIA.CHALLENGE_MANAGER;
        const challenges = manager ? manager.getChallengesByTopic(topic.id) : [];
        const progress = window.ACADEMIA.PROGRESS;
        const summary = progress
          ? progress.getTopicSummary(topic.id, challenges)
          : { total: challenges.length, solved: 0, percentage: 0 };
        return `
          <article class="topic-card topic-card-compact" data-topic="${this.escapeHTML(topic.id)}"
            role="button" tabindex="0" aria-label="Abrir tema ${this.escapeHTML(topic.name)}">
            <div class="topic-card-top">
              <span class="topic-icon">${this.escapeHTML(topic.icon)}</span>
              <span class="topic-number">TEMA ${this.escapeHTML(String(topic.id).padStart(2, "0"))}</span>
            </div>
            <div class="topic-card-content">
              <h3>${this.escapeHTML(topic.name)}</h3>
              <div class="topic-progress-label">
                <span>${summary.solved} de ${summary.total} retos</span>
                <strong>${summary.percentage}%</strong>
              </div>
              <div class="topic-progress-track" role="progressbar"
                aria-valuenow="${summary.percentage}" aria-valuemin="0" aria-valuemax="100"
                aria-label="Progreso de ${this.escapeHTML(topic.name)}">
                <span style="width: ${summary.percentage}%"></span>
              </div>
            </div>
          </article>
        `;
      }).join("");

      const grid = document.getElementById("topics-grid");
      const counter = document.getElementById("topics-counter");

      if (grid) {
        grid.innerHTML = cards;
      }

      if (counter) {
        counter.textContent =
          `${filteredTopics.length} temas disponibles`;
      }

      document.querySelectorAll("[data-topic]").forEach(button => {

        const openTopic = function () {
          const topicId = Number(button.dataset.topic);
          window.ACADEMIA.APP.openTopic(topicId);
        };
        button.addEventListener("click", openTopic);
        button.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openTopic();
          }
        });

      });

    }

    app.innerHTML = `

      <div class="app-container">

        ${this.renderHeader()}

        <main class="main-content">

          <div class="page-heading">

            <button
              class="back-link"
              id="back-home"
            >
              ← Volver al inicio
            </button>

            <span class="section-label">
              RUTA DE APRENDIZAJE
            </span>

            <h1>
              Explora los temas
            </h1>

            <p>
              Selecciona un tema y continúa con tu siguiente reto pendiente.
            </p>

          </div>

          <section class="catalog-section">

            <div class="catalog-toolbar">

              <div>
                <h2>Catálogo de aprendizaje</h2>
                <p id="topics-counter">
                  30 temas disponibles
                </p>
              </div>

            </div>

            <div class="category-filters">

              ${categories.map(category => `

                <button
                  class="filter-button ${category === "Todos" ? "active" : ""}"
                  data-category="${this.escapeHTML(category)}"
                >
                  ${this.escapeHTML(category)}
                </button>

              `).join("")}

            </div>

            <div
              class="topics-grid"
              id="topics-grid"
            ></div>

          </section>

        </main>

        ${this.renderFooter()}

      </div>

    `;


    document.getElementById("back-home")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goHome();

      });


    document.querySelectorAll("[data-category]")
      .forEach(button => {

        button.addEventListener("click", function () {

          selectedCategory = this.dataset.category;

          document.querySelectorAll("[data-category]")
            .forEach(item => item.classList.remove("active"));

          this.classList.add("active");

          renderCards.call(window.ACADEMIA.ACADEMY);

        });

      });


    renderCards.call(this);

  },


  /* ========================================================
     PANTALLA DE NIVELES
     ======================================================== */

  renderLevels: function (topicId) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    if (!topic) {

      window.ACADEMIA.APP.goTopics();

      return;

    }

    const app = document.getElementById("app");

    if (!app) {
      console.error(
        "Academia Python: no se encontró el contenedor #app."
      );
      return;
    }

    const levels = this.levels;

    app.innerHTML = `

      <div class="app-container">

        ${this.renderHeader()}

        <main class="main-content">

          <div class="page-heading">

            <button
              class="back-link"
              id="back-topics"
            >
              ← Volver a los temas
            </button>

            <span class="section-label">
              TEMA ${this.escapeHTML(
                String(topic.id).padStart(2, "0")
              )}
            </span>

            <div class="selected-topic-heading">

              <span class="selected-topic-icon">
                ${this.escapeHTML(topic.icon)}
              </span>

              <div>

                <h1>
                  ${this.escapeHTML(topic.name)}
                </h1>

                <p>
                  ${this.escapeHTML(topic.subtitle)}
                </p>

              </div>

            </div>

            <p>
              Selecciona un nivel para comenzar a resolver
              los desafíos de este tema.
            </p>

          </div>

          <section class="level-introduction">

            <div>

              <strong>
                5 niveles de aprendizaje
              </strong>

              <p>
                Cada nivel contiene dos retos.
                Avanza progresivamente y demuestra tus habilidades.
              </p>

            </div>

            <div class="level-total">
              10 retos
            </div>

          </section>

          <section class="levels-grid">

            ${levels.map(level => `

              <article class="level-card level-${this.escapeHTML(level.id)}">

                <div class="level-card-header">

                  <span class="level-icon">
                    ${this.escapeHTML(level.icon)}
                  </span>

                  <span class="level-number">
                    NIVEL ${this.escapeHTML(level.id)}
                  </span>

                </div>

                <h2>
                  ${this.escapeHTML(level.name)}
                </h2>

                <p class="level-description">
                  ${this.escapeHTML(level.description)}
                </p>

                <p class="level-detail">
                  ${this.escapeHTML(level.detail)}
                </p>

                <div class="level-card-footer">

                  <span>
                    Retos ${this.escapeHTML(level.challenges)}
                  </span>

                  <button
                    class="level-open-button"
                    data-level="${this.escapeHTML(level.id)}"
                  >
                    Entrar →
                  </button>

                </div>

              </article>

            `).join("")}

          </section>

        </main>

        ${this.renderFooter()}

      </div>

    `;


    document.getElementById("back-topics")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goTopics();

      });


    document.querySelectorAll("[data-level]")
      .forEach(button => {

        button.addEventListener("click", function () {

          const levelId = Number(this.dataset.level);

          window.ACADEMIA.APP.goTopics();

        });

      });

  },


  /* ========================================================
     PANTALLA DE RETOS
     CONSULTA LOS RETOS REALES DEL BANCO
     ======================================================== */

  renderChallenges: function (topicId, levelId) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    const level = this.levels.find(
      item => item.id === levelId
    );

    if (!topic || !level) {

      window.ACADEMIA.APP.goTopics();

      return;

    }

    const manager = this.getChallengeManager();

    if (!manager) {

      this.renderChallengeError(
        "No se pudo cargar el administrador de retos.",
        topicId
      );

      return;

    }

    const challenges = manager.getChallengesByLevel(
      topicId,
      levelId
    );

    if (!Array.isArray(challenges) || challenges.length === 0) {

      this.renderChallengeError(
        "No se encontraron retos para este nivel.",
        topicId
      );

      return;

    }

    const app = document.getElementById("app");

    if (!app) {
      console.error(
        "Academia Python: no se encontró el contenedor #app."
      );
      return;
    }

    const orderedChallenges = [...challenges].sort(
      (a, b) => Number(a.number) - Number(b.number)
    );


    app.innerHTML = `

      <div class="app-container">

        ${this.renderHeader()}

        <main class="main-content">

          <div class="page-heading">

            <button
              class="back-link"
              id="back-levels"
            >
              ← Volver a los niveles
            </button>

            <span class="section-label">
              TEMA ${this.escapeHTML(
                String(topic.id).padStart(2, "0")
              )}
            </span>

            <h1>
              ${this.escapeHTML(topic.name)}
            </h1>

            <p>
              Nivel ${this.escapeHTML(level.id)}:
              ${this.escapeHTML(level.name)}
            </p>

          </div>

          <section class="challenge-introduction">

            <div>

              <span class="challenge-level-icon">
                ${this.escapeHTML(level.icon)}
              </span>

              <div>

                <h2>
                  Desafíos del nivel
                </h2>

                <p>
                  ${this.escapeHTML(level.description)}
                </p>

              </div>

            </div>

            <span class="challenge-count">
              ${this.escapeHTML(orderedChallenges.length)} retos
            </span>

          </section>

          <section class="challenges-list">

            ${orderedChallenges.map(challenge => `

              <article class="challenge-card">

                <div class="challenge-card-number">
                  ${this.escapeHTML(
                    String(challenge.number).padStart(2, "0")
                  )}
                </div>

                <div class="challenge-card-content">

                  <span class="challenge-status">
                    DESAFÍO ${this.escapeHTML(challenge.number)}
                  </span>

                  <h3>
                    ${this.escapeHTML(challenge.title)}
                  </h3>

                  <p>
                    ${this.escapeHTML(challenge.objective)}
                  </p>

                </div>

                <button
                  class="challenge-open-button"
                  data-challenge="${this.escapeHTML(challenge.id)}"
                >
                  Ver reto →
                </button>

              </article>

            `).join("")}

          </section>

          <div class="challenge-note">

            <span>💡</span>

            <p>
              Lee cuidadosamente cada desafío.
              Puedes avanzar a tu propio ritmo.
            </p>

          </div>

        </main>

        ${this.renderFooter()}

      </div>

    `;


    document.getElementById("back-levels")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.openTopic(topicId);

      });


    document.querySelectorAll("[data-challenge]")
      .forEach(button => {

        button.addEventListener("click", function () {

          const challengeId = Number(this.dataset.challenge);

          window.ACADEMIA.APP.openChallenge(
            topicId,
            levelId,
            challengeId
          );

        });

      });

  },


  /* ========================================================
     PRESENTACIÓN DEL RETO
     CONSULTA EL CONTENIDO REAL DEL BANCO
     ======================================================== */

  renderChallenge: function (topicId, levelId, challengeId) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    const level = this.levels.find(
      item => item.id === levelId
    );

    if (!topic || !level) {

      window.ACADEMIA.APP.goTopics();

      return;

    }

    const manager = this.getChallengeManager();

    if (!manager) {

      this.renderChallengeError(
        "No se pudo cargar el administrador de retos.",
        topicId
      );

      return;

    }

    const challenge = manager.getChallenge(
      topicId,
      challengeId
    );

    if (
      !challenge ||
      Number(challenge.topicId) !== Number(topicId) ||
      Number(challenge.levelId) !== Number(levelId)
    ) {

      this.renderChallengeError(
        "El reto solicitado no existe o no corresponde a este nivel.",
        topicId
      );

      return;

    }

    const app = document.getElementById("app");

    if (!app) {
      console.error(
        "Academia Python: no se encontró el contenedor #app."
      );
      return;
    }

    const topicChallenges = manager.getChallengesByTopic(topicId)
      .sort((left, right) => Number(left.number) - Number(right.number));
    const progressStepsHTML = topicChallenges.map((item, index) => {
      const state = window.ACADEMIA.PROGRESS
        ? window.ACADEMIA.PROGRESS.getVisualState(topicId, item.id)
        : { color: "gray", attempts: 0 };
      const isCurrent = Number(item.id) === Number(challengeId);
      const statusLabel = state.color === "green" ? "Resuelto"
        : state.color === "yellow" ? "Resuelto con varios intentos"
        : state.color === "red" ? "Pendiente" : "Sin intentar";
      return `<button type="button" class="challenge-progress-step ${state.color} ${isCurrent ? "current" : ""}"
        data-progress-challenge="${this.escapeHTML(item.id)}"
        data-progress-level="${this.escapeHTML(item.levelId)}"
        title="Reto ${index + 1}: ${statusLabel} · ${state.attempts} intentos"
        aria-label="Abrir reto ${index + 1}: ${statusLabel}" aria-pressed="${isCurrent}">
        ${state.color === "green" ? "✓" : String(index + 1)}
      </button>`;
    }).join("");

    const safeTitle = this.escapeHTML(challenge.title);
    const safeObjective = this.escapeHTML(challenge.objective);
    const safeStatement = this.escapeHTML(challenge.statement);

    const instructionsHTML = this.renderTextList(
      challenge.instructions,
      "ol"
    );

    const hintsHTML = Array.isArray(challenge.hints)
      ? challenge.hints.map((hint, index) => `
          <details class="challenge-hint">
            <summary>Pista ${index + 1}</summary>
            <p>${this.escapeHTML(hint)}</p>
          </details>
        `).join("")
      : "";

    const hasInstructions =
      Array.isArray(challenge.instructions) &&
      challenge.instructions.length > 0;

    const hasHints =
      Array.isArray(challenge.hints) &&
      challenge.hints.length > 0;


    app.innerHTML = `

      <div class="app-container">

        ${this.renderHeader()}

        <main class="main-content">

          <section class="challenge-progress-panel" aria-label="Progreso de los retos del tema">
            <div class="challenge-progress-heading">
              <strong>Tu avance</strong>
              <span>Reto ${this.escapeHTML(challenge.number)} de ${topicChallenges.length}</span>
            </div>
            <div class="challenge-progress-steps">${progressStepsHTML}</div>
          </section>

          <div class="challenge-breadcrumb">

            <button id="breadcrumb-topics">
              Temas
            </button>

            <span>›</span>

            <button id="breadcrumb-levels">
              ${this.escapeHTML(topic.name)}
            </button>

            <span>›</span>

            <span>
              Reto ${this.escapeHTML(challenge.number)}
            </span>

          </div>


          <section class="challenge-presentation">

            <div class="challenge-presentation-header">

              <div>

                <span class="section-label">
                  TEMA ${this.escapeHTML(
                    String(topic.id).padStart(2, "0")
                  )}
                  · NIVEL ${this.escapeHTML(level.id)}
                </span>

                <h1>
                  ${safeTitle}
                </h1>

                <p>
                  ${this.escapeHTML(topic.name)}
                </p>

              </div>

              <div class="challenge-presentation-icon">
                ${this.escapeHTML(topic.icon)}
              </div>

            </div>


            <div class="challenge-objective">

              <span class="presentation-icon">
                🎯
              </span>

              <div>

                <h2>
                  Objetivo del reto
                </h2>

                <p>
                  ${safeObjective}
                </p>

              </div>

            </div>


            <div class="challenge-statement">

              <h2>
                Enunciado
              </h2>

              <p>
                ${safeStatement}
              </p>

            </div>


            <div class="challenge-instructions">

              <h2>
                Instrucciones
              </h2>

              ${hasInstructions
                ? instructionsHTML
                : "<p>Este reto todavía no tiene instrucciones registradas.</p>"
              }

            </div>


            <div class="challenge-hints">

              <div class="hints-heading">

                <span>💡</span>

                <h2>
                  Pistas
                </h2>

              </div>

              ${hasHints
                ? hintsHTML
                : "<p>Este reto todavía no tiene pistas registradas.</p>"
              }

            </div>


            <div class="challenge-development-notice">

              <span>💻</span>

              <div>

                <strong>
                  Entorno de programación disponible
                </strong>

                <p>
                  Cuando estés listo, abre el editor para
                  construir tu solución utilizando bloques
                  de programación y Python.
                </p>

              </div>

            </div>


            <div class="challenge-actions">

              <button
                class="btn btn-secondary"
                id="return-challenges"
              >
                Volver a los temas
              </button>

              <button
                class="btn btn-primary"
                id="start-programming"
                disabled
                title="Preparando el editor de programación."
              >
                Ir al editor
              </button>

            </div>

          </section>

        </main>

        ${this.renderFooter()}

      </div>

    `;


    document.getElementById("breadcrumb-topics")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goTopics();

      });


    document.getElementById("breadcrumb-levels")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goTopics();

      });


    document.getElementById("return-challenges")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goTopics();

      });

    document.querySelectorAll(".challenge-hint")
      .forEach(detail => {
        detail.addEventListener("toggle", function () {
          if (!this.open) return;
          document.querySelectorAll(".challenge-hint").forEach(other => {
            if (other !== this) other.open = false;
          });
        });
      });

    document.querySelectorAll("[data-progress-challenge]")
      .forEach(button => {
        button.addEventListener("click", function () {
          window.ACADEMIA.APP.openChallenge(
            topicId,
            Number(this.dataset.progressLevel),
            Number(this.dataset.progressChallenge)
          );
        });
      });

  },


  /* ========================================================
     MENSAJES DE ERROR DEL MÓDULO ACADÉMICO
     ======================================================== */

  renderChallengeError: function (message, topicId) {

    const app = document.getElementById("app");

    if (!app) {
      console.error(
        "Academia Python: no se encontró el contenedor #app."
      );
      return;
    }

    app.innerHTML = `

      <div class="app-container">

        ${this.renderHeader()}

        <main class="main-content">

          <section class="challenge-presentation">

            <div class="challenge-objective">

              <span class="presentation-icon">
                ⚠️
              </span>

              <div>

                <h2>
                  No se pudo cargar el reto
                </h2>

                <p>
                  ${this.escapeHTML(message)}
                </p>

              </div>

            </div>

            <div class="challenge-actions">

              <button
                class="btn btn-secondary"
                id="return-topics"
              >
                Volver a los temas
              </button>

            </div>

          </section>

        </main>

        ${this.renderFooter()}

      </div>

    `;

    document.getElementById("return-topics")
      .addEventListener("click", function () {

        window.ACADEMIA.APP.goTopics();

      });

  },


  /* ========================================================
     CABECERA REUTILIZABLE
     ======================================================== */

  renderHeader: function () {

    return `

      <header class="main-header">

        <div class="header-content">

          <button
            class="brand brand-button"
            id="brand-home"
            aria-label="Volver al inicio"
          >

            <div class="brand-icon">
              Py
            </div>

            <div class="brand-name">
              Academia Python
            </div>

          </button>

          <span class="tag">
            Aprende programación
          </span>

        </div>

      </header>

    `;

  },


  /* ========================================================
     PIE DE PÁGINA REUTILIZABLE
     ======================================================== */

  renderFooter: function () {

    const version = window.ACADEMIA.CONFIG?.version ?? "";

    return `

      <footer class="main-footer">

        <p>
          Academia Python · Plataforma educativa
        </p>

        <p>
          Versión ${this.escapeHTML(version)}
        </p>

      </footer>

    `;

  }

};
