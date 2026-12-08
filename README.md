# FLYSTIC Web

FLYSTIC là website thu gom nhựa trong khuôn viên trường, do sinh viên Đại học Bách khoa Hà Nội (HUST) và Jeonbuk National University (JBNU) cùng phát triển. Sinh viên mang nhựa đã phân loại tới trạm, xác nhận giao dịch bằng mã QR và tích điểm để đổi quà hoặc đồng hành gây quỹ. Website mở trực tiếp trong trình duyệt trên máy tính hoặc điện thoại và hỗ trợ tiếng Việt, tiếng Anh và tiếng Hàn.

**Website** [yoha.io.vn](https://yoha.io.vn)

## Sử dụng website

| Khu vực | Tính năng |
| --- | --- |
| [Mascot FLYSTIC](https://yoha.io.vn/#mascots) | Gặp bốn bạn đồng hành và năm mascot phân loại nhựa. |
| [Thành Phố Xanh](https://yoha.io.vn/app/city) | Chọn và nuôi mascot, mở khóa trang phục, trồng cây và xây công trình. |
| [Chiến dịch](https://yoha.io.vn/app/campaign) | Tạo chiến dịch, thêm mascot, chụp hoặc tải ảnh tái chế và xem bảng xếp hạng. Có thể tham gia chiến dịch mẫu bằng mã `ECO-HUST` hoặc `GREEN-BK`. |
| [Đấu trường Mascot](https://yoha.io.vn/app/arena) | Đấu theo lượt với đối thủ mô phỏng, tích năng lượng và gọi mascot loại nhựa trợ giúp để nhận điểm hạng, XP và hạt xanh. |
| [Bản đồ công khai](https://yoha.io.vn/app/map) | Xem điểm thu gom và thông tin từng trạm. |
| Sinh viên | Đăng ký, đăng nhập, quét QR bằng camera hoặc ảnh, nhập mã thủ công, xem lịch sử, bảng xếp hạng và số điểm dành cho đổi quà hoặc gây quỹ. |
| [Nhận diện nhựa](https://yoha.io.vn/app/identify) | Sau khi đăng nhập sinh viên, chụp một vật phẩm hoặc tải ảnh lên để AI gợi ý loại nhựa và hướng dẫn phân loại. |
| Quản trị trạm | Tạo QR theo loại, khối lượng và chất lượng nhựa, theo dõi giao dịch, bàn giao nhựa, xem và xuất báo cáo CSV. |

Quy trình thu gom gồm hướng dẫn phân loại PET, HDPE, PP, LDPE và PS tại `/app/guide`. Mã QR giao dịch có hiệu lực trong năm phút. Trình duyệt yêu cầu cấp quyền camera khi bắt đầu quét. Bạn cũng có thể tải ảnh QR lên hoặc nhập mã trực tiếp.

Ba mục trò chơi yêu cầu đăng nhập sinh viên. Tiến trình và ảnh chiến dịch được lưu theo tài khoản trên trình duyệt đang dùng. Điểm chiến dịch và đấu trường tính riêng với điểm đổi quà.

Kết quả nhận diện là ước tính. Chụp rõ mã tái chế nếu có. Website nén ảnh và loại bỏ metadata trước khi gửi đến Workers AI để phân tích.

## Chạy trên máy

Cài Node.js 22.12 trở lên và dùng npm.

```bash
npm ci
npm run dev
```

Mở `http://localhost:5173`. Khi chưa đặt `VITE_API_BASE_URL`, máy chủ phát triển chạy chế độ demo và lưu dữ liệu trong trình duyệt.

### Chạy cùng API và D1 local

```bash
cp backend/.dev.vars.example backend/.dev.vars
cp .env.local.example .env.local
npm run api:db:local
npm run api:dev
```

Tạo secret riêng cho `AUTH_SECRET`, `ADMIN_INVITE_CODE` và `PASSWORD_PEPPER` trong `backend/.dev.vars` trước khi chạy API. Mở terminal thứ hai và chạy `npm run dev`. Frontend gọi `http://localhost:8787` theo `.env.local`. Có thể kiểm tra API tại `http://localhost:8787/api/v1/health`.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `src/routes/` | Trang web và route theo tệp của TanStack Start. |
| `src/components/` | Giao diện dùng chung, trang giới thiệu và điều hướng. |
| `src/lib/` | API client, phiên đăng nhập, dữ liệu demo và bản dịch. |
| `src/assets/`, `public/` | Ảnh, biểu tượng và trang ngoại tuyến. |
| `backend/` | Cloudflare Worker REST API, migration D1 và dữ liệu mẫu. |
| `wrangler.jsonc`, `vite.config.ts` | Cấu hình build SSR và triển khai website. |

Frontend dùng React, TypeScript, TanStack Start, Tailwind CSS và Nitro. Worker `yoha-web` phục vụ website tại `yoha.io.vn`. Worker `yoha-api` phục vụ API tại `api.yoha.io.vn`, với cơ sở dữ liệu D1 `yoha`.

## Kiểm tra và triển khai web

```bash
npm run typecheck
npm run test:identify
npm run test:game
npm run build
npm run preview
```

Dừng máy chủ Vite nếu đang chạy, rồi mở `http://localhost:5173` để xem bản build production qua Wrangler. Bản build production mặc định dùng `https://api.yoha.io.vn`. Đặt `VITE_API_BASE_URL` trước khi build nếu cần kết nối với API khác. Đây là biến công khai được nhúng vào mã trình duyệt. Bản preview dùng các binding Cloudflare từ xa để nhận diện nhựa và xác thực tài khoản sinh viên. Bộ kiểm thử `test:identify` dùng mô hình giả lập.

```bash
npx wrangler login
npm run deploy
```

Đăng nhập tài khoản Cloudflare quản lý `yoha.io.vn`. Lệnh deploy build và cập nhật Worker web đang gắn với tên miền. Sau khi deploy, mở trang chủ, trang đăng nhập và bản đồ, rồi kiểm tra API trả `{"ok":true}` tại `https://api.yoha.io.vn/api/v1/health`.

Các thay đổi API và migration D1 có quy trình triển khai riêng. Xem [hướng dẫn backend](backend/README.md) nếu cần cập nhật API.

## Tài liệu dự án

- [Đặc tả và ghi chú kiểm thử nhận diện nhựa](docs/ai-plastic-recognition-task.md)
- [Dữ liệu chiến dịch mẫu tháng 6–7/2026](backend/seeds/june-july-2026-demo/README.md)
