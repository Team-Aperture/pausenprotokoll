/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — ZIELDATEN, VERSCHLEIERT
 * Team_Aperture
 *
 * The coordinates are the prize, and this is a static site: whatever
 * the game can show, a visitor can find in its source. Written out in
 * plain text, the final of the cache was one "view source" and one
 * search for "N 5" away — no break required.
 *
 * So results.js may hold them ENCODED instead, as a string starting
 * with "PP1:", and they are decoded only at the moment they are
 * earned. Make the string with werkzeuge/zieldaten.html.
 *
 * Honest about what this is: obfuscation, not encryption. Someone who
 * reads this file and runs decode() in the console will get them. It
 * stops the casual peek and a text search, which is what a cache
 * listing's own encrypted hint stops too. Plain coordinates keep
 * working exactly as before, so nothing breaks if it is never used.
 * ═══════════════════════════════════════════════════════════════
 */

const PPZieldaten = (() => {
  'use strict';

  const PREFIX = 'PP1:';
  const SALT = 'Pausenprotokoll // Kantine 7C // Nichtstun';

  /* A fixed byte stream: FNV-1a over the salt seeds an xorshift32. */
  function keystream(n) {
    let h = 2166136261;
    for (let i = 0; i < SALT.length; i++) {
      h ^= SALT.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const out = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      h ^= h << 13; h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5;  h >>>= 0;
      out[i] = h & 255;
    }
    return out;
  }

  function xor(bytes) {
    const k = keystream(bytes.length);
    return bytes.map((b, i) => b ^ k[i]);
  }

  function encode(text) {
    const bytes = xor(new TextEncoder().encode(String(text)));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return PREFIX + btoa(bin);
  }

  function isEncoded(s) { return typeof s === 'string' && s.indexOf(PREFIX) === 0; }

  /* Anything that is not an encoded string is returned as it is, so
     plain coordinates keep working. A damaged code says so rather than
     showing the player garbage as if it were a position. */
  function decode(s) {
    if (!isEncoded(s)) return s;
    try {
      const bin = atob(s.slice(PREFIX.length));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const text = new TextDecoder('utf-8', { fatal: true }).decode(xor(bytes));
      if (!text.trim()) throw new Error('empty');
      return text;
    } catch (_) {
      return 'ZIELDATEN BESCHÄDIGT — BITTE OWNER KONTAKTIEREN';
    }
  }

  return { encode, decode, isEncoded };
})();

if (typeof window !== 'undefined') window.PPZieldaten = PPZieldaten;
