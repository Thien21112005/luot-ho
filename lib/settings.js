(() => {
  'use strict';

  const CHANNEL = 'luotho:v1';
  const LEAD_MIN = 0.2;
  const LEAD_MAX = 3.0;
  const COOLDOWN_MIN = 500;
  const COOLDOWN_MAX = 10000;

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    keepAlive: true,
    shuffle: false,
    leadSeconds: 0.6,
    cooldownMs: 2000
  });

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function sanitizePatch(input) {
    if (!isPlainObject(input)) return {};
    const patch = {};
    if (typeof input.enabled === 'boolean') patch.enabled = input.enabled;
    if (typeof input.keepAlive === 'boolean') patch.keepAlive = input.keepAlive;
    if (typeof input.shuffle === 'boolean') patch.shuffle = input.shuffle;
    if (typeof input.leadSeconds === 'number' && Number.isFinite(input.leadSeconds)) {
      patch.leadSeconds = clampNumber(input.leadSeconds, LEAD_MIN, LEAD_MAX);
    }
    if (typeof input.cooldownMs === 'number' && Number.isFinite(input.cooldownMs)) {
      patch.cooldownMs = Math.round(clampNumber(input.cooldownMs, COOLDOWN_MIN, COOLDOWN_MAX));
    }
    return patch;
  }

  function sanitizeSettings(input) {
    return { ...DEFAULT_SETTINGS, ...sanitizePatch(input) };
  }

  function isValidBridgeMessage(data, expectedType) {
    if (!isPlainObject(data)) return false;
    if (data.channel !== CHANNEL) return false;
    if (typeof expectedType === 'string' && data.type !== expectedType) return false;
    return isPlainObject(data.payload);
  }

  const api = Object.freeze({
    CHANNEL,
    DEFAULT_SETTINGS,
    sanitizePatch,
    sanitizeSettings,
    isValidBridgeMessage
  });

  globalThis.__LUOTHO_SETTINGS__ = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
