(() => {
  'use strict';

  const settings = globalThis.__LUOTHO_SETTINGS__;
  if (!settings) return;

  const enabledInput = document.getElementById('toggle-enabled');
  const keepAliveInput = document.getElementById('toggle-keep-alive');
  const shuffleInput = document.getElementById('toggle-shuffle');
  const statusPill = document.getElementById('status-pill');
  const versionLabel = document.getElementById('version-label');

  function render(state) {
    const clean = settings.sanitizeSettings(state);
    enabledInput.checked = clean.enabled;
    keepAliveInput.checked = clean.keepAlive;
    shuffleInput.checked = clean.shuffle;
    statusPill.textContent = clean.enabled ? 'ON' : 'OFF';
    statusPill.className = clean.enabled ? 'pill pill-on' : 'pill pill-off';
  }

  async function loadState() {
    const raw = await chrome.storage.local.get(settings.DEFAULT_SETTINGS);
    render(raw);
  }

  async function savePatch(patch) {
    const clean = settings.sanitizePatch(patch);
    if (Object.keys(clean).length === 0) return;
    await chrome.storage.local.set(clean);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const manifest = chrome.runtime.getManifest();
    versionLabel.textContent = `v${manifest.version}`;
    void loadState();
  });

  enabledInput.addEventListener('change', () => {
    void savePatch({ enabled: enabledInput.checked });
  });

  keepAliveInput.addEventListener('change', () => {
    void savePatch({ keepAlive: keepAliveInput.checked });
  });

  shuffleInput.addEventListener('change', () => {
    void savePatch({ shuffle: shuffleInput.checked });
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    void loadState();
  });
})();
