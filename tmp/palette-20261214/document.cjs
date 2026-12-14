const fs=require('node:fs');
const p='brand-web/frontend/DESIGN.md';let s=fs.readFileSync(p,'utf8');
s=s.replace(/description: .*/, 'description: "Nền trắng, điểm nhấn duy nhất #030382 cho toàn bộ giao diện."');
s=s.replace(/colors:[\s\S]*?typography:/,`colors:
  primary: "#030382"
  white: "#ffffff"
  border: "rgb(3 3 130 / 22%)"
typography:`);
s=s.replaceAll('{colors.dong-hover}','{colors.primary}').replaceAll('{colors.dong}','{colors.primary}').replaceAll('{colors.nen-sau}','{colors.white}').replaceAll('{colors.trang}','{colors.white}').replaceAll('{colors.nen-nut-phu-hover}','{colors.primary}');
s=s.replace('Nền xanh hải quân xen mặt phẳng sáng, điểm nhấn đồng dành cho hành động','Nền trắng chiếm ưu thế, điểm nhấn #030382 dành cho hành động');
s=s.replace('Các trang danh mục và quản trị tiếp tục giữ màu sắc, bố cục riêng.','Bảng màu được dùng chung cho trang chủ, danh mục, sản phẩm, bài viết, tài khoản, giỏ hàng, báo giá và quản trị; mỗi trang giữ bố cục riêng.');
const start=s.indexOf('## Colors'),end=s.indexOf('## Typography');
s=s.slice(0,start)+`## Colors

Cập nhật ngày 14/12/2026 theo yêu cầu: chỉ dùng trắng và **#030382**, không thêm màu nhấn thứ ba.

- Nguồn chuẩn: src/app/bang-mau.css, được nhập từ globals.css.
- --brand-primary: #030382 (RGB 3, 3, 130): chữ, liên kết, biểu tượng, nút chính và vòng lấy nét.
- --brand-white: #ffffff: nền trang, thẻ, biểu mẫu, menu; chữ trên nút xanh.
- --brand-border: chính màu #030382 với độ trong suốt 22%. Bóng và lớp phủ cũng chỉ dùng RGB của hai màu trên.
- Trạng thái lỗi/thành công phân biệt bằng nội dung, nhãn và biểu tượng, không thêm đỏ/xanh lá/cam.
- Các tên biến cũ như --dk-orange, --dk-dong là bí danh tương thích của màu chủ đạo, không còn là màu cam/đồng.
- Mẫu PDF báo giá dùng cùng #030382 và trắng. Ảnh sản phẩm, ảnh thực tế và logo gốc giữ màu nội dung.
- Không dùng #030282, xanh hải quân khác hoặc bộ lọc brightness để đổi màu nút khi rê chuột. Dùng đảo nền/chữ, đường viền hoặc bóng với cùng bảng màu.

`+s.slice(end);
s=s.replace(/Nút mở đầu màu đồng,[\s\S]*?Liên kết bỏ qua đầu trang xuất hiện khi lấy nét\./,`Nút chính có nền #030382 và chữ trắng. Nút phụ có nền trắng, chữ và viền #030382; khi rê chuột có thể đảo thành nền xanh, chữ trắng. Vòng lấy nét dùng màu chủ đạo. Kích thước và bố cục theo CSS của từng trang. Liên kết bỏ qua đầu trang xuất hiện khi lấy nét.`);
s=s.replace('nền rgba(7,31,46,.76)','nền dùng biến màu nhận diện');
fs.writeFileSync(p,s);
const globals='brand-web/frontend/src/app/globals.css';let css=fs.readFileSync(globals,'utf8');
css=css.replace('.hero h1 em{font-style:normal;color:var(--brand-primary)}','.hero h1 em{font-style:normal;color:var(--brand-white)}');
css=css.replace('filter:brightness(.94)','box-shadow:0 0 0 2px currentColor');
fs.writeFileSync(globals,css);
const catalog='brand-web/frontend/src/app/danh-muc.css';css=fs.readFileSync(catalog,'utf8').replace(/filter:brightness\([^)]*\)/g,'box-shadow:0 0 0 2px currentColor');fs.writeFileSync(catalog,css);
