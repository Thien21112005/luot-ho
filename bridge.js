(() => {
  'use strict';

  const settings = globalThis.__LUOTHO_SETTINGS__;
  if (!settings || typeof chrome === 'undefined' || !chrome.storage?.local) return;

  function postToMain(type, payload) {
    window.postMessage(
      { channel: settings.CHANNEL, type, payload },
      window.location.origin
    );
  }

  async function readAndSync() {
    try {
      const raw = await chrome.storage.local.get(settings.DEFAULT_SETTINGS);
      postToMain('SYNC_STATE', settings.sanitizeSettings(raw));
    } catch {
      // Extension context may be invalidated after an extension reload.
    }
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const data = event.data;

    if (settings.isValidBridgeMessage(data, 'REQUEST_STATE')) {
      void readAndSync();
      return;
    }

    if (settings.isValidBridgeMessage(data, 'UPDATE_STATE')) {
      const patch = settings.sanitizePatch(data.payload);
      if (Object.keys(patch).length === 0) return;
      chrome.storage.local.set(patch).catch(() => {});
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    const relevant = Object.keys(changes).some((key) =>
      Object.prototype.hasOwnProperty.call(settings.DEFAULT_SETTINGS, key)
    );
    if (relevant) void readAndSync();
  });

  void readAndSync();
})();
