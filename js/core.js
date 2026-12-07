/* DRAGON GROW - deterministic rules shared by the browser game and tests. */
(function (root, factory) {
  const core = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (root) root.DGCore = core;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SAVE_VERSION = 1;
  const EVOLUTIONS = [
    { id: 'baby', name: 'Baby Dragon', level: 1, scale: 1, hp: 100, speed: 220 },
    { id: 'forest', name: 'Forest Dragon', level: 5, scale: 1.18, hp: 125, speed: 228 },
    { id: 'fire', name: 'Fire Dragon', level: 12, scale: 1.34, hp: 150, speed: 236 }
  ];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const distance = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  function normalize(x, y) {
    const len = Math.hypot(x, y);
    return len > 0.00001 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
  }
  function levelFromXp(xp) {
    xp = Math.max(0, Number(xp) || 0);
    if (xp < 180) return Math.min(4, 1 + Math.floor(xp / 45));
    return Math.min(12, 5 + Math.floor((xp - 180) / 60));
  }
  function nextLevelXp(level) {
    if (level < 5) return level * 45;
    if (level < 12) return 180 + (level - 4) * 60;
    return 600;
  }
  function evolutionForLevel(level) {
    let result = EVOLUTIONS[0];
    for (const form of EVOLUTIONS) if (level >= form.level) result = form;
    return result;
  }
  function circleHit(a, b) {
    const r = (a.r || 0) + (b.r || 0);
    return distance(a.x, a.y, b.x, b.y) <= r;
  }
  function makeSave(input) {
    const src = input && typeof input === 'object' ? input : {};
    return {
      version: SAVE_VERSION,
      bestScore: Math.max(0, Math.floor(Number(src.bestScore) || 0)),
      bestTime: Math.max(0, Math.floor(Number(src.bestTime) || 0)),
      runs: Math.max(0, Math.floor(Number(src.runs) || 0)),
      bossClears: Math.max(0, Math.floor(Number(src.bossClears) || 0)),
      unlockedForms: Array.isArray(src.unlockedForms) ? Array.from(new Set(['baby', ...src.unlockedForms.filter(v => ['forest', 'fire'].includes(v))])) : ['baby'],
      selectedSkin: 'emerald'
    };
  }
  function parseSave(raw) {
    try {
      const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!value || typeof value !== 'object' || Array.isArray(value)) return makeSave();
      if (value.version !== SAVE_VERSION) return makeSave(value);
      return makeSave(value);
    } catch (_) {
      return makeSave();
    }
  }
  return { SAVE_VERSION, EVOLUTIONS, clamp, distance, normalize, levelFromXp, nextLevelXp, evolutionForLevel, circleHit, makeSave, parseSave };
});
