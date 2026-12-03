# Triển khai lên Cloudflare

Ứng dụng là các file tĩnh nằm trong thư mục `app/`, không có bước build.

## Cấu hình
- Dự án Cloudflare (Workers & Pages) tên `french-a1`, kết nối repo GitHub `khoinguyen131099-debug/french-a1`.
- File `wrangler.jsonc` ở thư mục gốc chỉ cho Cloudflare biết thư mục chứa trang web là `./app`.
- Build command: để trống. Deploy command: `npx wrangler deploy`. Root directory: `/`.
- Production branch: `claude/check-french-a1-repo-p1gt0j`. Mỗi commit mới lên nhánh này sẽ tự triển khai lại.

## Lưu ý
- Tiến độ học lưu trong trình duyệt theo từng địa chỉ web. Đổi địa chỉ thì không có tiến độ cũ; dùng sao lưu/nhập trong Cài đặt để chuyển.
- Nếu build lỗi "Could not detect a directory containing static files": kiểm tra `wrangler.jsonc` có trên nhánh đang triển khai.
