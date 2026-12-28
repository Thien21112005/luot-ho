# Privacy Policy — LuotHo (TikTok Auto Next)

Effective date: 2026-12-28

## Data Collection

**LuotHo does not collect, transmit, sell, or share any personal or browsing data.**

- Zero external network requests.
- Zero analytics, telemetry, crash reporting, or tracking pixels.
- Zero remote code execution.

## Local Storage

LuotHo uses Chrome's built-in `chrome.storage.local` API strictly on your own device to remember your extension preferences:

- `enabled` (boolean): Auto-Next toggle state.
- `keepAlive` (boolean): Background tab keep-alive toggle state.
- `shuffle` (boolean): Collection shuffle toggle state.
- `leadSeconds` / `cooldownMs` (numbers): Playback advance timing parameters.

This data never leaves your browser profile and is deleted automatically if you uninstall the extension.

## Chrome Web Store Permission Justifications

| Permission / Host | Purpose |
|---|---|
| `storage` | Persists the user's on/off preferences (`enabled`, `keepAlive`, `shuffle`) across page reloads and synchronizes state between the toolbar popup, badge service worker, and open TikTok tabs. |
| `https://*.tiktok.com/*` | Scopes content scripts exclusively to TikTok web pages so background visibility keep-alive and automatic video advance run only where needed. |

## Contact

For questions or bug reports, open an issue at https://github.com/Thien21112005/luot-ho/issues.
