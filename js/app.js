/* ==========================================================
   ACADEMIA PYTHON
   CONTROLADOR PRINCIPAL
   NAVEGACIÓN DE LA APLICACIÓN
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.APP = {

  /* ========================================================
     ESTADO ACTUAL
     ======================================================== */

  state: {

    currentScreen: "home",

    topicId: null,

    levelId: null,

    challengeId: null

  },


  /* ========================================================
     INICIALIZACIÓN
     ======================================================== */

  initialize: function () {

    console.log("====================================");

    console.log("ACADEMIA PYTHON");

    console.log("Inicializando aplicación...");

    console.log(
      "Versión:",
      window.ACADEMIA.CONFIG.version
    );


    /* NAVEGACIÓN DEL LOGOTIPO */

    document.addEventListener("click", function (event) {

      const brandButton = event.target.closest("#brand-home");

      if (brandButton) {

        window.ACADEMIA.APP.goHome();

      }

    });


    /* PANTALLA INICIAL */

    this.goHome();


    console.log("Aplicación iniciada correctamente.");

    console.log("====================================");

  },


  /* ========================================================
     INICIO
     ======================================================== */

  goHome: function () {

    this.state = {

      currentScreen: "home",

      topicId: null,

      levelId: null,

      challengeId: null

    };

    window.ACADEMIA.HOME.render();

    this.scrollToTop();

  },


  /* ========================================================
     CATÁLOGO DE TEMAS
     ======================================================== */

  goTopics: function () {

    this.state = {

      currentScreen: "topics",

      topicId: null,

      levelId: null,

      challengeId: null

    };

    window.ACADEMIA.ACADEMY.renderTopics();

    this.scrollToTop();

  },


  /* ========================================================
     ABRIR UN TEMA
     ======================================================== */

  openTopic: function (topicId) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    if (!topic) {

      console.error("El tema solicitado no existe.");

      this.goTopics();

      return;

    }


    this.state = {

      currentScreen: "levels",

      topicId: topicId,

      levelId: null,

      challengeId: null

    };


    window.ACADEMIA.ACADEMY.renderLevels(topicId);

    this.scrollToTop();

  },


  /* ========================================================
     ABRIR UN NIVEL
     ======================================================== */

  openLevel: function (topicId, levelId) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    const level = window.ACADEMIA.ACADEMY.levels.find(
      item => item.id === levelId
    );


    if (!topic || !level) {

      console.error("El tema o nivel solicitado no existe.");

      this.goTopics();

      return;

    }


    this.state = {

      currentScreen: "challenges",

      topicId: topicId,

      levelId: levelId,

      challengeId: null

    };


    window.ACADEMIA.ACADEMY.renderChallenges(
      topicId,
      levelId
    );

    this.scrollToTop();

  },


  /* ========================================================
     ABRIR UN RETO
     ======================================================== */

  openChallenge: function (
    topicId,
    levelId,
    challengeId
  ) {

    const topic = window.ACADEMIA.TOPICS.find(
      item => item.id === topicId
    );

    const level = window.ACADEMIA.ACADEMY.levels.find(
      item => item.id === levelId
    );

    const firstChallenge = ((levelId - 1) * 2) + 1;

    const validChallenge =
      challengeId === firstChallenge ||
      challengeId === firstChallenge + 1;


    if (!topic || !level || !validChallenge) {

      console.error("El reto solicitado no existe.");

      this.goTopics();

      return;

    }


    this.state = {

      currentScreen: "challenge",

      topicId: topicId,

      levelId: levelId,

      challengeId: challengeId

    };


    window.ACADEMIA.ACADEMY.renderChallenge(
      topicId,
      levelId,
      challengeId
    );

    this.scrollToTop();

  },


  /* ========================================================
     DESPLAZAMIENTO AL INICIO
     ======================================================== */

  scrollToTop: function () {

    window.scrollTo({

      top: 0,

      behavior: "smooth"

    });

  }

};
