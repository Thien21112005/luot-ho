# Công nghệ

- **JavaScript thuần**, không thư viện, không cần build.
- **Chrome Extension Manifest V3**, gồm `manifest.json` và `content.js`.
- **Content script** khai báo với `"world": "MAIN"` để chạy chung môi trường JavaScript của trang, và `"run_at": "document_start"` để chạy sớm khi DOM còn đang tải.

## Cách hoạt động
1. Ghi đè `document.hidden` và `document.visibilityState`, chặn sự kiện `visibilitychange`.
2. Nghe `timeupdate` (ở pha capture) của video đang phát.
3. Gần hết video thì bấm nút `button[data-e2e="arrow-right"]`; không thấy nút thì giả lập phím mũi tên xuống.
4. Chờ ít nhất 2 giây giữa hai lần chuyển để không nhảy đúp.

## Điểm dễ hỏng
Selector `data-e2e` và việc TikTok có nhận phím giả lập hay không đều **chưa được kiểm chứng**.

## Quyền riêng tư
Code không gửi dữ liệu đi đâu và không lưu gì. Chỉ chạy trên `tiktok.com`.

Tham khảo: https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts
