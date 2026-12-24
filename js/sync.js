/* ==========================================================
   PYTHONNEUROBOT
   SINCRONIZACIÓN DEL PROGRESO CON SUPABASE
   LocalStorage se conserva como copia de trabajo local.
   ========================================================== */

window.ACADEMIA = window.ACADEMIA || {};

window.ACADEMIA.SYNC = (function () {
  "use strict";

  let inFlight = null;
  let scheduledTask = null;
  let lastSuccessAt = null;
  let lastError = null;

  const PAGE_SIZE = 500;
  const BATCH_SIZE = 100;

  function getContext() {
    const auth = window.ACADEMIA.AUTH;
    const progress = window.ACADEMIA.PROGRESS;
    if (!auth || !progress || !auth.isAuthenticated()) return null;

    const profile = auth.getProfile();
    const client = auth.getSupabaseClient();
    if (!profile || !profile.id || !client) return null;

    return { studentId: profile.id, client, progress };
  }

  async function fetchAll(client, table, columns, studentId, orderFields) {
    const rows = [];
    let offset = 0;

    while (true) {
      let query = client
        .from(table)
        .select(columns)
        .eq("student_id", studentId);

      orderFields.forEach(function (field) {
        query = query.order(field, { ascending: true });
      });

      const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1);
      if (error) throw error;

      const page = Array.isArray(data) ? data : [];
      rows.push(...page);
      if (page.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return rows;
  }

  async function upsertBatches(client, table, rows, conflict) {
    for (let offset = 0; offset < rows.length; offset += BATCH_SIZE) {
      const batch = rows.slice(offset, offset + BATCH_SIZE);
      const { error } = await client
        .from(table)
        .upsert(batch, { onConflict: conflict });
      if (error) throw error;
    }
  }

  async function syncNow() {
    if (inFlight) return inFlight;

    const context = getContext();
    if (!context) return { skipped: true, reason: "no-authenticated-session" };
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return { skipped: true, reason: "offline" };
    }

    inFlight = (async function () {
      const { studentId, client, progress } = context;

      const [remoteAttempts, remoteProgress] = await Promise.all([
        fetchAll(
          client,
          "challenge_attempts",
          "student_id, local_attempt_id, topic_id, level_id, challenge_id, attempt_number, started_at, completed_at, execution_status, evaluation_status, passed, error",
          studentId,
          ["started_at", "local_attempt_id"]
        ),
        fetchAll(
          client,
          "student_progress",
          "student_id, topic_id, challenge_id, passed, attempts_count, first_passed_at, last_attempt_at, local_updated_at",
          studentId,
          ["topic_id", "challenge_id"]
        )
      ]);

      const merged = progress.mergeRemoteSnapshot({
        attempts: remoteAttempts,
        progress: remoteProgress
      });
      if (!merged) {
        throw new Error("No se pudo guardar localmente la conciliación; no se enviarán cambios.");
      }

      const snapshot = progress.getSyncSnapshot();
      if (snapshot.studentId !== studentId) {
        throw new Error("La identidad cambió durante la sincronización.");
      }

      const attemptRows = snapshot.attempts.map(function (attempt) {
        if (!attempt.started_at) {
          throw new Error("Hay un intento local sin fecha válida; se conserva sin sincronizar.");
        }
        return { ...attempt, student_id: studentId };
      });

      const progressRows = snapshot.progress.map(function (record) {
        return { ...record, student_id: studentId };
      });

      await upsertBatches(
        client,
        "challenge_attempts",
        attemptRows,
        "student_id,local_attempt_id"
      );
      await upsertBatches(
        client,
        "student_progress",
        progressRows,
        "student_id,topic_id,challenge_id"
      );

      lastSuccessAt = new Date().toISOString();
      lastError = null;
      return {
        synced: true,
        attempts: attemptRows.length,
        challenges: progressRows.length,
        completedAt: lastSuccessAt
      };
    })();

    try {
      return await inFlight;
    } catch (error) {
      lastError = error && error.message ? error.message : "Error de sincronización.";
      console.warn("La sincronización quedó pendiente; el progreso local se conserva.", error);
      throw error;
    } finally {
      inFlight = null;
    }
  }

  function schedule() {
    if (scheduledTask !== null) {
      window.clearTimeout(scheduledTask);
    }
    scheduledTask = window.setTimeout(function () {
      scheduledTask = null;
      syncNow().catch(function () {
        // El progreso local permanece disponible y se reintentará al volver a estar en línea.
      });
    }, 1200);
  }

  function initialize() {
    if (window.__ACADEMIA_SYNC_EVENTS_BOUND__) return;
    window.addEventListener("online", schedule);
    window.__ACADEMIA_SYNC_EVENTS_BOUND__ = true;
  }

  function getStatus() {
    return {
      pending: Boolean(lastError),
      lastSuccessAt,
      lastError
    };
  }

  return { initialize, syncNow, schedule, getStatus };
})();

window.ACADEMIA.SYNC.initialize();
