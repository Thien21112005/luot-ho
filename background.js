'use strict';

const DEFAULT_ENABLED = true;

async function renderBadge(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? 'ON' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({
    color: enabled ? '#0E7490' : '#475569'
  });
  if (chrome.action.setBadgeTextColor) {
    await chrome.action.setBadgeTextColor({ color: '#F8FAFC' });
  }
}

async function syncBadgeFromStorage() {
  try {
    const { enabled = DEFAULT_ENABLED } = await chrome.storage.local.get({
      enabled: DEFAULT_ENABLED
    });
    await renderBadge(Boolean(enabled));
  } catch {
    // Ignore transient storage errors during browser shutdown.
  }
}

chrome.runtime.onInstalled.addListener(() => {
  void syncBadgeFromStorage();
});

chrome.runtime.onStartup.addListener(() => {
  void syncBadgeFromStorage();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local' || !changes.enabled) return;
  void renderBadge(Boolean(changes.enabled.newValue));
});
