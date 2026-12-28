(() => {
  'use strict';

  const MIN_VIDEO_DURATION = 0.5;
  const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
  const DEFAULT_SELECTORS = Object.freeze([
    'button[data-e2e="arrow-right"]',
    'button[data-e2e="browse-video-next"]',
    'button[aria-label="Go to next video"]'
  ]);

  function shouldAdvance(state, video, nowMs) {
    if (!state || !video || !state.enabled || video.paused) return false;
    const duration = video.duration;
    const currentTime = video.currentTime;
    if (!Number.isFinite(duration) || !Number.isFinite(currentTime)) return false;
    if (duration < MIN_VIDEO_DURATION) return false;
    if (nowMs - state.lastAdvanceAt <= state.cooldownMs) return false;
    return duration - currentTime < state.leadSeconds;
  }

  function isEditableTarget(target) {
    if (!target) return false;
    if (target.isContentEditable) return true;
    const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    return EDITABLE_TAGS.has(tag);
  }

  function isButtonEnabled(el) {
    if (!el || el.disabled) return false;
    const ariaDisabled = typeof el.getAttribute === 'function' ? el.getAttribute('aria-disabled') : null;
    return ariaDisabled !== 'true';
  }

  function findNextButton(root, selectors = DEFAULT_SELECTORS) {
    if (!root || typeof root.querySelector !== 'function') return null;
    for (const selector of selectors) {
      const btn = root.querySelector(selector);
      if (isButtonEnabled(btn)) return btn;
    }
    return null;
  }

  const api = Object.freeze({
    MIN_VIDEO_DURATION,
    DEFAULT_SELECTORS,
    shouldAdvance,
    isEditableTarget,
    findNextButton
  });

  globalThis.__LUOTHO_LOGIC__ = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
