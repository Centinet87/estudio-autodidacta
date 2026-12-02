// Timer engine as pure state: phases, pause/resume, skip, loop. Works from timestamps so it never drifts.
(function (root) {
  /**
   * @param {{kind:string, phases:{label:string,minutes:number|null,work:boolean,hint?:string}[], subjectId?:string|null, loop?:boolean}} opts
   * @param {number} now ms
   */
  function create({ kind, phases, subjectId = null, loop = false }, now) {
    return { kind, phases, subjectId, loop, index: 0, cycle: 1, phaseStart: now, pausedAt: null, workMs: 0, laps: [], done: false };
  }

  const phase = t => t.phases[t.index];
  const phaseMs = p => (p.minutes == null ? Infinity : p.minutes * 60000);
  const elapsedMs = (t, now) => (t.pausedAt ?? now) - t.phaseStart;

  /** @returns {number|null} null for a count-up phase */
  function remainingMs(t, now) {
    const p = phase(t);
    return p.minutes == null ? null : Math.max(0, phaseMs(p) - elapsedMs(t, now));
  }

  const isPhaseOver = (t, now) => !t.done && remainingMs(t, now) === 0;
  const isPaused = t => t.pausedAt !== null;

  function pause(t, now) { return isPaused(t) ? t : { ...t, pausedAt: now }; }
  function resume(t, now) { return isPaused(t) ? { ...t, phaseStart: t.phaseStart + (now - t.pausedAt), pausedAt: null } : t; }

  /** Study time so far: finished work phases plus the running one, capped at each phase's length. */
  function workMs(t, now) {
    const p = phase(t);
    return t.workMs + (!t.done && p.work ? Math.min(elapsedMs(t, now), phaseMs(p)) : 0);
  }

  function advance(t, now) {
    const worked = workMs(t, now);
    const isLast = t.index === t.phases.length - 1;
    if (isLast && !t.loop) return { ...t, workMs: worked, done: true, pausedAt: now };
    return {
      ...t, workMs: worked, index: isLast ? 0 : t.index + 1, cycle: isLast ? t.cycle + 1 : t.cycle,
      phaseStart: now, pausedAt: isPaused(t) ? now : null,
    };
  }

  function lap(t, now) { return { ...t, laps: [...t.laps, elapsedMs(t, now)] }; }

  /** @param {number} ms @returns {string} mm:ss or h:mm:ss */
  function format(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const pad = n => String(n).padStart(2, '0');
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    return h ? `${h}:${pad(m)}:${pad(total % 60)}` : `${pad(m)}:${pad(total % 60)}`;
  }

  const api = { create, phase, elapsedMs, remainingMs, isPhaseOver, isPaused, pause, resume, workMs, advance, lap, format };
  root.Timer = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
