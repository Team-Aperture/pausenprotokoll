/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — LOCAL STATE (2.0)
 * Team_Aperture
 *
 * One small object in localStorage, under a NEW key. The 2.0 game has
 * nothing in common with the old eight-round experiment except the
 * room, so an old save is never read as progress:
 *
 *   pp_state_v1  — the old game. Read once, for three things only:
 *                  the sound switch, and the two awards whose meaning
 *                  survived the redesign (the switched-off monitor and
 *                  the ten quiet seconds at the end). Left untouched.
 *   pp_state_v2  — this game.
 *
 * What is kept:
 *   settings   sound, music, labels on the room's objects, and whether
 *              the scene after the credits has been seen
 *   progress   where the protocol stands: flags, documents read,
 *              notebook entries, every puzzle's working state, hints
 *              asked for, optional things found
 *   awards     ids, earned in any run
 *   finished   the last completed protocol, so the ending and the
 *              Zieldaten can be revisited without replaying anything
 *
 * A browser that refuses to store anything is survivable: everything
 * degrades to an in-memory object and the game plays fine.
 * ═══════════════════════════════════════════════════════════════
 */

const PPState = (() => {
  'use strict';

  const KEY = 'pp_state_v2';
  const OLD_KEY = 'pp_state_v1';
  const MIGRATABLE_AWARDS = ['aus', 'selbst'];

  const freshProgress = () => ({
    started: false,
    startedAt: 0,
    playMs: 0,              // time actually spent in the protocol
    flags: {},              // antrag, kaffee, dienstplan, anzeige, cup, tee, ...
    seen: {},               // object / document ids inspected
    notes: [],              // notebook entry ids, in the order found
    puzzles: {},            // per-puzzle working state
    hints: {},              // puzzle id → steps revealed
    counters: {},           // submits, brews, resets, ...
  });

  const defaults = () => ({
    v: 2,
    settings: { muted: false, music: true, labels: false, nachspann: false },
    progress: freshProgress(),
    awards: [],
    finished: null,         // { rank, stats, at } of the last completion
    completions: 0,
    migrated: false,
  });

  let data = defaults();
  let persists = true;

  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }

  function sanitize(d) {
    const out = defaults();
    if (!isObj(d)) return out;
    if (isObj(d.settings)) {
      out.settings.muted = !!d.settings.muted;
      out.settings.music = d.settings.music !== false;
      out.settings.labels = !!d.settings.labels;
      out.settings.nachspann = !!d.settings.nachspann;
    }
    if (isObj(d.progress)) {
      const p = d.progress, q = out.progress;
      q.started = !!p.started;
      q.startedAt = Number(p.startedAt) || 0;
      q.playMs = Math.max(0, Number(p.playMs) || 0);
      if (isObj(p.flags)) q.flags = { ...p.flags };
      if (isObj(p.seen)) q.seen = { ...p.seen };
      if (Array.isArray(p.notes)) q.notes = p.notes.filter(n => typeof n === 'string');
      if (isObj(p.puzzles)) q.puzzles = JSON.parse(JSON.stringify(p.puzzles));
      if (isObj(p.hints)) q.hints = { ...p.hints };
      if (isObj(p.counters)) q.counters = { ...p.counters };
    }
    if (Array.isArray(d.awards)) out.awards = d.awards.filter(a => typeof a === 'string');
    if (isObj(d.finished)) {
      const n = k => Math.max(0, Math.round(Number(d.finished[k]) || 0));
      const f = isObj(d.finished.discoveries) ? d.finished.discoveries : {};
      out.finished = {
        resets: n('resets'), hints: n('hints'), playMs: n('playMs'), antragSubmits: n('antragSubmits'),
        planSubmits: n('planSubmits'), kaffeeSteps: n('kaffeeSteps'), at: n('at'),
        teaMadeByPlayer: d.finished.teaMadeByPlayer !== false,
        discoveries: { found: Number(f.found) || 0, total: Number(f.total) || 0 },
      };
    }
    out.completions = Number(d.completions) || 0;
    out.migrated = !!d.migrated;
    return out;
  }

  /* The old game's save: settings and two awards, nothing else. Its
     half-finished runs, its ranks and its other awards describe a game
     that no longer exists and are not carried over. */
  function migrateOld() {
    try {
      const raw = localStorage.getItem(OLD_KEY);
      if (!raw) return;
      const old = JSON.parse(raw);
      if (!isObj(old)) return;
      if (isObj(old.settings) && typeof old.settings.muted === 'boolean') {
        data.settings.muted = old.settings.muted;
      }
      if (Array.isArray(old.awards)) {
        old.awards.forEach(id => {
          if (MIGRATABLE_AWARDS.indexOf(id) >= 0 && data.awards.indexOf(id) < 0) data.awards.push(id);
        });
      }
    } catch (_) { /* unreadable — nothing to carry over */ }
  }

  function load() {
    let fresh = true;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { data = sanitize(JSON.parse(raw)); fresh = false; }
    } catch (_) { data = defaults(); }

    if (fresh || !data.migrated) {
      migrateOld();
      data.migrated = true;
    }

    try {
      localStorage.setItem(KEY + '_probe', '1');
      localStorage.removeItem(KEY + '_probe');
    } catch (_) { persists = false; }

    save();
    return data;
  }

  function save() {
    if (!persists) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (_) { persists = false; }
  }

  /* ── settings ───────────────────────────────────────────────── */
  function setting(k, v) {
    if (v === undefined) return data.settings[k];
    data.settings[k] = v;
    save();
    return v;
  }

  /* ── progress ───────────────────────────────────────────────── */
  const P = () => data.progress;

  function flag(k, v) {
    if (v === undefined) return P().flags[k];
    P().flags[k] = v;
    save();
    return v;
  }

  function markSeen(id) {
    if (P().seen[id]) return false;
    P().seen[id] = true;
    save();
    return true;
  }
  function seen(id) { return !!P().seen[id]; }

  function addNote(id) {
    if (P().notes.indexOf(id) >= 0) return false;
    P().notes.push(id);
    save();
    return true;
  }
  function notes() { return P().notes.slice(); }

  function puzzle(id, value) {
    if (value === undefined) return P().puzzles[id] || null;
    P().puzzles[id] = value;
    save();
    return value;
  }

  function hints(id, n) {
    if (n === undefined) return P().hints[id] || 0;
    P().hints[id] = n;
    save();
    return n;
  }
  function totalHints() {
    return Object.values(P().hints).reduce((s, n) => s + (Number(n) || 0), 0);
  }

  function count(k, by) {
    if (by === undefined) return P().counters[k] || 0;
    P().counters[k] = (P().counters[k] || 0) + by;
    save();
    return P().counters[k];
  }

  function begin() {
    if (!P().started) {
      P().started = true;
      P().startedAt = Date.now();
      save();
    }
  }
  function addPlayTime(ms) {
    if (!(ms > 0) || ms > 10 * 60 * 1000) return;   // a sleeping tab is not play
    P().playMs += ms;
    save();
  }

  function progress() { return P(); }
  function hasProgress() { return !!P().started; }

  /* Deleting progress keeps settings, awards and the record of a
     finished protocol: the Zieldaten were earned, and stay earned. */
  function resetProgress() {
    data.progress = freshProgress();
    save();
  }

  /* ── completion ─────────────────────────────────────────────── */
  function finish(record) {
    data.finished = { ...record, at: Date.now() };
    data.completions = (data.completions || 0) + 1;
    save();
  }
  /* A better last ten seconds than the last time. Still the same break. */
  function amend(record) { data.finished = { ...data.finished, ...record }; save(); }
  function finished() { return data.finished; }
  function completions() { return data.completions || 0; }

  /* ── awards ─────────────────────────────────────────────────── */
  function grant(id) {
    if (data.awards.indexOf(id) >= 0) return false;
    data.awards.push(id);
    save();
    return true;
  }
  function hasAward(id) { return data.awards.indexOf(id) >= 0; }
  function awards()     { return data.awards.slice(); }

  function canPersist() { return persists; }

  /* For the test script only — never called by the game. */
  function _raw() { return JSON.parse(JSON.stringify(data)); }

  return {
    load, save, setting,
    flag, markSeen, seen, addNote, notes, puzzle, hints, totalHints, count,
    begin, addPlayTime, progress, hasProgress, resetProgress,
    finish, amend, finished, completions,
    grant, hasAward, awards,
    canPersist, _raw,
  };
})();

if (typeof window !== 'undefined') window.PPState = PPState;
