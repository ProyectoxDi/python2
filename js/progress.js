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

  function requestSync() {
    const sync = window.ACADEMIA.SYNC;
    if (sync && typeof sync.schedule === "function") {
      sync.schedule();
    }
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
    requestSync();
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

    const saved = updateStudent(store, studentFound);
    if (saved) requestSync();
    return saved;
  }

  function markAbandoned(topicId, challengeId) {
    const store = readStore();
    if (!store) return false;
    const student = getStudent(store);
    const record = getChallengeRecord(student, topicId, challengeId);
    if (!record.passed && record.attempts.length > 0) {
      record.abandoned = true;
      const saved = updateStudent(store, student);
      if (saved) requestSync();
      return saved;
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

  function validDate(value) {
    if (typeof value !== "string" || !value) return null;
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
  }

  function getSyncSnapshot() {
    const store = readStore();
    if (!store) throw new Error("No se puede leer el progreso local.");
    const studentId = identityProvider.getStudentId();
    const student = getStudent(store);
    const attempts = [];
    const progress = [];

    Object.keys(student.challenges).forEach(function (key) {
      const record = student.challenges[key];
      if (!record || typeof record !== "object" || !Array.isArray(record.attempts)) {
        throw new Error("Existe un registro local incompatible; no se sincronizará.");
      }

      record.attempts.forEach(function (attempt) {
        if (!attempt || typeof attempt.id !== "string" ||
            attempt.id.length < 1 || attempt.id.length > 160) {
          throw new Error("Existe un intento local con identificador inválido.");
        }

        const topicId = Number(attempt.topicId);
        const levelId = Number(attempt.levelId);
        const challengeId = Number(attempt.challengeId);
        const attemptNumber = Number(attempt.attemptNumber);
        const startedAt = validDate(attempt.startedAt);
        if (!Number.isInteger(topicId) || topicId < 1 ||
            !Number.isInteger(levelId) || levelId < 1 ||
            !Number.isInteger(challengeId) || challengeId < 1 ||
            !Number.isInteger(attemptNumber) || attemptNumber < 1 || !startedAt) {
          throw new Error("Existe un intento local con datos incompletos; no se sincronizará.");
        }

        attempts.push({
          local_attempt_id: attempt.id,
          topic_id: topicId,
          level_id: levelId,
          challenge_id: challengeId,
          attempt_number: attemptNumber,
          started_at: startedAt,
          completed_at: validDate(attempt.completedAt),
          execution_status: String(attempt.executionStatus || "unknown"),
          evaluation_status: String(attempt.evaluationStatus || "unavailable"),
          passed: attempt.passed === true,
          error: attempt.error ? String(attempt.error).slice(0, 2000) : null
        });
      });

      progress.push({
        topic_id: Number(record.topicId),
        challenge_id: Number(record.challengeId),
        passed: record.passed === true,
        attempts_count: record.attempts.length,
        first_passed_at: validDate(record.firstPassedAt),
        last_attempt_at: validDate(record.lastAttemptAt),
        local_updated_at: validDate(student.updatedAt) || new Date().toISOString()
      });
    });

    return { studentId, attempts, progress };
  }

  function mergeRemoteSnapshot(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.attempts) || !Array.isArray(snapshot.progress)) {
      throw new TypeError("La respuesta remota de progreso no tiene un formato válido.");
    }

    const studentId = identityProvider.getStudentId();
    const store = readStore();
    if (!store) return false;
    const student = getStudent(store);

    snapshot.attempts.forEach(function (remote) {
      if (!remote || remote.student_id !== studentId ||
          typeof remote.local_attempt_id !== "string" ||
          !remote.local_attempt_id || remote.local_attempt_id.length > 160) {
        throw new Error("La sincronización recibió un intento remoto no válido.");
      }

      const topicId = Number(remote.topic_id);
      const levelId = Number(remote.level_id);
      const challengeId = Number(remote.challenge_id);
      const startedAt = validDate(remote.started_at);
      const completedAt = validDate(remote.completed_at);
      if (!Number.isInteger(topicId) || topicId < 1 ||
          !Number.isInteger(levelId) || levelId < 1 ||
          !Number.isInteger(challengeId) || challengeId < 1 || !startedAt) {
        throw new Error("La sincronización recibió datos de intento incompletos.");
      }

      const record = getChallengeRecord(student, topicId, challengeId);
      let attempt = record.attempts.find(item => item && item.id === remote.local_attempt_id);
      if (!attempt) {
        attempt = {
          id: remote.local_attempt_id,
          topicId,
          levelId,
          challengeId,
          attemptNumber: Number(remote.attempt_number) || record.attempts.length + 1,
          startedAt,
          completedAt,
          executionStatus: String(remote.execution_status || "unknown"),
          evaluationStatus: String(remote.evaluation_status || "unavailable"),
          passed: remote.passed === true,
          error: remote.error ? String(remote.error).slice(0, 2000) : null,
          code: ""
        };
        record.attempts.push(attempt);
      } else {
        const localCompleted = validDate(attempt.completedAt);
        const remoteIsNewer = completedAt &&
          (!localCompleted || Date.parse(completedAt) > Date.parse(localCompleted));
        if (remoteIsNewer) {
          attempt.completedAt = completedAt;
          attempt.executionStatus = String(remote.execution_status || attempt.executionStatus || "unknown");
          attempt.evaluationStatus = String(remote.evaluation_status || attempt.evaluationStatus || "unavailable");
          attempt.error = remote.error ? String(remote.error).slice(0, 2000) : null;
        }
        attempt.passed = attempt.passed === true || remote.passed === true;
        if (!attempt.startedAt) attempt.startedAt = startedAt;
      }

      if (attempt.passed) {
        record.passed = true;
        record.abandoned = false;
        const passedAt = validDate(attempt.completedAt) || completedAt;
        if (passedAt && (!record.firstPassedAt ||
            Date.parse(passedAt) < Date.parse(record.firstPassedAt))) {
          record.firstPassedAt = passedAt;
        }
      }

      let history = student.history.find(item => item && item.attemptId === attempt.id);
      if (!history) {
        history = {
          attemptId: attempt.id,
          topicId,
          levelId,
          challengeId,
          attemptNumber: attempt.attemptNumber,
          startedAt: attempt.startedAt,
          completedAt: attempt.completedAt,
          executionStatus: attempt.executionStatus,
          evaluationStatus: attempt.evaluationStatus,
          passed: attempt.passed,
          error: attempt.error
        };
        student.history.push(history);
      } else {
        history.completedAt = attempt.completedAt;
        history.executionStatus = attempt.executionStatus;
        history.evaluationStatus = attempt.evaluationStatus;
        history.passed = attempt.passed === true || history.passed === true;
        history.error = attempt.error;
      }
    });

    snapshot.progress.forEach(function (remote) {
      if (!remote || remote.student_id !== studentId) {
        throw new Error("La sincronización recibió un resumen remoto no válido.");
      }
      const topicId = Number(remote.topic_id);
      const challengeId = Number(remote.challenge_id);
      if (!Number.isInteger(topicId) || topicId < 1 ||
          !Number.isInteger(challengeId) || challengeId < 1) {
        throw new Error("La sincronización recibió un resumen de reto incompleto.");
      }

      const record = getChallengeRecord(student, topicId, challengeId);
      record.passed = record.passed === true || remote.passed === true;
      const firstPassedAt = validDate(remote.first_passed_at);
      const lastAttemptAt = validDate(remote.last_attempt_at);
      if (firstPassedAt && (!record.firstPassedAt ||
          Date.parse(firstPassedAt) < Date.parse(record.firstPassedAt))) {
        record.firstPassedAt = firstPassedAt;
      }
      if (lastAttemptAt && (!record.lastAttemptAt ||
          Date.parse(lastAttemptAt) > Date.parse(record.lastAttemptAt))) {
        record.lastAttemptAt = lastAttemptAt;
      }
      if (record.passed) record.abandoned = false;
    });

    Object.keys(student.challenges).forEach(function (key) {
      const record = student.challenges[key];
      record.attempts.sort(function (a, b) {
        return Date.parse(a.startedAt) - Date.parse(b.startedAt);
      });
      record.attempts.forEach(function (attempt, index) {
        attempt.attemptNumber = index + 1;
        const history = student.history.find(item => item && item.attemptId === attempt.id);
        if (history) history.attemptNumber = attempt.attemptNumber;
        const started = validDate(attempt.startedAt);
        if (started && (!record.lastAttemptAt ||
            Date.parse(started) > Date.parse(record.lastAttemptAt))) {
          record.lastAttemptAt = started;
        }
      });
    });

    return updateStudent(store, student);
  }

  function getLocalStudentId() {
    try {
      const id = window.localStorage.getItem("academia-python.local-student-id");
      return typeof id === "string" && id ? id : null;
    } catch (error) {
      return null;
    }
  }

  function getLocalMigrationPreview() {
    const localId = getLocalStudentId();
    if (!localId) return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };

    let currentId;
    try {
      currentId = identityProvider.getStudentId();
    } catch (error) {
      return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };
    }
    if (currentId === localId) {
      return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };
    }

    const store = readStore();
    if (!store || !Object.prototype.hasOwnProperty.call(store.students, localId)) {
      return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };
    }

    const source = store.students[localId];
    if (!source || typeof source !== "object" || !source.challenges ||
        typeof source.challenges !== "object" || !Array.isArray(source.history)) {
      console.error("El progreso local no tiene un formato compatible para migración.");
      return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };
    }

    const markerKey = "academia-python.local-migration.v1." + currentId;
    try {
      const migratedAt = window.localStorage.getItem(markerKey);
      if (migratedAt && source.updatedAt &&
          Date.parse(source.updatedAt) <= Date.parse(migratedAt)) {
        return { hasLocalProgress: false, attempts: 0, challenges: 0, solved: 0 };
      }
    } catch (error) {
      // Si no se puede leer el marcador, se mantiene visible la opción de migrar.
    }

    const records = Object.values(source.challenges);
    const attempts = records.reduce((total, record) =>
      total + (record && Array.isArray(record.attempts) ? record.attempts.length : 0), 0);
    const solved = records.filter(record => record && record.passed === true).length;
    return {
      hasLocalProgress: attempts > 0 || solved > 0,
      attempts,
      challenges: records.length,
      solved,
      updatedAt: source.updatedAt || null
    };
  }

  function migrateLocalProgressToCurrentAccount() {
    if (!customStudentIdProvider) {
      throw new Error("Inicia sesión antes de migrar el progreso local.");
    }

    const currentId = identityProvider.getStudentId();
    const localId = getLocalStudentId();
    if (!localId || localId === currentId) {
      return { migrated: false, attempts: 0, challenges: 0 };
    }

    const store = readStore();
    if (!store) throw new Error("No se puede leer el progreso local; no se modificará.");
    if (!Object.prototype.hasOwnProperty.call(store.students, localId)) {
      return { migrated: false, attempts: 0, challenges: 0 };
    }

    const source = store.students[localId];
    if (!source || typeof source !== "object" || !source.challenges ||
        typeof source.challenges !== "object" || !Array.isArray(source.history)) {
      throw new Error("El progreso local no tiene un formato compatible; no se modificará.");
    }

    const target = getStudent(store);
    let importedAttempts = 0;
    let mergedChallenges = 0;

    Object.keys(source.challenges).forEach(function (key) {
      const sourceRecord = source.challenges[key];
      if (!sourceRecord || typeof sourceRecord !== "object" ||
          !Array.isArray(sourceRecord.attempts) ||
          !Number.isInteger(Number(sourceRecord.topicId)) || Number(sourceRecord.topicId) < 1 ||
          !Number.isInteger(Number(sourceRecord.challengeId)) || Number(sourceRecord.challengeId) < 1) {
        throw new Error("Un reto del progreso local está dañado; no se modificará.");
      }

      const targetRecord = getChallengeRecord(
        target,
        sourceRecord.topicId,
        sourceRecord.challengeId
      );
      mergedChallenges += 1;

      sourceRecord.attempts.forEach(function (sourceAttempt) {
        if (!sourceAttempt || typeof sourceAttempt.id !== "string" || !sourceAttempt.id) {
          throw new Error("Un intento local no tiene identificador válido; no se modificará.");
        }
        const exists = targetRecord.attempts.some(item => item && item.id === sourceAttempt.id);
        if (!exists) {
          targetRecord.attempts.push(JSON.parse(JSON.stringify(sourceAttempt)));
          importedAttempts += 1;
        }
      });

      targetRecord.passed = targetRecord.passed === true || sourceRecord.passed === true;
      targetRecord.abandoned = targetRecord.passed
        ? false
        : targetRecord.abandoned === true || sourceRecord.abandoned === true;

      const sourceFirst = validDate(sourceRecord.firstPassedAt);
      const targetFirst = validDate(targetRecord.firstPassedAt);
      if (sourceFirst && (!targetFirst || Date.parse(sourceFirst) < Date.parse(targetFirst))) {
        targetRecord.firstPassedAt = sourceFirst;
      }

      const sourceLast = validDate(sourceRecord.lastAttemptAt);
      const targetLast = validDate(targetRecord.lastAttemptAt);
      if (sourceLast && (!targetLast || Date.parse(sourceLast) > Date.parse(targetLast))) {
        targetRecord.lastAttemptAt = sourceLast;
      }
    });

    source.history.forEach(function (entry) {
      if (!entry || typeof entry.attemptId !== "string") return;
      if (!target.history.some(item => item && item.attemptId === entry.attemptId)) {
        target.history.push(JSON.parse(JSON.stringify(entry)));
      }
    });

    Object.keys(target.challenges).forEach(function (key) {
      const record = target.challenges[key];
      record.attempts.sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
      record.attempts.forEach(function (attempt, index) {
        attempt.attemptNumber = index + 1;
        const history = target.history.find(item => item && item.attemptId === attempt.id);
        if (history) history.attemptNumber = attempt.attemptNumber;
      });
    });

    if (!updateStudent(store, target)) {
      throw new Error("No se pudo guardar la migración. El progreso original se conserva.");
    }

    let markerSaved = false;
    try {
      window.localStorage.setItem(
        "academia-python.local-migration.v1." + currentId,
        source.updatedAt || new Date().toISOString()
      );
      markerSaved = true;
    } catch (error) {
      console.warn("La migración se guardó, pero no se pudo registrar su confirmación.", error);
    }

    requestSync();
    return { migrated: true, attempts: importedAttempts, challenges: mergedChallenges, markerSaved };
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
    getHistory: getHistory,
    getSyncSnapshot: getSyncSnapshot,
    mergeRemoteSnapshot: mergeRemoteSnapshot,
    getLocalMigrationPreview: getLocalMigrationPreview,
    migrateLocalProgressToCurrentAccount: migrateLocalProgressToCurrentAccount
  };
})();
