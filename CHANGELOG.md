# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Repository scaffolding, bilingual documentation, project roadmap, and phased implementation plan.

## [1.0.0] - 2026-12-28

### Added
- Initial Manifest V3 Chrome Extension (`manifest.json`, `content.js`) scoped to `https://*.tiktok.com/*`.
- Background playback keep-alive by overriding `document.hidden`, `document.visibilityState`, and stopping `visibilitychange` propagation in `MAIN` world at `document_start`.
- Automatic advance near video completion (`duration - currentTime < 0.4s`) with a 2-second cooldown via `button[data-e2e="arrow-right"]` click and `ArrowDown` keyboard fallback.
- `Alt+N` keyboard shortcut to toggle auto-advance on or off with console status logging.

