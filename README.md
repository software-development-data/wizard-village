# Wizard Village · Làng Phù Thủy

Game nhập vai hành động 2D trên trình duyệt, dựa trên mã nguồn Làng Phù Thủy được cung cấp. Nhân vật, quái, pet và thú cưỡi dùng đồ họa 2D đường cong ở độ phân giải Full HD 1920×1080. Cây và đá có texture dựng gốc ở mật độ cao; không có bước hạ toàn cảnh xuống lưới pixel nhỏ rồi phóng to. Giữ hệ thống chiến đấu và thư viện hiệu ứng PixelFX hiện có.

## Chơi game

Mở `index.html` trực tiếp trong trình duyệt (bundle đã được đóng gói sẵn), hoặc chạy:

```sh
npm ci
npm start
```

Truy cập http://localhost:4173. Có thể đổi cổng bằng biến môi trường `PORT`.

## Hoạt ảnh và cảnh vật

Nhân vật đứng bằng hai chân ở cả bốn hình thái. Hoạt ảnh có 12 frame chạy, 8 frame đấm và 6 tư thế trên không, nội suy tư thế và chuyển trạng thái theo từng actor; có gập gối/khuỷu tay, nhảy co chân theo vận tốc, tiếp đất nén người và đấm theo nhịp lấy đà–vươn tay–thu tay. Đồng hồ hành động bắt đầu lại ở mỗi đòn, tách khỏi chu kỳ đi bộ. Nhịp đấm dùng mốc thời gian theo giây: lấy đà, vươn tay nhanh, tiếp xúc ở 0,13 giây trong đòn cơ sở 0,32 giây, rồi theo đà và thu tay. Các mốc co theo tốc độ đánh; sát thương phát đúng mốc tiếp xúc, không phụ thuộc màn hình 30/60/120 Hz. Đổi kỹ năng hoặc chuyển tỉnh hủy cú đấm chưa tiếp xúc.

Tám pet, quái vật và thú cưỡi dùng chung bộ vẽ HD `hdCreatures.js`: đường cong có viền, chuyển sắc vật liệu, mắt và chi tiết theo loài. Pet bay theo nhân vật có độ trễ và tự đặt lại vị trí khi dịch chuyển xa.

Cảnh 2D ban ngày có nền núi nhiều lớp, cây phủ tán màu, đảo đá nổi và thác nước. Bệ mới dùng cùng dữ liệu va chạm với bệ được vẽ, có thể tiếp cận bằng bay. Các cảnh được dựng bằng code theo hướng ảnh tham khảo, không phải bản sao nguyên ảnh.

## Tiến hóa

Nhân vật mới bắt đầu là **Ếch Linh (Lv.1)**, tiến hóa tự động thành **Ếch Chiến Binh (Lv.10)**, **Bán Nhân Có Sừng (Lv.30)** và **Người Có Sừng (Lv.60)**. Đánh thường dùng liên hoàn quyền, không cần đũa phép. Cấp đã lưu quyết định hình thái nên tiến trình cũ được giữ nguyên. Nút xem trước hình thái ở màn tạo nhân vật không đổi cấp khởi đầu.

Bản đồ có nền hình dáng Việt Nam từ Natural Earth (public domain), 34 điểm đến đánh số và nhãn không chồng nhau. Đây là sơ đồ hành trình, không phải bản đồ ranh giới hành chính. Mỗi điểm đến có tên tỉnh/thành hiện tại, màu cảnh, địa danh và cảnh nền đặc trưng; nhiều tỉnh cùng nhóm địa hình vẫn chia sẻ một số mô-típ đồ họa.

Chạy `npm test` để kiểm tra mốc tiến hóa, lưu tiến trình, đấm cận chiến và dữ liệu 34 tỉnh.

## Điều khiển

- A/D hoặc phím mũi tên: di chuyển; W: nhảy / giữ để bay; S: xuống bệ.
- J / Space: đánh thường. Z, X, K, V, F, B, N, C: kỹ năng.
- E: tương tác. H: hồi phục. M / Tab: bản đồ. R: đổi thú cưỡi.
- Có nút cảm ứng và joystick cho màn hình chạm.

## Phát triển

Sửa các module trong `js/`, sau đó chạy `npm run build` để cập nhật `js/bundle.js`. Hai trang HTML sử dụng cùng bundle.

- `hdCharacter.js`, `hdCreatures.js`: tạo hình HD nhân vật, pet, quái và thú cưỡi.
- `pixelCharacter.js`: lớp tương thích API bộ vẽ cũ; gọi bộ vẽ HD mới.
- `evolution.js`, `fighterPose.js`: tiến hóa và hoạt ảnh khớp xương.
- `provinceScenery.js`, `data/provinceVisuals.js`, `mapView.js`: cảnh tỉnh thành và bản đồ.
- `scenery2d.js`: cảnh nhiều lớp, địa hình, nhà và hiệu ứng phép mượt.
- `renderer.js`: ghép cảnh, camera, PixelFX và chữ HD.
- `state.js`, `combat.js`, `world.js`, `farming.js`, `ui.js`: logic game gốc.

Tiến trình lưu trong localStorage của trình duyệt. Máy chủ Node chỉ phục vụ file tĩnh; lựa chọn “máy chủ” trong game không tạo kết nối nhiều người chơi. Các file PHP/SQL là phần backend được cung cấp, chưa được triển khai hay kiểm thử tích hợp. Các hiệu ứng phép và chữ sát thương kế thừa PixelFX vẫn dùng buffer hiệu ứng cũ được lọc mượt; nhân vật, sinh vật và cảnh vật đã có bộ vẽ HD riêng. Màu nước/tán cây/đá được dựng bằng code, chưa phải bộ texture vẽ tay hoàn chỉnh như game thương mại trong ảnh tham khảo.

## Thư viện

PixelFX: https://github.com/patch-gg/pixelfx. Thư mục `pixelfx/` giữ nguyên mã nguồn được cung cấp trong bản lưu trữ.
