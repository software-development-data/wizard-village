# Wizard Village · Làng Phù Thủy

Game nhập vai đi ngang 2D trên trình duyệt, dựa trên mã nguồn Làng Phù Thủy được cung cấp. Cảnh được dựng bằng Canvas 2D, phân lớp tiền cảnh/hậu cảnh, ánh sáng và bóng màu; xuất lên lưới pixel art mịn 960×540 rồi hiển thị ở 1920×1080. Nhân vật đứng hai chân và tiến hóa theo cấp. Game không dùng WebGL hay mô hình 3D.

Giao diện chiến đấu bám bố cục tham khảo: chân dung bát giác, khung vàng, HP/MP góc trái, minimap tròn góc phải, joystick trái, nút đánh lớn phải và khay kỹ năng phụ. Dùng biểu tượng SVG gốc trong `assets/ui/` và `js/icons.js`, không dùng emoji. Bảng hành trình hiển thị số quái đã hạ và số tỉnh đã khám phá từ dữ liệu thật.

## Chơi game

Mở `index.html` trực tiếp trong trình duyệt (bundle đã được đóng gói sẵn), hoặc chạy:

```sh
npm ci
npm start
```

Truy cập http://localhost:4173. Có thể đổi cổng bằng biến môi trường `PORT`.

## Hoạt ảnh và cảnh vật 2D

Nhân vật đứng bằng hai chân ở cả bốn hình thái. Hoạt ảnh có 12 frame chạy, 8 frame đấm và 6 tư thế trên không, nội suy tư thế và chuyển trạng thái theo từng actor; có gập gối/khuỷu tay, nhảy co chân theo vận tốc, tiếp đất nén người và đấm theo nhịp lấy đà–vươn tay–thu tay. Đồng hồ hành động bắt đầu lại ở mỗi đòn, tách khỏi chu kỳ đi bộ. Nhịp đấm dùng mốc thời gian theo giây: lấy đà, vươn tay nhanh, tiếp xúc ở 0,13 giây trong đòn cơ sở 0,32 giây, rồi theo đà và thu tay. Các mốc co theo tốc độ đánh; sát thương phát đúng mốc tiếp xúc, không phụ thuộc màn hình 30/60/120 Hz. Đổi kỹ năng hoặc chuyển tỉnh hủy cú đấm chưa tiếp xúc.

Tám pet, quái vật và thú cưỡi dùng chung bộ vẽ HD `hdCreatures.js`: đường cong có viền, chuyển sắc vật liệu, mắt và chi tiết theo loài. Pet bay theo nhân vật có độ trễ và tự đặt lại vị trí khi dịch chuyển xa.

Cảnh 2D ban ngày có nền núi nhiều lớp, cây phủ tán màu, đảo đá nổi và thác nước. Bệ mới dùng cùng dữ liệu va chạm với bệ được vẽ, có thể tiếp cận bằng bay. Các cảnh được dựng bằng code theo hướng ảnh tham khảo, không phải bản sao nguyên ảnh.

## Tiến hóa

Nhân vật là **người ở mọi cấp độ**. Các bậc gồm **Pháp Sư Tập Sự (Lv.1)**, **Chiến Pháp Sư (Lv.10)**, **Pháp Sư Tinh Anh (Lv.30)** và **Đại Pháp Sư (Lv.60)**, phân biệt bằng trang phục và ấn ma pháp. Đánh thường dùng liên hoàn quyền. Ngoại hình được tính từ cấp đã lưu nên tiến trình cũ được giữ nguyên. Xem trước bậc ma pháp không đổi cấp khởi đầu.

Bản đồ có nền hình dáng Việt Nam từ Natural Earth (public domain), 34 điểm đến đánh số và nhãn không chồng nhau. Đây là sơ đồ hành trình, không phải bản đồ ranh giới hành chính. Mỗi điểm đến có tên tỉnh/thành hiện tại, màu cảnh, địa danh và cảnh nền đặc trưng; nhiều tỉnh cùng nhóm địa hình vẫn chia sẻ một số mô-típ đồ họa.

Chạy `npm test` để kiểm tra mốc tiến hóa, lưu tiến trình, đấm cận chiến và dữ liệu 34 tỉnh. Có thể chạy `node tests/browser/fantasy.cjs` với Playwright/Chromium để kiểm tra luồng chơi, khay kỹ năng, menu và nút cảm ứng.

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


### Martial fantasy presentation

The active 2D renderer uses the original PixelFX critter modules for monster identity and animation. Slime adds a dense sampled gel material driven by the original squash-and-jump geometry. Character artwork uses articulated contours, layered clothing and procedural material textures; disciples use a smaller silhouette and green cloak. Skill buttons render actual PixelFX effects onto Canvas. The compact green status panel, orange square skill slots and parchment menus follow the supplied martial-fantasy interface references. No reference screenshots are cropped into game assets.

`examples/high-bit-warrior.html` is a standalone 48-by-64 ASCII study, not the active game fighter renderer.

Static landscape layers are cached per province. The main canvas follows physical display density up to 1920×1080; terrain caches retain full resolution. Empty particle layers are skipped, and HUD text/radar update at 12 Hz independently of actor frames.


### Anime chibi artwork

`js/illustratedFighter.js` now draws the active player, disciple, clones and evolution previews. Original layered contours, cel shadows, expressive eyes, academy palettes, a magical headband, cloth folds and secondary scarf motion replace the previous slender fighter. `js/animeVillage.js` draws the dojo and village skyline; dense procedural cloud samples complete the bright 2D landscape. The supplied promotional artwork is a style reference, not a background image or sprite sheet.

Run `node tests/browser/anime.cjs` to check 56 sprite states and four visually distinct evolution forms, and produce an artwork contact sheet.


### Human characters and modern UI

All active player, disciple, clone and creation-preview artwork is human from level 1. Rank IDs are `novice`, `adept`, `mage`, `archmage`; existing saves derive the new rank from their unchanged level. Human portraits are rendered from the same Canvas artwork. The HUD and creation screen use a consistent navy/cyan surface system, compact status cards, legible action tiles and modern modal panels.


### Reference-based spell timelines

The study in `docs/reference-study.md` documents how `bearbbi08/rongthantieuly` uses PNG sprite IDs with frame/action/effect tables. Wizard Village now uses independent data-driven timelines for seven spells (`js/skillChoreography.js`): windup, release and recovery have separate poses, hand lighting and release moments. Gameplay effects are emitted at the release frame, rather than at button-down. Casting can be cancelled by another action, death or travel; auto-fight waits for its current action. Projectiles originate at the animated hand, including mirrored and mounted casting.

Run `node tests/browser/choreography.cjs` for a real-cast check and a 35-pose contact sheet. No reference sprite images or JSON tables were imported into the game.

The illustrated fighter uses tapered upper and lower limbs, articulated elbows and knees, separate casting fingers, wrist wraps and curved grounded boots. Rounded hair locks and layered matte cloth are drawn directly with Canvas paths; no reference image is shipped.
