<p align="center">
  <img src="assets/banner.svg" alt="LuotHo — TikTok background playback, auto-next, and collection shuffle Chrome Extension" width="960" />
</p>

<p align="center">
  <a href="#english">English</a>
  &nbsp;&middot;&nbsp;
  <a href="#tieng-viet">Tieng Viet</a>
  &nbsp;&middot;&nbsp;
  <a href="doc/ROADMAP_AND_PLAN.md">Roadmap &amp; Plan</a>
  &nbsp;&middot;&nbsp;
  <a href="doc/PRIVACY.md">Privacy</a>
  &nbsp;&middot;&nbsp;
  <a href="CHANGELOG.md">Changelog</a>
  &nbsp;&middot;&nbsp;
  <a href="LICENSE">MIT License</a>
</p>

---

<a id="english"></a>

## English

**LuotHo** (`TikTok Auto Next`) is a zero-dependency Chrome Extension (Manifest V3) written in pure Vanilla JavaScript, HTML, and CSS with no build step. It keeps TikTok playing in background tabs, automatically advances to the next video near playback completion, persists settings across reloads and tabs, and supports non-repeating shuffle playback in Collections.

### Release

`v2.0.0` — Complete MV3 architecture with `MAIN` / `ISOLATED` storage bridge, ephemeral badge service worker, dark toolbar popup, non-repeating Collection shuffle, 15 built-in Node unit tests (`node --test`), and reproducible release zip packaging (`scripts/pack.mjs`).

### Features

| Capability | Behavior |
|---|---|
| Background playback keep-alive | Configurable `document.hidden` / `document.visibilityState` guard and `visibilitychange` capture block so switching tabs does not pause playback |
| Automatic video advance | Watches `HTMLVideoElement` `timeupdate` events and advances within a `0.6s` lead window (ignoring `NaN`, `Infinity` live streams, and clips `< 0.5s`) |
| Multi-selector fallback | Tries enabled controls in order (`arrow-right`, `browse-video-next`, `aria-label="Go to next video"`), falling back to `ArrowDown` |
| Collection shuffle mode | Non-repeating shuffle bag over loaded Collection `/video/` links with automatic sequential fallback outside Collections |
| Persistent settings & toolbar UI | Dark compact popup (`Auto-Next`, `Background Keep-Alive`, `Shuffle Collection`), live `ON`/`OFF` toolbar badge, and cross-tab sync via `chrome.storage.local` |
| Input-safe keyboard shortcut | Press `Alt+N` on any TikTok tab to toggle auto-next (automatically ignored while typing in search or comment inputs) |

### Architecture

<p align="center">
  <img src="assets/flow.svg" alt="LuotHo v2.0.0 MV3 architecture" width="960" />
</p>

- **Manifest V3 (`manifest.json`):** Scoped exclusively to `https://*.tiktok.com/*` with minimal `"storage"` permission only.
- **`MAIN` world (`content.js`, `lib/*.js`):** Attaches visibility guards at `document_start`, evaluates playback advance rules, and executes shuffle/next navigation.
- **`ISOLATED` world (`bridge.js`):** Synchronizes `chrome.storage.local` with `content.js` over a strictly validated `window.postMessage` channel (`luotho:v1`) enforcing `event.source === window`, `event.origin === location.origin`, and a whitelisted schema.
- **Service worker (`background.js`) & Popup (`popup/`):** Ephemeral MV3 service worker renders the live `ON`/`OFF` badge from `chrome.storage.local`; CSP-compliant dark popup exposes all toggles.

### Installation (Unpacked)

1. Clone this repository:
   ```bash
   git clone https://github.com/Thien21112005/luot-ho.git
   ```
2. Open `chrome://extensions` in Chrome or any Chromium-based browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `luot-ho` directory.
5. Open or reload `https://www.tiktok.com`, open a **Collection**, and start playback.

### Development & Verification

Requires Node.js 18+ for unit tests and packaging (zero `npm install` needed):

```bash
# Run built-in unit tests
node --test

# Regenerate exact 16/48/128 PNG icons and 512px logo
node scripts/generate-icons.mjs

# Build clean runtime-only release zip into dist/
node scripts/pack.mjs
```

### Privacy & Permissions

- **Zero network calls:** No telemetry, no analytics, no remote servers.
- **Local preferences only:** `chrome.storage.local` stores toggle states on your device only.
- **Minimal scope:** Permission `storage` and host match `https://*.tiktok.com/*`. See [doc/PRIVACY.md](doc/PRIVACY.md).

### Repository Layout

```text
luot-ho/
├── manifest.json                 # Chrome Extension Manifest V3 manifest
├── background.js                 # Ephemeral service worker (ON/OFF badge sync)
├── bridge.js                     # ISOLATED-world storage bridge (luotho:v1)
├── content.js                    # MAIN-world keep-alive, auto-next, and shuffle
├── lib/                          # Pure testable modules (auto-next, settings, shuffle)
├── popup/                        # CSP-safe dark toolbar popup (HTML/CSS/JS)
├── icons/                        # Generated 16x16, 48x48, 128x128 PNG icons
├── tests/                        # Node built-in unit tests (node --test)
├── scripts/                      # Zero-dep icon generator and release zip packer
├── assets/                       # Brand logo (SVG/PNG) and architecture SVGs
├── doc/                          # Feature notes, tech notes, privacy policy, roadmap
├── CHANGELOG.md                  # Release history (Keep a Changelog)
└── LICENSE                       # MIT License
```

### Disclaimer

Independent personal project. Not affiliated with, endorsed by, or connected to TikTok or ByteDance.

---

<a id="tieng-viet"></a>

## Tiếng Việt

**LướtHộ** (`TikTok Auto Next`) là Chrome Extension (Manifest V3) viết bằng JavaScript, HTML và CSS thuần, không thư viện ngoài và không cần bước build. Extension giữ TikTok tiếp tục phát khi bạn chuyển sang tab khác, tự chuyển video khi sắp hết, lưu cấu hình bền vững giữa các lần F5/tab mới và hỗ trợ phát ngẫu nhiên không lặp trong Bộ sưu tập.

### Phiên bản

`v2.0.0` — Kiến trúc MV3 hoàn chỉnh gồm cầu nối `MAIN` / `ISOLATED`, service worker đồng bộ badge `ON`/`OFF`, popup tối gọn gàng, phát ngẫu nhiên không lặp cho Bộ sưu tập, 15 unit test chạy bằng `node --test` và script đóng gói bản phát hành (`scripts/pack.mjs`).

### Tính năng

| Tính năng | Hoạt động |
|---|---|
| Không tự dừng khi chuyển tab | Ghi đè `document.hidden`, `document.visibilityState` (bật/tắt độc lập qua `keepAlive`) và chặn `visibilitychange` ở pha capture |
| Tự chuyển video | Theo dõi `timeupdate` của `HTMLVideoElement` và tự lướt khi thời lượng còn lại dưới `0.6s` (bỏ qua `NaN`, livestream `Infinity` và video `< 0.5s`) |
| Chuỗi selector dự phòng | Thử tuần tự nút kế tiếp còn khả dụng (`arrow-right`, `browse-video-next`, `aria-label="Go to next video"`), dự phòng bằng phím `ArrowDown` |
| Phát ngẫu nhiên Bộ sưu tập | Chọn ngẫu nhiên không lặp lại trên danh sách liên kết `/video/` đã tải; tự quay về chuyển tuần tự khi ngoài Bộ sưu tập |
| Lưu cấu hình & giao diện popup | Popup dark-mode điều khiển **Auto-Next**, **Background Keep-Alive**, **Shuffle Collection**, đồng bộ badge `ON`/`OFF` và mọi tab TikTok qua `chrome.storage.local` |
| Phím tắt an toàn khi gõ | Nhấn `Alt+N` trên tab TikTok để bật/tắt tự lướt (tự bỏ qua khi đang gõ trong ô tìm kiếm hoặc bình luận) |

### Cài đặt (Load unpacked)

1. Clone repository:
   ```bash
   git clone https://github.com/Thien21112005/luot-ho.git
   ```
2. Mở `chrome://extensions` trên Chrome hoặc trình duyệt nhân Chromium.
3. Bật **Developer mode** ở góc trên bên phải.
4. Chọn **Load unpacked** và trỏ tới thư mục `luot-ho`.
5. Mở hoặc tải lại `https://www.tiktok.com`, vào **Bộ sưu tập** và phát video.

### Kiểm thử & Đóng gói

Yêu cầu Node.js 18+ (không cần `npm install`):

```bash
# Chạy toàn bộ unit test
node --test

# Sinh lại bộ icon PNG 16/48/128 và logo 512px
node scripts/generate-icons.mjs

# Đóng gói bản release zip sạch vào thư mục dist/
node scripts/pack.mjs
```

### Quyền riêng tư & Phạm vi

- **Không gọi mạng:** Không analytics, không telemetry, không máy chủ ngoài.
- **Chỉ lưu cục bộ:** `chrome.storage.local` chỉ lưu trạng thái công tắc trên máy của bạn.
- **Quyền tối thiểu:** Chỉ dùng `storage` và chạy trên `https://*.tiktok.com/*`. Xem chi tiết tại [doc/PRIVACY.md](doc/PRIVACY.md).

### Tài liệu

- [Mô tả tính năng](doc/TINH_NANG.md)
- [Ghi chú kỹ thuật](doc/CONG_NGHE.md)
- [Chính sách quyền riêng tư](doc/PRIVACY.md)
- [Lộ trình & Kế hoạch triển khai](doc/ROADMAP_AND_PLAN.md)
- [Lịch sử phiên bản](CHANGELOG.md)

### Tuyên bố miễn trừ

Dự án cá nhân độc lập, không liên kết hoặc đại diện cho TikTok hay ByteDance.

---

Released under the [MIT License](LICENSE).
