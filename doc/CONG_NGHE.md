# Công nghệ

- **JavaScript thuần**, không thư viện, không cần build.
- **Chrome Extension Manifest V3**, gồm `manifest.json`, `background.js` (service worker), `content.js` (`world: "MAIN"`), `bridge.js` (`world: "ISOLATED"`), `popup/` (CSP-safe UI), và module thuần trong `lib/`.
- **Service Worker & Popup:** `background.js` không giữ state trong RAM; mọi sự kiện `onInstalled` / `onStartup` / `storage.onChanged` đều đọc trực tiếp từ `chrome.storage.local` để đồng bộ badge `ON`/`OFF`. `popup/` dùng script tách file ngoài chuẩn MV3 CSP.
- **Cầu nối `MAIN` ↔ `ISOLATED`:** `bridge.js` đọc/ghi `chrome.storage.local` và trao đổi qua `window.postMessage` (kênh `luotho:v1`), kiểm tra chặt `event.source === window`, `event.origin === location.origin` và schema whitelist trong `lib/settings.js`.

## Cách hoạt động
1. Ghi đè `document.hidden` và `document.visibilityState` với `configurable: true` (kèm fallback descriptor gốc) và chặn `visibilitychange` / `webkitvisibilitychange` ở pha capture.
2. Tách logic quyết định sang `lib/auto-next-logic.js` (`shouldAdvance`, `isEditableTarget`, `findNextButton`) và kiểm thử bằng `node --test`.
3. Nghe `timeupdate` (ở pha capture, chỉ nhận `HTMLVideoElement`, bỏ qua `NaN`/`Infinity` và clip `< 0.5s`).
4. Gần hết video (còn dưới `0.6s`) thì duyệt chuỗi selector nút kế tiếp còn khả dụng (`button[data-e2e="arrow-right"]`, `button[data-e2e="browse-video-next"]`, `button[aria-label="Go to next video"]`); không thấy nút thì giả lập phím mũi tên xuống.
5. Chờ ít nhất 2 giây giữa hai lần chuyển để không nhảy đúp và bỏ qua phím tắt `Alt+N` khi đang gõ trong ô nhập liệu.

## Điểm dễ hỏng
Selector `data-e2e` / `aria-label` và việc TikTok có nhận phím giả lập hay không vẫn cần kiểm chứng trực tiếp trên phiên đăng nhập TikTok thực tế khi TikTok đổi DOM.

## Quyền riêng tư
Code không gửi dữ liệu đi đâu và không lưu gì. Chỉ chạy trên `tiktok.com`.

Tham khảo: https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts
