(() => {
  'use strict';

  const VIDEO_ID_RE = /\/video\/(\d+)/;

  function extractVideoId(url) {
    if (typeof url !== 'string') return null;
    const match = VIDEO_ID_RE.exec(url);
    return match ? match[1] : null;
  }

  function createShufflePlanner({ rng = Math.random } = {}) {
    const visited = new Set();

    function pickNext(itemIds, currentId) {
      if (!Array.isArray(itemIds)) return null;
      const unique = [];
      const seen = new Set();
      for (const id of itemIds) {
        if (typeof id === 'string' && id.length > 0 && !seen.has(id)) {
          seen.add(id);
          unique.push(id);
        }
      }
      if (unique.length < 2) return null;

      if (typeof currentId === 'string' && currentId.length > 0) {
        visited.add(currentId);
      }

      let candidates = unique.filter((id) => !visited.has(id) && id !== currentId);
      if (candidates.length === 0) {
        visited.clear();
        if (typeof currentId === 'string' && currentId.length > 0) {
          visited.add(currentId);
        }
        candidates = unique.filter((id) => id !== currentId);
      }
      if (candidates.length === 0) return null;

      const raw = rng();
      const clamped = Number.isFinite(raw) ? Math.min(0.999999999, Math.max(0, raw)) : 0;
      const chosen = candidates[Math.floor(clamped * candidates.length)];
      visited.add(chosen);
      return chosen;
    }

    function reset() {
      visited.clear();
    }

    return Object.freeze({ pickNext, reset });
  }

  const api = Object.freeze({
    extractVideoId,
    createShufflePlanner
  });

  globalThis.__LUOTHO_SHUFFLE__ = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
