
/* ==========================================================================
   ACADEMIA PYTHON
   ADMINISTRADOR GENERAL DEL BANCO DE RETOS
   Archivo: js/challenges.js

   Responsabilidades:
   - Administrar los 300 retos.
   - Consultar retos por tema y nivel.
   - Consultar retos individuales.
   - Validar la estructura del banco.
   - Detectar duplicados y datos faltantes.
   ========================================================================== */

window.ACADEMIA = window.ACADEMIA || {};


/* ==========================================================================
   CONFIGURACIÓN
   ========================================================================== */

window.ACADEMIA.CHALLENGE_MANAGER = (function () {

  "use strict";

  const TOTAL_TOPICS = 30;
  const CHALLENGES_PER_TOPIC = 10;
  const TOTAL_LEVELS = 5;
  const CHALLENGES_PER_LEVEL = 2;
  const EXPECTED_TOTAL = TOTAL_TOPICS * CHALLENGES_PER_TOPIC;


  /* ==========================================================================
     BANCO DE DATOS
     ========================================================================== */

  function getDatabase() {

    const database = window.ACADEMIA.CHALLENGES;

    return Array.isArray(database) ? database : [];

  }


  /* ==========================================================================
     COMPROBACIÓN DE REGISTROS
     ========================================================================== */

  function isValidObject(value) {

    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    );

  }


  /* ==========================================================================
     CONVERSIÓN Y VALIDACIÓN DE IDENTIFICADORES
     ========================================================================== */

  function normalizeId(value) {

    if (
      typeof value !== "number" &&
      typeof value !== "string"
    ) {
      return null;
    }

    if (
      typeof value === "string" &&
      value.trim() === ""
    ) {
      return null;
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number)) {
      return null;
    }

    return number;

  }


  /* ==========================================================================
     OBTENER TODOS LOS RETOS
     ========================================================================== */

  function getAll() {

    return getDatabase()

      .filter(function (challenge) {
        return isValidObject(challenge);
      })

      .slice()

      .sort(function (a, b) {

        const topicA = normalizeId(a.topicId);
        const topicB = normalizeId(b.topicId);

        if (topicA !== topicB) {
          return (topicA ?? 0) - (topicB ?? 0);
        }

        const numberA = normalizeId(a.number);
        const numberB = normalizeId(b.number);

        return (numberA ?? 0) - (numberB ?? 0);

      });

  }


  /* ==========================================================================
     BUSCAR UN RETO INDIVIDUAL
     ========================================================================== */

  function getChallenge(topicId, challengeId) {

    const topic = normalizeId(topicId);
    const challenge = normalizeId(challengeId);

    if (topic === null || challenge === null) {
      return null;
    }

    return getDatabase().find(function (item) {

      return (
        isValidObject(item) &&
        item.topicId === topic &&
        item.id === challenge
      );

    }) || null;

  }


  /* ==========================================================================
     OBTENER LOS RETOS DE UN TEMA
     ========================================================================== */

  function getChallengesByTopic(topicId) {

    const topic = normalizeId(topicId);

    if (topic === null) {
      return [];
    }

    return getDatabase()

      .filter(function (item) {

        return (
          isValidObject(item) &&
          item.topicId === topic
        );

      })

      .sort(function (a, b) {
        return a.number - b.number;
      });

  }


  /* ==========================================================================
     OBTENER LOS RETOS DE UN NIVEL
     ========================================================================== */

  function getChallengesByLevel(topicId, levelId) {

    const topic = normalizeId(topicId);
    const level = normalizeId(levelId);

    if (topic === null || level === null) {
      return [];
    }

    if (level < 1 || level > TOTAL_LEVELS) {
      return [];
    }

    return getDatabase()

      .filter(function (item) {

        return (
          isValidObject(item) &&
          item.topicId === topic &&
          item.levelId === level
        );

      })

      .sort(function (a, b) {
        return a.number - b.number;
      });

  }


  /* ==========================================================================
     OBTENER INFORMACIÓN GENERAL DE UN TEMA
     ========================================================================== */

  function getTopicInfo(topicId) {

    const topic = normalizeId(topicId);

    if (
      topic === null ||
      topic < 1 ||
      topic > TOTAL_TOPICS
    ) {
      return null;
    }

    const challenges = getChallengesByTopic(topic);

    const levels = [];

    for (let level = 1; level <= TOTAL_LEVELS; level++) {

      const levelChallenges = getChallengesByLevel(topic, level);

      levels.push({

        id: level,

        challengeCount: levelChallenges.length,

        challenges: levelChallenges

      });

    }

    return {

      topicId: topic,

      challengeCount: challenges.length,

      levelCount: levels.length,

      levels: levels,

      challenges: challenges

    };

  }


  /* ==========================================================================
     ESTADÍSTICAS DEL BANCO
     ========================================================================== */

  function getStats() {

    const database = getDatabase();

    const topics = new Set();

    database.forEach(function (challenge) {

      if (
        isValidObject(challenge) &&
        Number.isInteger(challenge.topicId)
      ) {
        topics.add(challenge.topicId);
      }

    });

    return {

      totalChallenges: database.length,

      expectedChallenges: EXPECTED_TOTAL,

      totalTopics: topics.size,

      expectedTopics: TOTAL_TOPICS,

      totalLevels: TOTAL_LEVELS,

      challengesPerTopic: CHALLENGES_PER_TOPIC,

      challengesPerLevel: CHALLENGES_PER_LEVEL,

      completed: database.length === EXPECTED_TOTAL

    };

  }


  /* ==========================================================================
     VALIDACIÓN DEL BANCO DE RETOS
     ========================================================================== */

  function validate() {

    const database = getDatabase();

    const errors = [];

    const warnings = [];

    const challengeIds = new Set();

    const topicCounts = Object.create(null);

    const levelCounts = Object.create(null);

    const requiredFields = [

      "id",
      "topicId",
      "levelId",
      "number",
      "title",
      "objective",
      "statement",
      "instructions",
      "hints",
      "allowedCategories",
      "expectedBehavior"

    ];


    /* ----------------------------------------------------------------------
       VALIDAR CANTIDAD TOTAL
       ---------------------------------------------------------------------- */

    if (database.length !== EXPECTED_TOTAL) {

      errors.push(
        "Se esperaban " + EXPECTED_TOTAL +
        " retos, pero se encontraron " + database.length + "."
      );

    }


    /* ----------------------------------------------------------------------
       VALIDAR CADA RETO
       ---------------------------------------------------------------------- */

    database.forEach(function (challenge, index) {

      const position = index + 1;

      if (!isValidObject(challenge)) {

        errors.push(
          "El registro " + position +
          " no contiene un objeto válido."
        );

        return;

      }


      /* Verificar campos obligatorios */

      requiredFields.forEach(function (field) {

        if (
          challenge[field] === undefined ||
          challenge[field] === null
        ) {

          errors.push(
            "Reto en posición " + position +
            ": falta el campo " + field + "."
          );

        }

      });


      /* Obtener identificadores */

      const topicId = challenge.topicId;
      const challengeId = challenge.id;
      const levelId = challenge.levelId;
      const number = challenge.number;


      /* Verificar tema */

      if (
        !Number.isInteger(topicId) ||
        topicId < 1 ||
        topicId > TOTAL_TOPICS
      ) {

        errors.push(
          "Reto en posición " + position +
          ": topicId inválido."
        );

        return;

      }


      /* Verificar identificador del reto */

      if (
        !Number.isInteger(challengeId) ||
        challengeId < 1 ||
        challengeId > CHALLENGES_PER_TOPIC
      ) {

        errors.push(
          "Tema " + topicId +
          ": identificador de reto inválido."
        );

      }


      /* Verificar número del reto */

      if (
        !Number.isInteger(number) ||
        number < 1 ||
        number > CHALLENGES_PER_TOPIC
      ) {

        errors.push(
          "Tema " + topicId +
          ": número de reto inválido."
        );

      }


      /* Verificar correspondencia entre ID y número */

      if (
        Number.isInteger(challengeId) &&
        Number.isInteger(number) &&
        challengeId !== number
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": el identificador no coincide con el número del reto."
        );

      }


      /* Verificar nivel */

      if (
        !Number.isInteger(levelId) ||
        levelId < 1 ||
        levelId > TOTAL_LEVELS
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": levelId inválido."
        );

      }


      /* Verificar correspondencia entre reto y nivel */

      if (
        Number.isInteger(number) &&
        number >= 1 &&
        number <= CHALLENGES_PER_TOPIC &&
        Number.isInteger(levelId) &&
        levelId >= 1 &&
        levelId <= TOTAL_LEVELS
      ) {

        const expectedLevel = Math.ceil(
          number / CHALLENGES_PER_LEVEL
        );

        if (levelId !== expectedLevel) {

          errors.push(
            "Tema " + topicId +
            ", reto " + challengeId +
            ": el nivel no corresponde al número del reto."
          );

        }

      }


      /* Detectar duplicados */

      if (
        Number.isInteger(challengeId) &&
        challengeId >= 1 &&
        challengeId <= CHALLENGES_PER_TOPIC
      ) {

        const uniqueKey = topicId + "-" + challengeId;

        if (challengeIds.has(uniqueKey)) {

          errors.push(
            "Identificador duplicado: tema " +
            topicId + ", reto " + challengeId + "."
          );

        } else {

          challengeIds.add(uniqueKey);

        }

      }


      /* Contabilizar retos por tema */

      topicCounts[topicId] = (topicCounts[topicId] || 0) + 1;


      /* Contabilizar retos por nivel */

      if (
        Number.isInteger(levelId) &&
        levelId >= 1 &&
        levelId <= TOTAL_LEVELS
      ) {

        const levelKey = topicId + "-" + levelId;

        levelCounts[levelKey] = (levelCounts[levelKey] || 0) + 1;

      }


      /* Validar textos */

      [
        "title",
        "objective",
        "statement",
        "expectedBehavior"

      ].forEach(function (field) {

        if (
          typeof challenge[field] !== "string" ||
          challenge[field].trim() === ""
        ) {

          errors.push(
            "Tema " + topicId +
            ", reto " + challengeId +
            ": el campo " + field + " está vacío o no es válido."
          );

        }

      });


      /* Validar instrucciones */

      if (
        !Array.isArray(challenge.instructions) ||
        challenge.instructions.length === 0
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": instructions debe ser un array con contenido."
        );

      }


      /* Validar pistas */

      if (
        !Array.isArray(challenge.hints) ||
        challenge.hints.length === 0
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": hints debe ser un array con contenido."
        );

      }


      /* Validar categorías permitidas */

      if (
        !Array.isArray(challenge.allowedCategories) ||
        challenge.allowedCategories.length === 0
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": allowedCategories debe contener categorías."
        );

      }


      /* Validar bloques iniciales */

      if (
        challenge.initialBlocks !== null &&
        challenge.initialBlocks !== undefined &&
        typeof challenge.initialBlocks !== "object"
      ) {

        errors.push(
          "Tema " + topicId +
          ", reto " + challengeId +
          ": initialBlocks tiene un formato no válido."
        );

      }

    });


    /* ----------------------------------------------------------------------
       VERIFICAR LOS 30 TEMAS
       ---------------------------------------------------------------------- */

    for (let topic = 1; topic <= TOTAL_TOPICS; topic++) {

      const count = topicCounts[topic] || 0;

      if (count !== CHALLENGES_PER_TOPIC) {

        errors.push(
          "El tema " + topic +
          " tiene " + count +
          " retos; se esperaban " +
          CHALLENGES_PER_TOPIC + "."
        );

      }


      /* Verificar los cinco niveles */

      for (let level = 1; level <= TOTAL_LEVELS; level++) {

        const key = topic + "-" + level;

        const countLevel = levelCounts[key] || 0;

        if (countLevel !== CHALLENGES_PER_LEVEL) {

          errors.push(
            "El tema " + topic +
            ", nivel " + level +
            " tiene " + countLevel +
            " retos; se esperaban " +
            CHALLENGES_PER_LEVEL + "."
          );

        }

      }

    }


    /* ----------------------------------------------------------------------
       VERIFICAR CONSISTENCIA DE LA NUMERACIÓN
       ---------------------------------------------------------------------- */

    for (let topic = 1; topic <= TOTAL_TOPICS; topic++) {

      const challenges = getChallengesByTopic(topic);

      const numbers = challenges.map(function (challenge) {
        return challenge.number;
      });

      for (let number = 1; number <= CHALLENGES_PER_TOPIC; number++) {

        if (!numbers.includes(number)) {

          errors.push(
            "Falta el reto número " + number +
            " en el tema " + topic + "."
          );

        }

      }

    }


    /* ----------------------------------------------------------------------
       GENERAR RESULTADO
       ---------------------------------------------------------------------- */

    const result = {

      valid: errors.length === 0,

      totalChallenges: database.length,

      expectedChallenges: EXPECTED_TOTAL,

      totalTopics: Object.keys(topicCounts).length,

      errors: errors,

      warnings: warnings

    };


    /* ----------------------------------------------------------------------
       MOSTRAR RESULTADO
       ---------------------------------------------------------------------- */

    if (result.valid) {

      console.info(
        "ACADEMIA PYTHON: Banco de retos validado correctamente.",
        result
      );

    } else {

      console.error(
        "ACADEMIA PYTHON: Se encontraron errores en el banco de retos.",
        result
      );

    }

    return result;

  }


  /* ==========================================================================
     API PÚBLICA DEL ADMINISTRADOR
     ========================================================================== */

  return {

    getAll: getAll,

    getChallenge: getChallenge,

    getChallengesByTopic: getChallengesByTopic,

    getChallengesByLevel: getChallengesByLevel,

    getTopicInfo: getTopicInfo,

    getStats: getStats,

    validate: validate

  };


})();


/* ==========================================================================
   VALIDACIÓN INICIAL
   ========================================================================== */

window.ACADEMIA.CHALLENGE_MANAGER.validate();
