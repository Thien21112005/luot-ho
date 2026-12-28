# Tính năng

| Tính năng | Mô tả |
|---|---|
| Không tự dừng khi chuyển tab | Làm trang tưởng tab vẫn đang hiển thị |
| Tự lướt | Video gần hết (còn dưới 0,4 giây) thì qua video kế |
| Bật/tắt tự lướt | Bấm **Alt+N** trên trang TikTok hoặc bật/tắt trong popup thanh công cụ, tự lưu vào `chrome.storage.local` và đồng bộ qua các tab TikTok |
| Nhớ trạng thái | Giữ nguyên cấu hình `enabled`, `keepAlive`, `shuffle` sau khi F5 hoặc mở tab mới |
| Giao diện popup & badge | Popup tối gọn gàng điều khiển **Auto-Next**, **Background Keep-Alive**, và **Shuffle Collection**, kèm badge `ON`/`OFF` trên thanh công cụ |
| Phát ngẫu nhiên (Shuffle) | Chọn video kế tiếp không lặp lại trong Bộ sưu tập đang tải; tự động quay về chế độ chuyển tuần tự nếu danh sách có dưới 2 video |

## Giới hạn
- TikTok đổi giao diện có thể làm nút chuyển video hoặc liên kết `/video/` trong bộ sưu tập thay đổi.
- Chỉ chạy trên trình duyệt Chromium máy tính, không chạy trên app điện thoại.
