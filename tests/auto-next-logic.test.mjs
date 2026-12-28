import test from 'node:test';
import assert from 'node:assert/strict';
import logic from '../lib/auto-next-logic.js';

test('shouldAdvance returns true within lead window after cooldown', () => {
  assert.equal(
    logic.shouldAdvance(
      { enabled: true, lastAdvanceAt: 0, leadSeconds: 0.6, cooldownMs: 2000 },
      { paused: false, duration: 15, currentTime: 14.5 },
      5000
    ),
    true
  );
});

test('shouldAdvance returns false when disabled or paused', () => {
  const base = { enabled: true, lastAdvanceAt: 0, leadSeconds: 0.6, cooldownMs: 2000 };
  assert.equal(
    logic.shouldAdvance({ ...base, enabled: false }, { paused: false, duration: 15, currentTime: 14.8 }, 5000),
    false
  );
  assert.equal(
    logic.shouldAdvance(base, { paused: true, duration: 15, currentTime: 14.8 }, 5000),
    false
  );
});

test('shouldAdvance rejects NaN, zero, Infinity (live), and ultra-short (<0.5s) durations', () => {
  const base = { enabled: true, lastAdvanceAt: 0, leadSeconds: 0.6, cooldownMs: 2000 };
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: Number.NaN, currentTime: 1 }, 5000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 0, currentTime: 0 }, 5000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: Number.POSITIVE_INFINITY, currentTime: 10 }, 5000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 0.3, currentTime: 0.1 }, 5000), false);
});

test('shouldAdvance enforces cooldown and rejects playback before lead window', () => {
  const base = { enabled: true, lastAdvanceAt: 4000, leadSeconds: 0.6, cooldownMs: 2000 };
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 15, currentTime: 14.8 }, 5500), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 15, currentTime: 10.0 }, 7000), false);
});

test('isEditableTarget detects INPUT, TEXTAREA, SELECT, and contentEditable', () => {
  assert.equal(logic.isEditableTarget({ tagName: 'INPUT', isContentEditable: false }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'TEXTAREA', isContentEditable: false }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'SELECT', isContentEditable: false }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'BODY', isContentEditable: false }), false);
  assert.equal(logic.isEditableTarget(null), false);
});

test('findNextButton skips disabled and aria-disabled buttons and returns first enabled match', () => {
  const disabledBtn = { disabled: true, getAttribute: () => null };
  const ariaDisabledBtn = { disabled: false, getAttribute: (k) => (k === 'aria-disabled' ? 'true' : null) };
  const activeBtn = { disabled: false, getAttribute: () => 'false' };
  const fakeRoot = {
    querySelector(sel) {
      if (sel === 'a') return disabledBtn;
      if (sel === 'b') return ariaDisabledBtn;
      if (sel === 'c') return activeBtn;
      return null;
    }
  };
  assert.equal(logic.findNextButton(fakeRoot, ['a', 'b', 'c']), activeBtn);
  assert.equal(logic.findNextButton(fakeRoot, ['a', 'b']), null);
  assert.equal(logic.findNextButton(null, ['c']), null);
});
