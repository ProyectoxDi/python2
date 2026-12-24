/* ==========================================================
   ACADEMIA PYTHON
   PROGRESO DEL ESTUDIANTE
   Persistencia local con adaptador de identidad intercambiable.
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.PROGRESS = (function () {
  "use strict";

  const STORAGE_KEY = "academia-python.progress.v1";
  const SCHEMA_VERSION = 1;

  /*
   * La identidad se mantiene detrás de este adaptador.
   * En una futura integración institucional solo será necesario
   * sustituir getStudentId() por el identificador autenticado.
   */
  let customStudentIdProvider = null;
  let temporaryStudentId = null;

  const identityProvider = {
    getStudentId: function () {
      if (customStudentIdProvider) {
        const authenticatedId = customStudentIdProvider();
        if (typeof authenticatedId !== "string" || !authenticatedId.trim()) {
          throw new Error("El proveedor de identidad devolvió un identificador inválido.");
        }
        return authenticatedId.trim();
      }

      const key = "academia-python.local-student-id";
      let id = null;

      try {
        id = window.localStorage.getItem(key);
        if (!id) {
          id = "local-" + createId();
          window.localStorage.setItem(key, id);
        }
      } catch (error) {
        console.warn("No fue posible conservar la identidad local; se usará una identidad temporal.", error);
        if (!temporaryStudentId) temporaryStudentId = "session-" + createId();
        id = temporaryStudentId;
      }

      return id;
    }
  };

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 12);
  }

  function createEmptyStore() {
    return { schemaVersion: SCHEMA_VERSION, students: {} };
  }

  function readStore() {
    let raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.error("No se pudo acceder al progreso local. Se bloquearán las escrituras para proteger los datos existentes.", error);
      return null;
    }

    if (!raw) return createEmptyStore();

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" ||
          Array.isArray(parsed) ||
          parsed.schemaVersion !== SCHEMA_VERSION ||
          !parsed.students ||
          typeof parsed.students !== "object" ||
          Array.isArray(parsed.students)) {
        console.error("El progreso local tiene un formato o versión no compatible. No se sobrescribirá.");
        return null;
      }
      return parsed;
    } catch (error) {
      console.error("El progreso local contiene datos ilegibles. Se conservará el contenido original sin sobrescribirlo.", error);
      return null;
    }
  }

  function writeStore(store) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch (error) {
      console.error("No se pudo guardar el progreso. Comprueba el espacio disponible del navegador.", error);
      return false;
    }
  }

  function getStudent(store) {
    const studentId = identityProvider.getStudentId();
    if (typeof studentId !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(studentId) ||
        ["constructor", "prototype", "toString", "valueOf", "hasOwnProperty"].includes(studentId)) {
      throw new Error("El identificador del estudiante no es válido.");
    }

    if (!Object.prototype.hasOwnProperty.call(store.students, studentId)) {
      store.students[studentId] = {
        studentId: studentId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        challenges: {},
        history: []
      };
    }

    const student = store.students[studentId];
    if (!student || typeof student !== "object" || Array.isArray(student) ||
        !student.challenges || typeof student.challenges !== "object" ||
        Array.isArray(student.challenges) || !Array.isArray(student.history)) {
      throw new Error("El perfil de progreso está incompleto o tiene un formato no compatible. No se modificará.");
    }
    return student;
  }

  function challengeKey(topicId, challengeId) {
    return String(Number(topicId)) + ":" + String(Number(challengeId));
  }

  function getChallengeRecord(student, topicId, challengeId) {
    const key = challengeKey(topicId, challengeId);
    if (!Object.prototype.hasOwnProperty.call(student.challenges, key)) {
      student.challenges[key] = {
        topicId: Number(topicId),
        challengeId: Number(challengeId),
        attempts: [],
        passed: false,
        abandoned: false,
        firstPassedAt: null,
        lastAttemptAt: null
      };
    }

    const record = student.challenges[key];
    if (!record || typeof record !== "object" || Array.isArray(record) ||
        !Array.isArray(record.attempts)) {
      throw new Error("El registro del reto está incompleto o tiene un formato no compatible. No se modificará.");
    }
    return record;
  }

  function updateStudent(store, student) {
    student.updatedAt = new Date().toISOString();
    return writeStore(store);
  }

  function getRecord(topicId, challengeId) {
    const store = readStore();
    if (!store) return createEmptyChallengeRecord(topicId, challengeId);
    const student = getStudent(store);
    const record = student.challenges[challengeKey(topicId, challengeId)];
    if (!record) return createEmptyChallengeRecord(topicId, challengeId);
    if (!record || typeof record !== "object" || Array.isArray(record) ||
        !Array.isArray(record.attempts)) {
      console.error("El registro del reto no es válido; se conservarán los datos originales.");
      return createEmptyChallengeRecord(topicId, challengeId);
    }
    return JSON.parse(JSON.stringify(record));
  }

  function createEmptyChallengeRecord(topicId, challengeId) {
    return {
      topicId: Number(topicId),
      challengeId: Number(challengeId),
      attempts: [],
      passed: false,
      abandoned: false,
      firstPassedAt: null,
      lastAttemptAt: null
    };
  }

  function getVisualState(topicId, challengeId) {
    const record = getRecord(topicId, challengeId);
    const attempts = record.attempts.length;
    if (record.passed) {
      return { state: attempts <= 3 ? "solved" : "solved-after-retries",
        color: attempts <= 3 ? "green" : "yellow", attempts: attempts };
    }
    return { state: attempts > 0 ? "pending" : "not-started",
      color: attempts > 0 ? "red" : "gray", attempts: attempts };
  }

  function startAttempt(topicId, levelId, challengeId, code) {
    const store = readStore();
    if (!store) return null;
    const student = getStudent(store);
    const record = getChallengeRecord(student, topicId, challengeId);
    const attempt = {
      id: createId(),
      topicId: Number(topicId),
      levelId: Number(levelId),
      challengeId: Number(challengeId),
      attemptNumber: record.attempts.length + 1,
      startedAt: new Date().toISOString(),
      completedAt: null,
      executionStatus: "running",
      evaluationStatus: "pending",
      passed: false,
      error: null,
      code: String(code || "")
    };
    record.attempts.push(attempt);
    record.abandoned = false;
    record.lastAttemptAt = attempt.startedAt;
    student.history.push({
      attemptId: attempt.id,
      topicId: attempt.topicId,
      levelId: attempt.levelId,
      challengeId: attempt.challengeId,
      attemptNumber: attempt.attemptNumber,
      startedAt: attempt.startedAt,
      completedAt: null,
      executionStatus: "running",
      evaluationStatus: "pending",
      passed: false
    });
    if (!updateStudent(store, student)) return null;
    return attempt.id;
  }

  function completeAttempt(attemptId, result) {
    const store = readStore();
    if (!store || typeof attemptId !== "string" || !attemptId) return false;
    let studentFound = null;
    let found = null;
    let recordFound = null;

    Object.keys(store.students).some(function (studentId) {
      const student = store.students[studentId];
      if (!student || !student.challenges || typeof student.challenges !== "object") {
        return false;
      }

      return Object.keys(student.challenges).some(function (key) {
        const record = student.challenges[key];
        const attempts = record && Array.isArray(record.attempts) ? record.attempts : [];
        const attempt = attempts.find(item => item && item.id === attemptId);
        if (attempt) {
          studentFound = student;
          found = attempt;
          recordFound = record;
          return true;
        }
        return false;
      });
    });

    if (!found || !studentFound || found.completedAt) return false;
    if (!Array.isArray(studentFound.history) ||
        !recordFound || !Array.isArray(recordFound.attempts)) return false;

    const completedAt = new Date().toISOString();
    const data = result || {};
    found.completedAt = completedAt;
    found.executionStatus = data.executionStatus || "unknown";
    found.evaluationStatus = data.evaluationStatus || "unavailable";
    found.passed = data.passed === true;
    found.error = data.error ? String(data.error) : null;

    if (found.passed) {
      recordFound.passed = true;
      recordFound.abandoned = false;
      recordFound.firstPassedAt = recordFound.firstPassedAt || completedAt;
    }

    let history = studentFound.history.find(item => item && item.attemptId === attemptId);
    if (!history) {
      history = {
        attemptId: found.id,
        topicId: found.topicId,
        levelId: found.levelId,
        challengeId: found.challengeId,
        attemptNumber: found.attemptNumber,
        startedAt: found.startedAt
      };
      studentFound.history.push(history);
    }

    history.completedAt = completedAt;
    history.executionStatus = found.executionStatus;
    history.evaluationStatus = found.evaluationStatus;
    history.passed = found.passed;
    history.error = found.error;

    return updateStudent(store, studentFound);
  }

  function markAbandoned(topicId, challengeId) {
    const store = readStore();
    if (!store) return false;
    const student = getStudent(store);
    const record = getChallengeRecord(student, topicId, challengeId);
    if (!record.passed && record.attempts.length > 0) {
      record.abandoned = true;
      return updateStudent(store, student);
    }
    return true;
  }

  function getTopicSummary(topicId, challenges) {
    const list = Array.isArray(challenges) ? challenges : [];
    const summary = { total: list.length, solved: 0, attempted: 0, pending: 0 };
    list.forEach(function (challenge) {
      const record = getRecord(topicId, challenge.id);
      if (record.passed) summary.solved++;
      if (record.attempts.length) summary.attempted++;
      if (!record.passed) summary.pending++;
    });
    summary.percentage = summary.total
      ? Math.round(summary.solved / summary.total * 100) : 0;
    return summary;
  }

  function getHistory() {
    const store = readStore();
    if (!store) return [];
    const student = getStudent(store);
    return JSON.parse(JSON.stringify(student.history));
  }

  function setStudentIdProvider(provider) {
    if (provider !== null && typeof provider !== "function") {
      throw new TypeError("El proveedor de identidad debe ser una función o null.");
    }
    customStudentIdProvider = provider;
  }

  return {
    getStudentId: identityProvider.getStudentId,
    setStudentIdProvider: setStudentIdProvider,
    getRecord: getRecord,
    getVisualState: getVisualState,
    startAttempt: startAttempt,
    completeAttempt: completeAttempt,
    markAbandoned: markAbandoned,
    getTopicSummary: getTopicSummary,
    getHistory: getHistory
  };
})();
