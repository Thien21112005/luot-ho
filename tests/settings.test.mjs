import test from 'node:test';
import assert from 'node:assert/strict';
import settings from '../lib/settings.js';

test('sanitizeSettings fills defaults, clamps numeric bounds, and strips unknown keys', () => {
  const out = settings.sanitizeSettings({
    enabled: false,
    evil: '<script>alert(1)</script>',
    leadSeconds: 99,
    cooldownMs: 10
  });
  assert.deepEqual(out, {
    enabled: false,
    keepAlive: true,
    shuffle: false,
    leadSeconds: 3.0,
    cooldownMs: 500
  });
});

test('sanitizeSettings handles null, undefined, and wrong primitive types safely', () => {
  assert.deepEqual(settings.sanitizeSettings(null), settings.DEFAULT_SETTINGS);
  assert.deepEqual(settings.sanitizeSettings('bad'), settings.DEFAULT_SETTINGS);
  assert.deepEqual(
    settings.sanitizeSettings({ enabled: 'false', keepAlive: 0, leadSeconds: Number.NaN }),
    settings.DEFAULT_SETTINGS
  );
});

test('sanitizePatch returns only valid whitelisted fields from partial updates', () => {
  assert.deepEqual(
    settings.sanitizePatch({ enabled: false, unknown: true, leadSeconds: 'bad', keepAlive: false }),
    { enabled: false, keepAlive: false }
  );
  assert.deepEqual(settings.sanitizePatch(null), {});
});

test('isValidBridgeMessage enforces channel, type, and plain-object payload', () => {
  assert.equal(
    settings.isValidBridgeMessage(
      { channel: settings.CHANNEL, type: 'UPDATE_STATE', payload: { enabled: false } },
      'UPDATE_STATE'
    ),
    true
  );
  assert.equal(
    settings.isValidBridgeMessage(
      { channel: 'wrong', type: 'UPDATE_STATE', payload: { enabled: false } },
      'UPDATE_STATE'
    ),
    false
  );
  assert.equal(
    settings.isValidBridgeMessage(
      { channel: settings.CHANNEL, type: 'OTHER', payload: {} },
      'UPDATE_STATE'
    ),
    false
  );
  assert.equal(
    settings.isValidBridgeMessage(
      { channel: settings.CHANNEL, type: 'UPDATE_STATE', payload: null },
      'UPDATE_STATE'
    ),
    false
  );
  assert.equal(
    settings.isValidBridgeMessage(
      { channel: settings.CHANNEL, type: 'UPDATE_STATE', payload: ['not-object'] },
      'UPDATE_STATE'
    ),
    false
  );
  assert.equal(settings.isValidBridgeMessage(null, 'UPDATE_STATE'), false);
});
