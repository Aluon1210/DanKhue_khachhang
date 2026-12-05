from pathlib import Path
import pymupdf

# Lấy vùng ảnh đúng nhóm hàng từ hồ sơ được duyệt, giữ nguyên nội dung ảnh gốc.
root = Path('C:/xampp/htdocs/DanKhue_khachhang')
doc = pymupdf.open(root / 'brand-web/frontend/public/ho-so-dan-khue.pdf')
regions = [
    ('nhom-ho-hap', 9, (402, 315, 572, 506)),
    ('nhom-gang-tay', 11, (22, 260, 192, 372)),
    ('nhom-day-an-toan', 10, (402, 315, 572, 506)),
    ('nhom-ban-ghe', 14, (247, 137, 592, 328)),
    ('nhom-tu-ke', 14, (247, 336, 592, 563)),
    ('nhom-but-viet', 15, (36, 704, 283, 792)),
    ('nhom-dung-cu-van-phong', 15, (288, 704, 558, 792)),
    ('nhom-pccc', 8, (36, 353, 280, 528)),
    ('xuong-dong-phuc', 5, (2, 428, 592, 611)),
    ('nhom-ao-polo', 13, (2, 149, 337, 317)),
    ('nhom-trang-phuc-the-thao', 13, (236, 466, 592, 635)),
    ('nhom-trang-phuc-hoi-nhom', 13, (344, 149, 592, 316)),
]
for name, page, box in regions:
    doc[page-1].get_pixmap(matrix=pymupdf.Matrix(2,2), clip=pymupdf.Rect(box)).save(root / f'brand-web/frontend/public/{name}.png')
