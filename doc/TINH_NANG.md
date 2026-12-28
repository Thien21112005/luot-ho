# Tính năng

| Tính năng | Mô tả |
|---|---|
| Không tự dừng khi chuyển tab | Làm trang tưởng tab vẫn đang hiển thị |
| Tự lướt | Video gần hết (còn dưới 0,4 giây) thì qua video kế |
| Bật/tắt tự lướt | Bấm **Alt+N** trên trang TikTok, tự lưu vào `chrome.storage.local` và đồng bộ qua các tab TikTok |
| Nhớ trạng thái | Giữ nguyên cấu hình `enabled`, `keepAlive`, `shuffle` sau khi F5 hoặc mở tab mới |

## Giới hạn
- Alt+N chỉ tắt tự lướt, phần chống dừng khi chuyển tab điều khiển độc lập qua cấu hình `keepAlive`.
- TikTok đổi giao diện có thể làm nút chuyển video không còn được nhận ra.
- Không chạy trên app điện thoại.

## Ý tưởng sau này (đang triển khai)
- Nút bật/tắt trên thanh công cụ (Phase 3).
- Phát ngẫu nhiên bộ sưu tập (Phase 4).
