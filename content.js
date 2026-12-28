(() => {
  'use strict';

  const logic = globalThis.__LUOTHO_LOGIC__;
  const settings = globalThis.__LUOTHO_SETTINGS__;
  const shuffle = globalThis.__LUOTHO_SHUFFLE__;
  if (!logic || !settings) return;

  const nativeHidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
  const nativeVisibilityState = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState');
  const shufflePlanner = shuffle ? shuffle.createShufflePlanner() : null;

  const state = {
    ...settings.DEFAULT_SETTINGS,
    lastAdvanceAt: 0,
    lastCollectionKey: ''
  };

  function postToBridge(type, payload) {
    window.postMessage(
      { channel: settings.CHANNEL, type, payload },
      window.location.origin
    );
  }

  function applySettings(next) {
    const clean = settings.sanitizeSettings(next);
    state.enabled = clean.enabled;
    state.keepAlive = clean.keepAlive;
    state.shuffle = clean.shuffle;
    state.leadSeconds = clean.leadSeconds;
    state.cooldownMs = clean.cooldownMs;
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    if (!settings.isValidBridgeMessage(event.data, 'SYNC_STATE')) return;
    applySettings(event.data.payload);
  });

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
      postToBridge('UPDATE_STATE', { enabled: state.enabled });
      console.log('[LuotHo]', state.enabled ? 'auto-next: ON' : 'auto-next: OFF');
    }
  });

  function getCollectionKey() {
    const path = window.location.pathname || '';
    const idx = path.indexOf('/video/');
    return idx === -1 ? path : path.slice(0, idx);
  }

  function tryShuffleAdvance() {
    if (!state.shuffle || !shuffle || !shufflePlanner) return false;

    const collectionKey = getCollectionKey();
    if (collectionKey !== state.lastCollectionKey) {
      state.lastCollectionKey = collectionKey;
      shufflePlanner.reset();
    }

    const anchors = document.querySelectorAll('a[href*="/video/"]');
    const items = new Map();
    for (const anchor of anchors) {
      const id = shuffle.extractVideoId(anchor.getAttribute('href') || anchor.href);
      if (id && !items.has(id)) {
        items.set(id, anchor);
      }
    }

    const currentId = shuffle.extractVideoId(window.location.href);
    const nextId = shufflePlanner.pickNext(Array.from(items.keys()), currentId);
    if (!nextId) return false;

    const target = items.get(nextId);
    if (!target || typeof target.click !== 'function') return false;
    target.click();
    return true;
  }

  window.addEventListener('popstate', () => {
    if (shufflePlanner) shufflePlanner.reset();
  });

  function nextVideo() {
    if (tryShuffleAdvance()) return;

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

  postToBridge('REQUEST_STATE', {});
})();
