# Birthday Premium – Black & Gold

Website sinh nhật phong cách sự kiện cao cấp, chạy bằng Python Flask.

## 1. Cài đặt
```bash
python -m venv .venv
```
Windows:
```bash
.venv\Scripts\activate
```
macOS/Linux:
```bash
source .venv/bin/activate
```
Cài thư viện:
```bash
pip install -r requirements.txt
```

## 2. Chạy
```bash
python app.py
```
Mở trình duyệt tại http://127.0.0.1:5000

Đổi tên người nhận:
http://127.0.0.1:5000/?name=Minh

## 3. Các thành phần
- Flask: phục vụ website và truyền tên người nhận.
- HTML/CSS: bố cục responsive và phong cách Black & Gold.
- JavaScript: tương tác, đồng hồ đếm ngược giả lập hiệu ứng, Web Audio tạo âm thanh.
- Three.js: nền hạt 3D tương tác.
- GSAP: hiệu ứng xuất hiện và chuyển cảnh.

Three.js và GSAP được tải từ CDN nên cần kết nối Internet khi mở website.
Nhạc nền được tạo bằng Web Audio API ngay trong trình duyệt; không cần tải tệp nhạc.
Trình duyệt chỉ cho phát âm thanh sau khi người dùng bấm nút bật nhạc.
