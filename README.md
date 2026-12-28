<p align="center">
  <img src="assets/banner.svg" alt="LuotHo — TikTok background playback and auto-next Chrome Extension" width="960" />
</p>

<p align="center">
  <a href="#english">English</a>
  &nbsp;&middot;&nbsp;
  <a href="#tieng-viet">Tieng Viet</a>
  &nbsp;&middot;&nbsp;
  <a href="doc/ROADMAP_AND_PLAN.md">Roadmap &amp; Plan</a>
  &nbsp;&middot;&nbsp;
  <a href="CHANGELOG.md">Changelog</a>
  &nbsp;&middot;&nbsp;
  <a href="LICENSE">MIT License</a>
</p>

---

<a id="english"></a>

## English

**LuotHo** (`TikTok Auto Next`) is a minimal Chrome Extension (Manifest V3) built in pure Vanilla JavaScript with zero external dependencies and no build step. It keeps TikTok playing when you switch to another tab and automatically advances to the next video near the end of playback.

### Status

`v1.0.0` — Baseline implementation (`manifest.json` and `content.js`). Syntax-verified; live selector and keyboard-fallback behavior on production TikTok is scheduled for verification in Phase 1 of the [Roadmap & Implementation Plan](doc/ROADMAP_AND_PLAN.md).

### Features

| Capability | Behavior |
|---|---|
| Background playback keep-alive | Overrides `document.hidden` and `document.visibilityState` and intercepts `visibilitychange` at `document_start` so switching tabs does not pause TikTok |
| Automatic video advance | Watches captured `timeupdate` events and advances when remaining duration drops below `0.4s` (TikTok loops videos instead of firing `ended`) |
| Double-skip protection | Enforces a `2000ms` cooldown between consecutive advances |
| Keyboard toggle | Press `Alt+N` on a TikTok tab to toggle auto-advance on or off (logs status to DevTools Console) |

### Architecture

<p align="center">
  <img src="assets/flow.svg" alt="LuotHo runtime pipeline" width="960" />
</p>

- **Manifest:** `manifest.json` (Manifest V3), matched strictly to `https://*.tiktok.com/*`.
- **Execution context:** `"world": "MAIN"` with `"run_at": "document_start"` so visibility guards attach before TikTok's page scripts initialize.
- **Advance strategy:** Clicks `button[data-e2e="arrow-right"]` when present (collection viewer modal); falls back to dispatching a bubbling `ArrowDown` `KeyboardEvent` on `document.body`.

### Installation (Unpacked)

1. Clone this repository or download the source archive:
   ```bash
   git clone https://github.com/Thien21112005/luot-ho.git
   ```
2. Open `chrome://extensions` in Chrome or any Chromium-based browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `luot-ho` directory.
5. Open or reload `https://www.tiktok.com`, open a **Collection**, and start the first video.

### Usage

- Leave the TikTok tab open and switch to your work tab; playback continues and advances automatically.
- Press `Alt+N` inside the TikTok tab to pause or resume auto-advance.

### Current Limitations

- `Alt+N` toggles auto-advance only; background visibility keep-alive stays active.
- Reloading the tab resets auto-advance back to enabled (persistent storage is planned for Phase 2).
- TikTok DOM updates may break `button[data-e2e="arrow-right"]` or ignore synthetic keyboard events.
- Desktop Chromium browsers only; does not run on mobile apps.

### Privacy & Permissions

- **Zero network calls:** No telemetry, no analytics, no remote endpoints.
- **Zero persistence in v1.0.0:** Nothing is stored locally or synced.
- **Host scope:** Runs exclusively on `https://*.tiktok.com/*`.

### Repository Layout

```text
luot-ho/
├── manifest.json                 # Chrome Extension Manifest V3 definition
├── content.js                    # MAIN-world keep-alive and auto-next script
├── assets/                       # Vector graphics for documentation
├── doc/                          # Feature notes, technical notes, roadmap and plan
├── CHANGELOG.md                  # Release history (Keep a Changelog)
└── LICENSE                       # MIT License
```

### Roadmap

Planned milestones through full product completion (live verification, `MAIN`/`ISOLATED` bridge, `chrome.storage` persistence, toolbar popup & badge, shuffle mode, packaging, and Chrome Web Store readiness) are detailed in [doc/ROADMAP_AND_PLAN.md](doc/ROADMAP_AND_PLAN.md).

### Disclaimer

Independent personal project. Not affiliated with, endorsed by, or connected to TikTok or ByteDance.

---

<a id="tieng-viet"></a>

## Tiếng Việt

**LướtHộ** (`TikTok Auto Next`) là Chrome Extension (Manifest V3) tối giản viết bằng JavaScript thuần, không thư viện ngoài, không cần bước build. Extension giữ TikTok tiếp tục phát khi bạn chuyển sang tab khác và tự chuyển sang video kế tiếp khi video hiện tại sắp hết.

### Trạng thái

`v1.0.0` — Bản nền (`manifest.json` và `content.js`). Đã kiểm tra cú pháp; bước kiểm chứng thực tế selector và phím giả lập trên TikTok production nằm ở Giai đoạn 1 trong [Lộ trình & Kế hoạch triển khai](doc/ROADMAP_AND_PLAN.md).

### Tính năng

| Tính năng | Hoạt động |
|---|---|
| Không tự dừng khi chuyển tab | Ghi đè `document.hidden`, `document.visibilityState` và chặn `visibilitychange` ở `document_start` để chuyển tab không bị dừng phát |
| Tự chuyển video | Nghe sự kiện `timeupdate` ở pha capture và tự lướt khi thời lượng còn lại dưới `0.4s` (TikTok lặp video nên không phát sinh sự kiện `ended`) |
| Chống nhảy đúp | Khóa cooldown `2000ms` giữa hai lần chuyển liên tiếp |
| Phím tắt bật/tắt | Nhấn `Alt+N` trên tab TikTok để bật hoặc tắt tự lướt (in trạng thái ra DevTools Console) |

### Kiến trúc hoạt động

- **Manifest:** `manifest.json` (Manifest V3), giới hạn phạm vi chạy duy nhất trên `https://*.tiktok.com/*`.
- **Môi trường chạy:** `"world": "MAIN"` cùng `"run_at": "document_start"` để gắn lớp giữ trạng thái hiển thị trước khi script của TikTok khởi tạo.
- **Cơ chế chuyển bài:** Bấm `button[data-e2e="arrow-right"]` nếu tìm thấy (khung xem video trong Bộ sưu tập); nếu không thấy thì phát `KeyboardEvent` phím `ArrowDown` trên `document.body`.

### Cài đặt (Load unpacked)

1. Clone repository hoặc tải mã nguồn về máy:
   ```bash
   git clone https://github.com/Thien21112005/luot-ho.git
   ```
2. Mở `chrome://extensions` trên Chrome hoặc trình duyệt nhân Chromium.
3. Bật **Developer mode** ở góc trên bên phải.
4. Chọn **Load unpacked** và trỏ tới thư mục `luot-ho`.
5. Mở hoặc tải lại `https://www.tiktok.com`, vào **Bộ sưu tập** và phát video đầu tiên.

### Cách dùng

- Để tab TikTok chạy và chuyển sang tab làm việc khác; video sẽ phát liên tục và tự chuyển bài.
- Nhấn `Alt+N` trên tab TikTok để tắt hoặc bật lại chế độ tự lướt.

### Giới hạn hiện tại

- `Alt+N` chỉ bật/tắt tự lướt; phần chống dừng khi chuyển tab vẫn chạy.
- Tải lại trang (`F5`) sẽ đưa tự lướt về trạng thái bật (lưu trạng thái bền vững bằng `chrome.storage` nằm ở Giai đoạn 2).
- TikTok cập nhật giao diện có thể làm đổi selector `button[data-e2e="arrow-right"]` hoặc từ chối phím giả lập.
- Chỉ hỗ trợ trình duyệt Chromium trên máy tính, không chạy trên ứng dụng điện thoại.

### Quyền riêng tư

- **Không gọi mạng:** Không thu thập dữ liệu, không analytics, không gửi thông tin ra ngoài.
- **Không lưu dữ liệu ở v1.0.0:** Không ghi cookie hay dữ liệu cục bộ.
- **Phạm vi tối thiểu:** Chỉ hoạt động trên `https://*.tiktok.com/*`.

### Tài liệu & Lộ trình

- [Mô tả tính năng](doc/TINH_NANG.md)
- [Ghi chú kỹ thuật](doc/CONG_NGHE.md)
- [Lộ trình & Kế hoạch triển khai đầy đủ](doc/ROADMAP_AND_PLAN.md)
- [Lịch sử phiên bản](CHANGELOG.md)

### Tuyên bố miễn trừ

Dự án cá nhân độc lập, không liên kết hoặc đại diện cho TikTok hay ByteDance.

---

Released under the [MIT License](LICENSE).

