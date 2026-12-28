# LướtHộ

Extension Manifest V3 viết bằng JavaScript thuần cho TikTok trên trình duyệt máy tính: nghe Bộ sưu tập khi chuyển sang tab làm việc khác, tự chuyển video, nhớ trạng thái qua `chrome.storage.local`, giao diện popup tối giản và chế độ phát ngẫu nhiên không lặp.

## Cài đặt
1. Chạy `node scripts/pack.mjs` để tạo `dist/luot-ho-v2.0.0.zip` (hoặc dùng trực tiếp thư mục repo).
2. Mở `chrome://extensions`, bật **Developer mode**.
3. Bấm **Load unpacked**, chọn thư mục extension.
4. F5 TikTok, mở **Bộ sưu tập**, bấm vào video đầu tiên.

## Tài liệu
- [Tính năng](TINH_NANG.md)
- [Công nghệ](CONG_NGHE.md)
- [Quyền riêng tư](PRIVACY.md)
- [Lộ trình & Kế hoạch triển khai](ROADMAP_AND_PLAN.md)

## Trạng thái
Bản `v2.0.0`: hoàn thiện đầy đủ kiến trúc MV3, 15 unit test tự động (`node --test`), bộ icon PNG 16/48/128 và script đóng gói phát hành. Selector DOM và phím giả lập nên được kiểm tra lại trên phiên TikTok đang đăng nhập khi TikTok cập nhật giao diện.

Dự án cá nhân, không liên kết với TikTok.
