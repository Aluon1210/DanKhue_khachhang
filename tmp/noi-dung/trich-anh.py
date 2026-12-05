from pathlib import Path
import pymupdf

# Render vùng ảnh trong hồ sơ được duyệt, giữ nguyên hình ảnh và không suy diễn thông số.
root = Path('C:/xampp/htdocs/DanKhue_khachhang')
doc = pymupdf.open(root / 'brand-web/frontend/public/ho-so-dan-khue.pdf')
regions = [
    ('nhom-mu-bao-ho', 8, (36, 130, 280, 307)),
    ('nhom-ao-phan-quang', 8, (314, 130, 558, 307)),
    ('nhom-giay-bao-ho', 8, (314, 352, 558, 530)),
    ('nhom-giay-van-phong', 15, (36, 137, 558, 396)),
    ('nhom-bia-ho-so', 15, (36, 403, 558, 689)),
]
for name, page, box in regions:
    doc[page-1].get_pixmap(matrix=pymupdf.Matrix(2,2),clip=pymupdf.Rect(box)).save(root / f'brand-web/frontend/public/{name}.png')
