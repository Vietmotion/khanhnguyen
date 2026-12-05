# Dev log

Nhật ký ghi lại những gì đã làm, quyết định đã chốt và bài học để áp dụng ở các vòng build tiếp theo. Thêm mục mới theo ngày.

## 2026-12-05 · Vòng đầu của portfolio

### Đã chốt

- Hero dùng ảnh “Vệt nắng cuối ngày”, phương án 3 trong loạt thử theo ảnh tham chiếu. Giữ bản đã chọn để tiếp tục làm web. Độ giống gương mặt Khanh sẽ tinh chỉnh ở vòng sau.
- Khi cuộn hero, ảnh đi từ màu bạc kiểu log qua WB, Curves rồi Lift/Gamma/Gain, trước khi hiện bản màu cuối và tên trên một dòng. Curves có hai điểm chuyển động ở vùng shadow và highlight.
- Phần Màu sắc dùng sáu khung hình trên vòng cung cong xuống, tiêu đề và đoạn dẫn căn giữa. Ảnh lên màu, phóng và bay lên khi tương tác.
- Phần Giới thiệu đã có tiểu sử tiếng Anh và ảnh chân dung. Showreel có nhãn nhỏ và khung 16:9 căn giữa. Works và Contact đã có trang riêng.

### Kinh nghiệm

- Chốt ngôn ngữ hình ảnh bằng các ảnh tham chiếu cụ thể và so vài phương án trước khi thay asset đang dùng. Ánh sáng có hướng, lớp tiền cảnh và một hành động nhỏ giúp khung hình có chất điện ảnh. Đèn trang trí hoặc set quá trau chuốt dễ làm ảnh trông giả.
- Dùng một ảnh đã grade làm đích cuối của chuyển màu. Kiểm tra ngay đầu, giữa từng bước và cuối hero để thấy rõ thay đổi của WB, tương phản và sắc màu.
- Khi gửi link duyệt hiệu ứng cuộn, đặt mốc nhảy vào đoạn hiệu ứng đang hiện. Kiểm tra trạng thái hover trên từng ảnh. Giữ vùng nhận chuột tại chỗ và chỉ di chuyển phần hình để tránh mất hover khi ảnh nhô lên.
- Tự lưu font Playfair Display có tiếng Việt và kiểm tra cả kiểu đứng lẫn kiểu nghiêng trên trình duyệt, đặc biệt các chữ “cần”, “nếm” và họ tên ở hero.

### Còn mở

- Tinh chỉnh độ giống gương mặt trong hero.
- Thêm video showreel, nội dung Works và thông tin Contact khi có dữ liệu thật.

### Xuất bản GitHub Pages

- Repo giữ site trong thư mục dist. GitHub Actions đóng gói thư mục này và triển khai mỗi khi nội dung dist thay đổi trên nhánh main.
- Sau khi push, kiểm tra workflow deploy và mở URL công khai để xác nhận cả trang chủ lẫn ảnh và font đã tải.
