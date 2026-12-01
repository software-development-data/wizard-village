# Wizard Village · Làng Phù Thủy

Game nhập vai hành động 2D trên trình duyệt, dựa trên mã nguồn Làng Phù Thủy được cung cấp. Đồ họa nhân vật và cảnh vật vẽ bằng Canvas 2D, dùng đường cong và cạnh khử răng cưa. Giữ hệ thống chiến đấu và thư viện hiệu ứng PixelFX hiện có.

## Chơi game

Mở `index.html` trực tiếp trong trình duyệt (bundle đã được đóng gói sẵn), hoặc chạy:

```sh
npm ci
npm start
```

Truy cập http://localhost:4173. Có thể đổi cổng bằng biến môi trường `PORT`.

## Điều khiển

- A/D hoặc phím mũi tên: di chuyển; W: nhảy / giữ để bay; S: xuống bệ.
- J / Space: đánh thường. Z, X, K, V, F, B, N, C: kỹ năng.
- E: tương tác. H: hồi phục. M / Tab: bản đồ. R: đổi thú cưỡi.
- Có nút cảm ứng và joystick cho màn hình chạm.

## Phát triển

Sửa các module trong `js/`, sau đó chạy `npm run build` để cập nhật `js/bundle.js`. Hai trang HTML sử dụng cùng bundle.

- `animeCharacter2d.js`: nhân vật, trang phục, hoạt ảnh và thú cưỡi 2D.
- `scenery2d.js`: cảnh nhiều lớp, địa hình, nhà và hiệu ứng phép mượt.
- `renderer.js`: ghép cảnh, camera, PixelFX và chữ HD.
- `state.js`, `combat.js`, `world.js`, `farming.js`, `ui.js`: logic game gốc.

Tiến trình lưu trong localStorage của trình duyệt. Máy chủ Node chỉ phục vụ file tĩnh; lựa chọn “máy chủ” trong game không tạo kết nối nhiều người chơi. Các file PHP/SQL là phần backend được cung cấp, chưa được triển khai hay kiểm thử tích hợp. Một số hiệu ứng đặc biệt vẫn dùng buffer PixelFX được lọc mượt; nhân vật và cảnh vật dùng Canvas 2D trực tiếp.

## Thư viện

PixelFX: https://github.com/patch-gg/pixelfx. Thư mục `pixelfx/` giữ nguyên mã nguồn được cung cấp trong bản lưu trữ.
