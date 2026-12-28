(() => {
  'use strict';

  const logic = globalThis.__LUOTHO_LOGIC__;
  if (!logic) return;

  const nativeHidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
  const nativeVisibilityState = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState');

  const state = {
    enabled: true,
    keepAlive: true,
    lastAdvanceAt: 0,
    leadSeconds: 0.6,
    cooldownMs: 2000
  };

  function defineVisibilityGuard(prop, fallbackValue, nativeDesc) {
    try {
      Object.defineProperty(document, prop, {
        configurable: true,
        get() {
          if (state.keepAlive) return fallbackValue;
          return nativeDesc && nativeDesc.get ? nativeDesc.get.call(document) : fallbackValue;
        }
      });
    } catch {
      // Some browser environments disallow redefining document visibility properties.
    }
  }

  defineVisibilityGuard('hidden', false, nativeHidden);
  defineVisibilityGuard('visibilityState', 'visible', nativeVisibilityState);

  function blockVisibilityEvent(e) {
    if (state.keepAlive) e.stopImmediatePropagation();
  }

  window.addEventListener('visibilitychange', blockVisibilityEvent, true);
  window.addEventListener('webkitvisibilitychange', blockVisibilityEvent, true);

  window.addEventListener('keydown', (e) => {
    if (logic.isEditableTarget(e.target)) return;
    if (e.altKey && e.code === 'KeyN') {
      state.enabled = !state.enabled;
      console.log('[LuotHo]', state.enabled ? 'auto-next: ON' : 'auto-next: OFF');
    }
  });

  function nextVideo() {
    const btn = logic.findNextButton(document);
    if (btn) {
      btn.click();
      return;
    }
    // shortcut: synthetic ArrowDown fallback when no next button is rendered in feed view;
    // verify against live TikTok feed updates if TikTok rejects untrusted key events.
    const evt = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      code: 'ArrowDown',
      keyCode: 40,
      which: 40,
      bubbles: true,
      cancelable: true
    });
    (document.body || document.documentElement).dispatchEvent(evt);
  }

  // TikTok loops videos instead of firing 'ended', so advance near the end window.
  document.addEventListener(
    'timeupdate',
    (e) => {
      const video = e.target;
      if (!(video instanceof HTMLVideoElement)) return;
      const now = Date.now();
      if (!logic.shouldAdvance(state, video, now)) return;
      state.lastAdvanceAt = now;
      nextVideo();
    },
    true
  );
})();
