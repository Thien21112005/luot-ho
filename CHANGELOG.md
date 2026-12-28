# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-12-28

### Added
- Zero-dependency release packager (`scripts/pack.mjs`) outputting clean runtime-only archives into `dist/luot-ho-v<version>.zip`.
- Chrome Web Store privacy policy and minimal permission justifications (`doc/PRIVACY.md`).

### Changed
- Finalized `v2.0.0` Manifest V3 release across bilingual `README.md`, vector architecture diagrams (`assets/banner.svg`, `assets/flow.svg`), and project documentation.
- Completed 5-axis code quality and security audit (zero unsafe sinks, zero external network calls, minimal `storage` permission only).

## [1.4.0] - 2026-12-28

### Added
- Non-repeating collection shuffle engine (`lib/shuffle.js`) with URL video ID extraction and 5 unit tests (`tests/shuffle.test.mjs`).
- Shuffle Collection toggle in `popup/` synced via `chrome.storage.local`.
- Automatic fallback to sequential next when fewer than 2 collection video links are available.

## [1.3.0] - 2026-12-28

### Added
- Brand logo (`assets/logo.svg`, `assets/logo.png`) and reproducible zero-dependency PNG generator (`scripts/generate-icons.mjs`) producing exact `16x16`, `48x48`, and `128x128` extension icons in `icons/`.
- Ephemeral MV3 service worker (`background.js`) synchronizing toolbar badge (`ON` / `OFF`) from `chrome.storage.local`.
- Minimal dark-mode toolbar popup (`popup/popup.html`, `popup/popup.css`, `popup/popup.js`) with live Auto-Next and Background Keep-Alive switches.

## [1.2.0] - 2026-12-28

### Added
- Settings schema sanitizer and strict `window.postMessage` validator (`lib/settings.js`) with unit tests (`tests/settings.test.mjs`).
- `ISOLATED`-world storage bridge (`bridge.js`) synchronizing `chrome.storage.local` across reloads and multiple TikTok tabs.
- Minimal `"storage"` permission in `manifest.json`.

### Changed
- `Alt+N` toggle in `content.js` now persists state through `bridge.js` and syncs live across open TikTok tabs.
- Visibility keep-alive guard respects the persisted `keepAlive` setting.

## [1.1.0] - 2026-12-28

### Added
- Pure testable auto-next logic module (`lib/auto-next-logic.js`) with Node built-in unit tests (`tests/auto-next-logic.test.mjs`).
- Multi-selector fallback chain (`arrow-right`, `browse-video-next`, `aria-label="Go to next video"`) skipping disabled controls.
- Editable-target guard so `Alt+N` does not hijack typing in TikTok search or comment inputs.
- Extension description field in `manifest.json`.

### Fixed
- Guarded `timeupdate` against non-video elements, `NaN`, `Infinity` (live streams), and ultra-short clips (`< 0.5s`).
- Made `document.hidden` / `document.visibilityState` overrides `configurable: true` with safe `try/catch` and native descriptor fallback.
- Widened default advance lead window from `0.4s` to `0.6s` to tolerate Chrome background-tab `timeupdate` throttling.

## [1.0.0] - 2026-12-28

### Added
- Initial Manifest V3 Chrome Extension (`manifest.json`, `content.js`) scoped to `https://*.tiktok.com/*`.
- Background playback keep-alive by overriding `document.hidden`, `document.visibilityState`, and stopping `visibilitychange` propagation in `MAIN` world at `document_start`.
- Automatic advance near video completion (`duration - currentTime < 0.4s`) with a 2-second cooldown via `button[data-e2e="arrow-right"]` click and `ArrowDown` keyboard fallback.
- `Alt+N` keyboard shortcut to toggle auto-advance on or off with console status logging.

