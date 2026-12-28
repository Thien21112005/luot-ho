# LuotHo — Product Roadmap & Implementation Plan

> **Orchestrator entry:** `.agents/skills/luotho-orchestrator/SKILL.md`
> **Planning skills applied:** `writing-plans`, `chrome-extensions`, `ponytail`, `test-driven-development`, `browser-testing-with-devtools`, `security-and-hardening`, `git-workflow-and-versioning`.
> **Execution tracking:** Steps use checkbox (`- [ ]`) syntax. Execute task-by-task; do not skip verification gates.

**Goal:** Evolve `LuotHo` from an unverified v1.0.0 prototype into a verified, persistent, toolbar-controlled, shuffle-capable Manifest V3 Chrome Extension packaged cleanly for distribution (`v2.0.0`).

**Architecture:** Zero-build pure Vanilla JS Manifest V3 extension split cleanly across the MV3 world boundary: `content.js` (`world: "MAIN"`) handles visibility spoofing and TikTok DOM playback control, `bridge.js` (`world: "ISOLATED"`) synchronizes `chrome.storage.local` over a strictly validated `window.postMessage` channel (`luotho:v1`), `background.js` (ephemeral service worker) keeps the toolbar badge synchronized, and `popup/` provides a minimal CSP-compliant dark UI. Pure decision modules in `lib/` load directly via `manifest.json` `content_scripts.js` ordering and export conditionally for Node's built-in `node --test` runner.

**Tech Stack:** Chrome Extension Manifest V3, Vanilla JavaScript (ES2022+), HTML5/CSS3, Node.js built-in test runner (`node --test`), Chrome DevTools for live TikTok verification. Zero runtime npm dependencies, zero bundler.

**Spec:** [doc/README.md](README.md), [doc/TINH_NANG.md](TINH_NANG.md), [doc/CONG_NGHE.md](CONG_NGHE.md).

---

## Global Constraints

- Manifest V3 only; host match strictly restricted to `https://*.tiktok.com/*`.
- Pure Vanilla JS, HTML, CSS; zero runtime third-party libraries and zero build pipeline.
- Zero external network calls, zero analytics, zero telemetry.
- Maximum permissions for the finished product: `["storage"]` (no `tabs`, no `<all_urls>`, no `scripting` unless justified by a new requirement).
- `chrome.*` APIs are never called from `world: "MAIN"` scripts; all state crossing `MAIN` ↔ `ISOLATED` uses `window.postMessage` with channel tag `luotho:v1`.
- Never declare icon files in `manifest.json` until exact-dimension PNG files (`16x16`, `48x48`, `128x128`) exist on disk.
- All extension pages (`popup/`) obey MV3 CSP: external JS files only, `addEventListener` only, zero `eval`/`new Function`/inline handlers.
- Unit tests run with `node --test` (built-in Node.js runner; do not install Jest/Vitest/Mocha).
- Every phase updates `doc/TINH_NANG.md`, `doc/CONG_NGHE.md`, `README.md`, and `CHANGELOG.md` before tagging.

---

## Review Focus (High-Risk Failure Modes)

Every item below is pinned by an automated test in its owning task:

1. **Invalid video durations (`NaN`, `0`, `Infinity` on live streams, or ultra-short clips `< 0.5s`):** Must never trigger an advance or enter a rapid-skip loop (pinned in Task 1.1).
2. **`Alt+N` pressed while typing in TikTok search or comment boxes:** Must ignore editable elements (`INPUT`, `TEXTAREA`, `isContentEditable`) so typing is never hijacked (pinned in Task 1.1).
3. **Spoofed `window.postMessage` from page scripts in `MAIN` world:** `bridge.js` must reject messages failing `source === window`, `origin === location.origin`, `channel === "luotho:v1"`, or strict key/type whitelist before touching `chrome.storage.local` (pinned in Task 2.1 & 2.2).
4. **End-of-collection or SPA route change (Collection → For You / Profile):** Missing or disabled next buttons and collections with `< 2` loaded videos must degrade safely without throwing or infinite retry (pinned in Task 1.1 & Task 4.1).
5. **MV3 Service Worker termination (~30s idle) & multi-tab drift:** Badge state (`ON`/`OFF`) must derive from `chrome.storage.local` on every wake event (`onInstalled`, `onStartup`, `storage.onChanged`) rather than volatile module globals, keeping all open TikTok tabs in sync (pinned in Task 3.2).

---

## Product Roadmap Overview

| Phase | Target Version | Milestone | Orchestrator Child Skills | Deliverable |
|---|---|---|---|---|
| **Phase 0** | `v1.0.0` (Done) | Repo & Baseline | `git-workflow-and-versioning`, `ponytail` | Git init, `.gitignore`, `LICENSE`, `CHANGELOG.md`, `AGENTS.md`, bilingual `README.md`, SVGs |
| **Phase 1** | `v1.1.0` | Core Reliability & Live TikTok Verification | `test-driven-development`, `browser-testing-with-devtools`, `systematic-debugging`, `ponytail`, `verification-before-completion` | Testable `lib/auto-next-logic.js`, verified TikTok selectors/fallback, hardened `content.js` |
| **Phase 2** | `v1.2.0` | Persistent Settings & `MAIN`↔`ISOLATED` Bridge | `chrome-extensions`, `test-driven-development`, `security-and-hardening`, `ponytail` | `lib/settings.js`, `bridge.js`, `chrome.storage.local` sync across reloads and tabs |
| **Phase 3** | `v1.3.0` | Toolbar Icon, Badge & Minimal Popup UI | `chrome-extensions`, `ponytail`, `browser-testing-with-devtools`, `verification-before-completion` | PNG icons (`16/48/128`), `background.js` badge sync, dark compact `popup/` UI |
| **Phase 4** | `v1.4.0` | Collection Shuffle Mode | `grilling`, `test-driven-development`, `browser-testing-with-devtools`, `chrome-extensions`, `ponytail` | `lib/shuffle.js` non-repeating planner + live Collection integration with sequential fallback |
| **Phase 5** | `v2.0.0` | Security Audit, Packaging & Release | `code-review-and-quality`, `security-and-hardening`, `chrome-extensions`, `git-workflow-and-versioning`, `verification-before-completion` | Clean release `.zip` script, `doc/PRIVACY.md`, CWS justification, final docs, `v2.0.0` tag |

---

## Target File Structure (v2.0.0)

```text
luot-ho/
├── manifest.json                 # MV3 manifest (storage, action, background, MAIN + ISOLATED scripts)
├── background.js                 # Ephemeral service worker: syncs toolbar badge with chrome.storage.local
├── bridge.js                     # ISOLATED-world content script: validated postMessage <-> chrome.storage bridge
├── content.js                    # MAIN-world content script: visibility guard, playback watcher, DOM advance/shuffle
├── lib/
│   ├── auto-next-logic.js        # Pure advance decision, editable-target guard, selector resolution
│   ├── settings.js               # Default settings, sanitizer, bridge message validator
│   └── shuffle.js                # Non-repeating collection shuffle bag planner
├── popup/
│   ├── popup.html                # Compact dark popup (Auto-Next, Keep-Alive, Shuffle, shortcut hint)
│   ├── popup.css                 # Minimal styling (system-ui, dark theme, 4/8px spacing)
│   └── popup.js                  # External CSP-safe script binding controls to chrome.storage.local
├── icons/
│   ├── icon-16.png               # 16x16 toolbar icon
│   ├── icon-48.png               # 48x48 extensions page icon
│   └── icon-128.png              # 128x128 store/detail icon
├── tests/
│   ├── auto-next-logic.test.mjs  # node --test unit tests for Phase 1
│   ├── settings.test.mjs         # node --test unit tests for Phase 2
│   └── shuffle.test.mjs          # node --test unit tests for Phase 4
├── scripts/
│   ├── generate-icons.mjs        # Reproducible PNG icon generator
│   └── pack.mjs                  # Builds clean dist/luot-ho-vX.Y.Z.zip for release
├── doc/
│   ├── README.md
│   ├── TINH_NANG.md
│   ├── CONG_NGHE.md
│   ├── PRIVACY.md                # Zero-data privacy policy for Chrome Web Store
│   └── ROADMAP_AND_PLAN.md       # This plan
└── assets/
    ├── banner.svg
    └── flow.svg
```

---

## Phase 1 — Core Reliability & Live TikTok Verification (`v1.1.0`)

**Phase Objective:** Eliminate unverified assumptions in `v1.0.0`, add zero-dep unit tests for playback/trigger logic, and confirm live TikTok selectors and background-tab playback in Chrome DevTools.

### Task 1.1: Extract Pure Playback Decision Logic (`lib/auto-next-logic.js`)

**Files:**
- Create: `lib/auto-next-logic.js`
- Test: `tests/auto-next-logic.test.mjs`

**Interfaces:**
- Produces (attached to `globalThis.__LUOTHO_LOGIC__` in browser and `module.exports` in Node):
  - `DEFAULT_SELECTORS: readonly string[]` — ordered next-button selector candidates starting with `'button[data-e2e="arrow-right"]'`.
  - `shouldAdvance({ enabled, lastAdvanceAt, leadSeconds, cooldownMs }, { paused, duration, currentTime }, nowMs) -> boolean`
  - `isEditableTarget(target) -> boolean`
  - `findNextButton(root, selectors = DEFAULT_SELECTORS) -> Element | null`

- [ ] **Step 1: Write failing unit tests in `tests/auto-next-logic.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import logic from '../lib/auto-next-logic.js';

test('shouldAdvance returns true within lead window after cooldown', () => {
  assert.equal(
    logic.shouldAdvance(
      { enabled: true, lastAdvanceAt: 0, leadSeconds: 0.4, cooldownMs: 2000 },
      { paused: false, duration: 15, currentTime: 14.7 },
      5000
    ),
    true
  );
});

test('shouldAdvance rejects disabled, paused, NaN, Infinity, ultra-short (<0.5s), and cooldown', () => {
  const base = { enabled: true, lastAdvanceAt: 4000, leadSeconds: 0.4, cooldownMs: 2000 };
  assert.equal(logic.shouldAdvance({ ...base, enabled: false }, { paused: false, duration: 15, currentTime: 14.8 }, 7000), false);
  assert.equal(logic.shouldAdvance(base, { paused: true, duration: 15, currentTime: 14.8 }, 7000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: Number.NaN, currentTime: 1 }, 7000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: Number.POSITIVE_INFINITY, currentTime: 10 }, 7000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 0.3, currentTime: 0.1 }, 7000), false);
  assert.equal(logic.shouldAdvance(base, { paused: false, duration: 15, currentTime: 14.8 }, 5500), false);
});

test('isEditableTarget detects INPUT, TEXTAREA, SELECT, and contentEditable', () => {
  assert.equal(logic.isEditableTarget({ tagName: 'INPUT', isContentEditable: false }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'TEXTAREA', isContentEditable: false }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(logic.isEditableTarget({ tagName: 'BODY', isContentEditable: false }), false);
  assert.equal(logic.isEditableTarget(null), false);
});

test('findNextButton skips disabled buttons and returns first enabled match', () => {
  const disabledBtn = { disabled: true, getAttribute: () => null };
  const activeBtn = { disabled: false, getAttribute: () => 'false' };
  const fakeRoot = {
    querySelector(sel) {
      if (sel === 'a') return disabledBtn;
      if (sel === 'b') return activeBtn;
      return null;
    }
  };
  assert.equal(logic.findNextButton(fakeRoot, ['a', 'b']), activeBtn);
  assert.equal(logic.findNextButton(fakeRoot, ['a']), null);
});
```

- [ ] **Step 2: Run test to verify failure**
  Run: `node --test tests/auto-next-logic.test.mjs`
  Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `lib/auto-next-logic.js`).

- [ ] **Step 3: Implement `lib/auto-next-logic.js`**
  Implement `DEFAULT_SELECTORS`, `shouldAdvance`, `isEditableTarget`, and `findNextButton` (ignoring nodes where `btn.disabled === true` or `btn.getAttribute('aria-disabled') === 'true'`). Export via IIFE attaching to `globalThis.__LUOTHO_LOGIC__` and `if (typeof module !== 'undefined') module.exports = api;`.

- [ ] **Step 4: Run test to verify pass**
  Run: `node --test tests/auto-next-logic.test.mjs`
  Expected: PASS (4/4).

- [ ] **Step 5: Commit**
  `git add lib/auto-next-logic.js tests/auto-next-logic.test.mjs && git commit -m "feat: extract pure auto-next decision logic with unit tests"`

---

### Task 1.2: Live TikTok Verification via Chrome DevTools

**Files:**
- Modify: `lib/auto-next-logic.js` (if verified selectors differ from `button[data-e2e="arrow-right"]`)
- Modify: `doc/CONG_NGHE.md` (record verified selectors, event behavior, and verification date)

**Skills:** `browser-testing-with-devtools`, `systematic-debugging` (if any check fails)

- [ ] **Step 1: Load unpacked extension in Chrome**
  Open `chrome://extensions` → enable Developer mode → Load unpacked `d:\Tu-hoc\project\LuotHo`.

- [ ] **Step 2: Verify visibility keep-alive on a live TikTok tab**
  Open a TikTok Collection video, switch to another tab for >= 15 seconds, confirm audio continues and `document.hidden === false` / `document.visibilityState === 'visible'` in DevTools Console.

- [ ] **Step 3: Verify Collection next-button selector and Feed fallback**
  Inspect the Collection viewer modal and For You feed in DevTools Elements/Console:
  - Test `document.querySelector('button[data-e2e="arrow-right"]')` and document any alternate `data-e2e` / `aria-label` selectors found.
  - Test whether synthetic `ArrowDown` advances the feed when no button is present; if TikTok ignores synthetic `KeyboardEvent` on `document.body`, test `window` / active scroll container or `button[data-e2e="arrow-right"]` / feed down-arrow button and record exact working mechanism.

- [ ] **Step 4: Verify end-of-video threshold (`0.4s`) on background tab**
  Confirm Chrome's background-tab `timeupdate` throttling (~250ms–1000ms interval) does not miss the `0.4s` window on looped TikTok videos; adjust default `leadSeconds` (e.g., `0.4` → `0.6` or `0.8`) if missed in background tabs, and update tests in `tests/auto-next-logic.test.mjs`.

- [ ] **Step 5: Update `doc/CONG_NGHE.md` with verified findings and commit**
  `git add lib/auto-next-logic.js tests/auto-next-logic.test.mjs doc/CONG_NGHE.md && git commit -m "docs: record verified TikTok selectors and background-tab timing"`

---

### Task 1.3: Harden `content.js` & Wire `lib/auto-next-logic.js`

**Files:**
- Modify: `manifest.json`
- Modify: `content.js`

**Interfaces:**
- Consumes: `globalThis.__LUOTHO_LOGIC__` (`shouldAdvance`, `isEditableTarget`, `findNextButton`, `DEFAULT_SELECTORS`).
- Produces: Stable `MAIN`-world runtime exposing no leaking globals beyond internal state.

- [ ] **Step 1: Update `manifest.json` `content_scripts[0].js`**
  Change `"js": ["content.js"]` to `"js": ["lib/auto-next-logic.js", "content.js"]` and bump `"version": "1.1.0"`.

- [ ] **Step 2: Refactor `content.js` to use `globalThis.__LUOTHO_LOGIC__`**
  - Wrap `Object.defineProperty(document, 'hidden', ...)` and `'visibilityState'` in safe `try/catch` with `configurable: true`.
  - Guard `keydown` handler with `if (logic.isEditableTarget(e.target)) return;`.
  - Guard `timeupdate` handler with `if (!(e.target instanceof HTMLVideoElement)) return;` and `logic.shouldAdvance(...)`.
  - Replace hardcoded single `querySelector` with `logic.findNextButton(document)` + verified fallback from Task 1.2.

- [ ] **Step 3: Run syntax, manifest JSON, and unit verification**
  Run: `node --check lib/auto-next-logic.js; node --check content.js; node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"; node --test`
  Expected: All exit 0 and tests PASS.

- [ ] **Step 4: Smoke-test on live TikTok + update `CHANGELOG.md` (`1.1.0`) + commit & tag `v1.1.0`**
  `git add manifest.json content.js CHANGELOG.md && git commit -m "feat: harden content script with verified selectors and video guards"`

---

## Phase 2 — Persistent Settings & `MAIN`↔`ISOLATED` Bridge (`v1.2.0`)

**Phase Objective:** Persist user preferences across reloads (`F5`) and sync them across all open TikTok tabs using `chrome.storage.local`, safely bridged across the MV3 `MAIN` ↔ `ISOLATED` boundary.

### Task 2.1: Settings Schema & Strict Bridge Message Validator (`lib/settings.js`)

**Files:**
- Create: `lib/settings.js`
- Test: `tests/settings.test.mjs`

**Interfaces:**
- Produces (`globalThis.__LUOTHO_SETTINGS__` & `module.exports`):
  - `CHANNEL = 'luotho:v1'`
  - `DEFAULT_SETTINGS = Object.freeze({ enabled: true, keepAlive: true, shuffle: false, leadSeconds: 0.4, cooldownMs: 2000 })`
  - `sanitizeSettings(input) -> Settings` (returns only whitelisted keys with strict types and clamped numeric bounds: `leadSeconds` in `[0.2, 3.0]`, `cooldownMs` in `[500, 10000]`)
  - `isValidBridgeMessage(data, expectedType) -> boolean`

- [ ] **Step 1: Write failing tests in `tests/settings.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import settings from '../lib/settings.js';

test('sanitizeSettings fills defaults and strips unknown keys', () => {
  const out = settings.sanitizeSettings({ enabled: false, evil: 'xss', leadSeconds: 99 });
  assert.deepEqual(out, {
    enabled: false,
    keepAlive: true,
    shuffle: false,
    leadSeconds: 3.0,
    cooldownMs: 2000
  });
});

test('isValidBridgeMessage rejects wrong channel, wrong type, and non-object payloads', () => {
  assert.equal(settings.isValidBridgeMessage({ channel: 'luotho:v1', type: 'SET', payload: { enabled: false } }, 'SET'), true);
  assert.equal(settings.isValidBridgeMessage({ channel: 'other', type: 'SET', payload: {} }, 'SET'), false);
  assert.equal(settings.isValidBridgeMessage({ channel: 'luotho:v1', type: 'SET', payload: null }, 'SET'), false);
  assert.equal(settings.isValidBridgeMessage(null, 'SET'), false);
});
```

- [ ] **Step 2: Run test to verify failure**
  Run: `node --test tests/settings.test.mjs`
  Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `lib/settings.js`**
  Implement `CHANNEL`, `DEFAULT_SETTINGS`, `sanitizeSettings`, and `isValidBridgeMessage`.

- [ ] **Step 4: Run tests to verify pass**
  Run: `node --test`
  Expected: All suites PASS.

- [ ] **Step 5: Commit**
  `git add lib/settings.js tests/settings.test.mjs && git commit -m "feat: add settings schema sanitizer and bridge message validator"`

---

### Task 2.2: Implement `ISOLATED`-World Storage Bridge (`bridge.js`)

**Files:**
- Create: `bridge.js`
- Modify: `manifest.json`

**Interfaces:**
- Consumes: `globalThis.__LUOTHO_SETTINGS__` (`CHANNEL`, `DEFAULT_SETTINGS`, `sanitizeSettings`, `isValidBridgeMessage`), `chrome.storage.local`, `chrome.storage.onChanged`.
- Produces (message protocol over `window.postMessage(..., location.origin)`):
  - `ISOLATED -> MAIN`: `{ channel: 'luotho:v1', type: 'SYNC_STATE', payload: Settings }`
  - `MAIN -> ISOLATED`: `{ channel: 'luotho:v1', type: 'UPDATE_STATE', payload: Partial<Settings> }`
  - `MAIN -> ISOLATED`: `{ channel: 'luotho:v1', type: 'REQUEST_STATE', payload: {} }`

- [ ] **Step 1: Write `bridge.js`**
  - On load: read `chrome.storage.local.get(DEFAULT_SETTINGS)` using `async/await`, sanitize, and post `SYNC_STATE` to `window` with targetOrigin `location.origin`.
  - Listen to `window.addEventListener('message', ...)`: strictly check `event.source === window`, `event.origin === location.origin`, and `isValidBridgeMessage(event.data, ...)`.
    - On `REQUEST_STATE`: re-post sanitized current state.
    - On `UPDATE_STATE`: merge sanitized patch into `chrome.storage.local.set(...)`.
  - Listen to `chrome.storage.onChanged` (where `areaName === 'local'`): broadcast updated sanitized state to `MAIN` world via `SYNC_STATE`.

- [ ] **Step 2: Register `bridge.js` and `"storage"` permission in `manifest.json`**
  Add `"permissions": ["storage"]` and a second entry in `content_scripts`:
  `{ "matches": ["https://*.tiktok.com/*"], "js": ["lib/settings.js", "bridge.js"], "run_at": "document_start", "world": "ISOLATED" }`.
  Also add `"lib/settings.js"` to the `MAIN`-world `content_scripts[0].js` list.

- [ ] **Step 3: Syntax & JSON check**
  Run: `node --check bridge.js; node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"`
  Expected: Exit 0.

- [ ] **Step 4: Commit**
  `git add bridge.js manifest.json && git commit -m "feat: add isolated-world storage bridge for MV3 settings sync"`

---

### Task 2.3: Connect `content.js` to Live Persisted Settings

**Files:**
- Modify: `content.js`
- Modify: `manifest.json` (version `1.2.0`)
- Modify: `doc/TINH_NANG.md`, `doc/CONG_NGHE.md`, `CHANGELOG.md`

**Interfaces:**
- Consumes: `bridge.js` message protocol (`SYNC_STATE`, `UPDATE_STATE`, `REQUEST_STATE`), `globalThis.__LUOTHO_SETTINGS__`.

- [ ] **Step 1: Wire `content.js` state to `SYNC_STATE` and `UPDATE_STATE`**
  - Hold current sanitized `state` initialized to `DEFAULT_SETTINGS`.
  - On `SYNC_STATE` from `event.source === window && event.origin === location.origin`, update local `state`.
  - On startup, post `REQUEST_STATE` once to avoid race conditions between `MAIN` and `ISOLATED` script load order.
  - On `Alt+N`: flip `state.enabled` and post `UPDATE_STATE` with `{ enabled: !state.enabled }` so state persists across reloads and syncs to other tabs.
  - Make visibility getters/listener respect `state.keepAlive`: when `state.keepAlive === false`, return native descriptor values and let `visibilitychange` propagate normally.

- [ ] **Step 2: Verify syntax, unit tests, and reload persistence on Chrome**
  Run: `node --check content.js; node --test`
  Live check: press `Alt+N` on TikTok → reload (`F5`) → confirm state remains disabled; open a second TikTok tab → confirm state matches.

- [ ] **Step 3: Update docs + `CHANGELOG.md` (`1.2.0`) and commit**
  `git add content.js manifest.json doc/TINH_NANG.md doc/CONG_NGHE.md CHANGELOG.md && git commit -m "feat: persist auto-next and keep-alive state across reloads and tabs"`

---

## Phase 3 — Toolbar Icon, Badge & Minimal Popup UI (`v1.3.0`)

**Phase Objective:** Deliver the planned toolbar toggle experience with crisp icons, live `ON`/`OFF` badge driven by an ephemeral service worker, and a compact dark-mode popup.

### Task 3.1: Generate Exact-Size PNG Extension Icons (`16`, `48`, `128`)

**Files:**
- Create: `scripts/generate-icons.mjs`
- Create: `icons/icon-16.png`, `icons/icon-48.png`, `icons/icon-128.png`
- Modify: `manifest.json`

- [ ] **Step 1: Write `scripts/generate-icons.mjs`**
  Generate clean geometric PNG icons (`16x16`, `48x48`, `128x128`) matching `assets/banner.svg` mark (dark `#161B22` rounded tile + crisp white play triangle + cyan/coral bar) with zero external packages (raw PNG encoder with `zlib.deflateSync` in Node) or clean verified pixel dimensions.

- [ ] **Step 2: Run generator and verify exact dimensions on disk**
  Run: `node scripts/generate-icons.mjs`
  Verify PNG IHDR dimensions for all 3 files match `16x16`, `48x48`, and `128x128`.

- [ ] **Step 3: Register `"icons"` in `manifest.json` and commit**
  `git add scripts/generate-icons.mjs icons/ manifest.json && git commit -m "feat: add 16/48/128 PNG extension icons"`

---

### Task 3.2: Ephemeral Service Worker for Toolbar Badge (`background.js`)

**Files:**
- Create: `background.js`
- Modify: `manifest.json`

**Interfaces:**
- Consumes: `chrome.storage.local`, `chrome.storage.onChanged`, `chrome.action.setBadgeText`, `chrome.action.setBadgeBackgroundColor`.

- [ ] **Step 1: Implement `background.js`**
  - Define `async function renderBadge(enabled)`: sets badge text to `'ON'` (`#1F6FEB`) or `'OFF'` (`#6E7681`).
  - Define `async function syncBadgeFromStorage()`: reads `{ enabled = true }` from `chrome.storage.local` and calls `renderBadge(enabled)`.
  - Hook `chrome.runtime.onInstalled` (seed defaults if missing + `syncBadgeFromStorage`), `chrome.runtime.onStartup` (`syncBadgeFromStorage`), and `chrome.storage.onChanged` (update badge when `changes.enabled` changes).
  - Keep zero mutable global state (MV3 service worker restarts cleanly at any time).

- [ ] **Step 2: Wire `background` and `action` in `manifest.json`**
  Add `"background": { "service_worker": "background.js" }` and `"action": { "default_title": "LuotHo — TikTok Auto Next", "default_icon": { "16": "icons/icon-16.png", "48": "icons/icon-48.png", "128": "icons/icon-128.png" }, "default_popup": "popup/popup.html" }`.

- [ ] **Step 3: Verify syntax & commit**
  Run: `node --check background.js; node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"`
  `git add background.js manifest.json && git commit -m "feat: sync toolbar badge from chrome.storage in MV3 service worker"`

---

### Task 3.3: Minimal Dark-Mode Popup UI (`popup/`)

**Files:**
- Create: `popup/popup.html`
- Create: `popup/popup.css`
- Create: `popup/popup.js`
- Modify: `manifest.json` (version `1.3.0`)
- Modify: `doc/TINH_NANG.md`, `doc/CONG_NGHE.md`, `CHANGELOG.md`

**Interfaces:**
- Consumes: `lib/settings.js` (`DEFAULT_SETTINGS`, `sanitizeSettings`), `chrome.storage.local`, `chrome.storage.onChanged`.

- [ ] **Step 1: Build `popup/popup.html` and `popup/popup.css`**
  - Width `280px`, dark palette matching `#0D1117` / `#161B22` / `#E6EDF3` (high contrast >= 4.5:1), 8px spacing scale, keyboard-accessible native `<input type="checkbox" role="switch">` toggles:
    1. Auto-Next (`enabled`)
    2. Keep playing in background (`keepAlive`)
    3. Shuffle collection (`shuffle` — disabled with "(Phase 4)" or enabled once Phase 4 lands; better: hide Shuffle toggle until Phase 4 to avoid shipping a dead switch per `ponytail`!)
  - Footer showing shortcut hint (`Alt+N`) and current version read via `chrome.runtime.getManifest().version`.
  - Load `<script src="../lib/settings.js"></script>` and `<script src="popup.js"></script>` externally (strict MV3 CSP).

- [ ] **Step 2: Implement `popup/popup.js`**
  - On `DOMContentLoaded`: load sanitized settings from `chrome.storage.local` and render toggle states.
  - On checkbox `change`: persist `{ [key]: checkbox.checked }` to `chrome.storage.local`.
  - Subscribe to `chrome.storage.onChanged` so pressing `Alt+N` updates an open popup live.

- [ ] **Step 3: Live verification in Chrome**
  - Reload unpacked extension, click toolbar icon, verify zero CSP errors in popup DevTools console, toggle Auto-Next & Keep-Alive, verify badge updates (`ON`/`OFF`) and live TikTok tab reacts immediately.

- [ ] **Step 4: Update docs + `CHANGELOG.md` (`1.3.0`) and commit**
  `git add popup/ manifest.json doc/TINH_NANG.md doc/CONG_NGHE.md CHANGELOG.md && git commit -m "feat: add minimal dark toolbar popup for toggling extension settings"`

---

## Phase 4 — Collection Shuffle Mode (`v1.4.0`)

**Phase Objective:** Support non-repeating randomized playback order inside TikTok Collections, with automatic fallback to sequential advance on non-Collection pages.

### Task 4.1: Pure Non-Repeating Shuffle Engine (`lib/shuffle.js`)

**Files:**
- Create: `lib/shuffle.js`
- Test: `tests/shuffle.test.mjs`

**Interfaces:**
- Produces (`globalThis.__LUOTHO_SHUFFLE__` & `module.exports`):
  - `createShufflePlanner({ rng = Math.random } = {}) -> { pickNext(itemIds: string[], currentId: string | null): string | null, reset(): void }`

- [ ] **Step 1: Write failing tests in `tests/shuffle.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import shuffle from '../lib/shuffle.js';

test('pickNext visits every other item once before repeating', () => {
  const planner = shuffle.createShufflePlanner({ rng: () => 0 });
  const ids = ['v1', 'v2', 'v3', 'v4'];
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
});

test('pickNext reshuffles without immediate repeat when bag exhausts', () => {
  const planner = shuffle.createShufflePlanner({ rng: () => 0 });
  const ids = ['v1', 'v2'];
  assert.equal(planner.pickNext(ids, 'v1'), 'v2');
  assert.equal(planner.pickNext(ids, 'v2'), 'v1');
});
```

- [ ] **Step 2: Run test to verify failure**
  Run: `node --test tests/shuffle.test.mjs`
  Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `lib/shuffle.js`**
  Maintain a `visited` `Set` keyed to the current collection; filter `itemIds` excluding `visited` and `currentId`; when empty, clear `visited`, keep `currentId` excluded if `uniqueIds.length > 1`, pick index `Math.floor(rng() * candidates.length)`, record in `visited`, and return.

- [ ] **Step 4: Run all tests**
  Run: `node --test`
  Expected: All suites PASS.

- [ ] **Step 5: Commit**
  `git add lib/shuffle.js tests/shuffle.test.mjs && git commit -m "feat: add non-repeating shuffle planner with unit tests"`

---

### Task 4.2: Live TikTok Collection DOM Discovery & Shuffle Integration

**Files:**
- Modify: `content.js`
- Modify: `manifest.json` (add `lib/shuffle.js` to `MAIN` scripts, version `1.4.0`)
- Modify: `popup/popup.html`, `popup/popup.js` (expose Shuffle toggle now that implementation exists)
- Modify: `doc/TINH_NANG.md`, `doc/CONG_NGHE.md`, `CHANGELOG.md`

**Skills:** `browser-testing-with-devtools`, `chrome-extensions`, `ponytail`

- [ ] **Step 1: Inspect live TikTok Collection DOM structure**
  In Chrome DevTools on a TikTok Collection page, verify how video items/links (`/video/<id>`) are rendered in the Collection grid and whether clicking a target anchor opens that video smoothly without full page reload. Document verified selector in `doc/CONG_NGHE.md`.

- [ ] **Step 2: Integrate `lib/shuffle.js` in `content.js`**
  - When `state.shuffle === true`, collect unique loaded Collection video items + active video ID from URL/DOM.
  - Call `planner.pickNext(ids, currentId)`; if a target item exists, activate/click it; otherwise fall back silently to sequential `next()`.
  - Reset planner when collection URL/pathname changes (watch `popstate` + lightweight pathname comparison on advance).

- [ ] **Step 3: Add Shuffle toggle to `popup/popup.html` and `popup/popup.js`**
  Bind checkbox `#toggle-shuffle` to `state.shuffle` in `chrome.storage.local`.

- [ ] **Step 4: Run verification suite + live TikTok Collection shuffle test**
  Run: `node --check lib/shuffle.js; node --check content.js; node --check popup/popup.js; node --test`
  Live test: enable Shuffle in popup, verify non-repeating jumps across >= 4 videos in a Collection, and verify graceful fallback on For You feed.

- [ ] **Step 5: Update docs + `CHANGELOG.md` (`1.4.0`) and commit**
  `git add manifest.json content.js popup/ doc/TINH_NANG.md doc/CONG_NGHE.md CHANGELOG.md && git commit -m "feat: add collection shuffle mode with sequential fallback"`

---

## Phase 5 — Security Audit, Packaging & Release (`v2.0.0`)

**Phase Objective:** Pass full code-quality and security gates, automate clean release zip generation, prepare Chrome Web Store compliance docs, and cut `v2.0.0`.

### Task 5.1: Multi-Axis Code Review & Security Hardening

**Files:**
- Audit all runtime files: `manifest.json`, `background.js`, `bridge.js`, `content.js`, `lib/*.js`, `popup/*`

**Skills:** `code-review-and-quality`, `security-and-hardening`, `chrome-extensions`

- [ ] **Step 1: Run security and MV3 checklist**
  - Verify `manifest.json` requests ONLY `["storage"]` and matches ONLY `https://*.tiktok.com/*`.
  - Grep runtime files for `eval`, `new Function`, `innerHTML`, `outerHTML`, `fetch(`, `XMLHttpRequest`, `WebSocket`: confirm zero matches.
  - Verify every `postMessage` listener validates `event.source === window`, `event.origin === location.origin`, and `isValidBridgeMessage`.
  - Verify all icon paths in `manifest.json` exist with exact PNG dimensions.

- [ ] **Step 2: Fix any findings, re-run `node --test`, and commit fixes separately**

---

### Task 5.2: Reproducible Release Packaging Script (`scripts/pack.mjs`)

**Files:**
- Create: `scripts/pack.mjs`

- [ ] **Step 1: Implement `scripts/pack.mjs`**
  Read `version` from `manifest.json`, validate all manifest-referenced files exist on disk, and pack ONLY runtime files (`manifest.json`, `background.js`, `bridge.js`, `content.js`, `lib/`, `popup/`, `icons/`) into `dist/luot-ho-v<version>.zip` (excluding `.agents/`, `.git/`, `doc/`, `tests/`, `scripts/`, `assets/`, `RECOMMENDED_SKILLS.md`).

- [ ] **Step 2: Run packer and inspect zip contents**
  Run: `node scripts/pack.mjs`
  Verify `dist/luot-ho-v*.zip` loads cleanly via `chrome://extensions` after extraction with zero console warnings.

- [ ] **Step 3: Commit**
  `git add scripts/pack.mjs && git commit -m "chore: add reproducible extension release packaging script"`

---

### Task 5.3: Privacy Policy, Final Docs Sync & `v2.0.0` Release Tag

**Files:**
- Create: `doc/PRIVACY.md`
- Modify: `manifest.json` (version `2.0.0`)
- Modify: `README.md`, `doc/README.md`, `doc/TINH_NANG.md`, `doc/CONG_NGHE.md`, `CHANGELOG.md`

**Skills:** `chrome-extensions` (CWS publishing), `git-workflow-and-versioning`, `verification-before-completion`

- [ ] **Step 1: Write `doc/PRIVACY.md`**
  Document zero data collection, local-only `chrome.storage.local` usage for user preferences (`enabled`, `keepAlive`, `shuffle`), and permission justification (`storage` + `https://*.tiktok.com/*`) ready for Chrome Web Store review.

- [ ] **Step 2: Final verification gate**
  Run:
  ```bash
  node --test
  node --check background.js
  node --check bridge.js
  node --check content.js
  node --check popup/popup.js
  node scripts/pack.mjs
  ```
  Expected: All exit 0 with zero failures.

- [ ] **Step 3: Finalize `CHANGELOG.md` (`2.0.0`), sync bilingual `README.md`, commit, and tag**
  ```bash
  git add manifest.json README.md CHANGELOG.md doc/
  git commit -m "chore(release): prepare v2.0.0"
  git tag -a v2.0.0 -m "Release v2.0.0"
  ```

