import test from 'node:test';
import assert from 'node:assert/strict';
import shuffle from '../lib/shuffle.js';

test('pickNext visits every other unique item once before repeating', () => {
  const planner = shuffle.createShufflePlanner({ rng: () => 0 });
  const ids = ['v1', 'v2', 'v3', 'v4', 'v2'];
  const seen = [];
  let cur = 'v1';
  for (let i = 0; i < 3; i++) {
    cur = planner.pickNext(ids, cur);
    seen.push(cur);
  }
  assert.equal(new Set(seen).size, 3);
  assert.equal(seen.includes('v1'), false);
});

test('pickNext returns null when fewer than 2 unique items exist', () => {
  const planner = shuffle.createShufflePlanner();
  assert.equal(planner.pickNext([], null), null);
  assert.equal(planner.pickNext(['v1'], 'v1'), null);
  assert.equal(planner.pickNext(['v1', 'v1'], 'v1'), null);
});

test('pickNext reshuffles without immediate repeat when bag exhausts', () => {
  const planner = shuffle.createShufflePlanner({ rng: () => 0 });
  const ids = ['v1', 'v2'];
  assert.equal(planner.pickNext(ids, 'v1'), 'v2');
  assert.equal(planner.pickNext(ids, 'v2'), 'v1');
  assert.equal(planner.pickNext(ids, 'v1'), 'v2');
});

test('reset clears visited history', () => {
  const planner = shuffle.createShufflePlanner({ rng: () => 0 });
  const ids = ['v1', 'v2', 'v3'];
  assert.equal(planner.pickNext(ids, 'v1'), 'v2');
  planner.reset();
  assert.equal(planner.pickNext(ids, 'v1'), 'v2');
});

test('extractVideoId parses standard TikTok video URLs and returns null otherwise', () => {
  assert.equal(shuffle.extractVideoId('https://www.tiktok.com/@user/video/7345678901234567890'), '7345678901234567890');
  assert.equal(shuffle.extractVideoId('/@user/video/12345?is_from_webapp=1'), '12345');
  assert.equal(shuffle.extractVideoId('https://www.tiktok.com/foryou'), null);
  assert.equal(shuffle.extractVideoId(null), null);
});
