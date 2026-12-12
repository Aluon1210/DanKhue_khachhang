// Ba bài hướng dẫn chuẩn bị yêu cầu; nguồn nhà sản xuất chỉ dùng để đối chiếu thông tin.
export const baiTuVan = [
  {
    slug: "chuan-bi-thong-tin-thiet-bi-vat-tu",
    field: "Thiết bị vật tư",
    image: { src: "/khong-gian-thiet-bi.jpg", alt: "Khu vực trưng bày thiết bị và vật tư tại Đan Khuê" },
    title: "Cần chuẩn bị thông tin gì khi hỏi mua thiết bị vật tư?",
    description: "Một ảnh nhãn máy, mã hàng và quy cách rõ ràng giúp việc trao đổi về vật tư thay thế cụ thể hơn.",
    sections: [
      { title: "Ghi đúng mã trên thiết bị", paragraphs: ["Chụp rõ nhãn máy và bộ phận cần tìm. Ghi riêng tên thiết bị, hãng, model và mã phụ tùng nếu có; giữ nguyên các chữ, số và hậu tố. Đừng chỉ gửi tên gọi thông dụng vì cùng một tên có thể có nhiều phiên bản.", "Ví dụ, Bosch Professional hướng dẫn dùng mã máy 10 chữ số trên nhãn để tìm phụ tùng. Đây là cách tra cứu của Bosch; với hãng khác, hãy xem tài liệu tương ứng."] },
      { title: "Mô tả quy cách cần đối chiếu", paragraphs: ["Kèm ảnh vị trí lắp, kích thước, kiểu kết nối và các thông số ghi trên nhãn hoặc tài liệu kỹ thuật. Nêu rõ bạn cần đúng mã đang dùng hay muốn trao đổi về phương án thay thế. Không suy ra tính tương thích chỉ từ ảnh hoặc hình dáng giống nhau."] },
      { title: "Gộp thành một yêu cầu dễ kiểm tra", paragraphs: ["Mỗi dòng nên có: tên hàng, model/mã, quy cách, đơn vị và số lượng. Ghi thêm thời điểm cần, nơi nhận và yêu cầu tài liệu. Nếu một thông tin chưa rõ, đánh dấu “cần đối chiếu” để hai bên cùng xác nhận trước khi chốt."] },
    ],
    source: { name: "Bosch Professional — dịch vụ phụ tùng chính hãng", url: "https://www.bosch-professional.com/gb/en/service/after-sales-service/online-spare-parts-service/", note: "Nguồn cho ví dụ tra mã máy Bosch; không phải xác nhận Đan Khuê là đại lý Bosch." },
    note: "Đây là hướng dẫn chuẩn bị thông tin mua hàng, không phải hướng dẫn sửa chữa hoặc lắp đặt thiết bị.",
  },
  {
    slug: "lap-danh-sach-van-phong-pham",
    field: "Văn phòng phẩm trọn gói",
    image: { src: "/khong-gian-van-phong-pham.jpg", alt: "Khu vực trưng bày văn phòng phẩm tại Đan Khuê" },
    title: "Cách lập danh sách văn phòng phẩm theo quy cách và số lượng.",
    description: "Tách rõ khổ giấy, định lượng, cách đóng gói và đơn vị để tránh nhầm khi tổng hợp nhu cầu định kỳ.",
    sections: [
      { title: "Một quy cách, một dòng hàng", paragraphs: ["Tập hợp nhu cầu theo nhóm: giấy, bút, lưu trữ hồ sơ và đồ dùng văn phòng. Tách riêng các biến thể khác khổ, màu hoặc kích thước. Với giấy in, ghi cả khổ giấy, định lượng và số tờ mỗi gói; với bút, ghi màu mực và cỡ ngòi; với bìa, ghi khổ và kiểu bìa."] },
      { title: "Thống nhất đơn vị và cách đóng gói", paragraphs: ["Phân biệt số lượng cần mua với số lượng trong một gói. Chẳng hạn, trang sản phẩm Double A mô tả giấy A4 80 gsm, kích thước 210 × 297 mm, gói 500 tờ. Ví dụ này giúp nhận diện các trường quy cách, không phải quy chuẩn đóng gói cho mọi loại giấy.", "Dòng yêu cầu có thể viết: “Giấy in | A4 | 80 gsm | 500 tờ/gói | số gói cần mua: …”. Đây là mẫu cách ghi, không phải sản phẩm, giá hay tình trạng hàng được chào bán."] },
      { title: "Rà soát trước kỳ mua tiếp theo", paragraphs: ["Ghi nhu cầu từng bộ phận, kiểm tra lượng còn dùng được rồi tổng hợp số lượng cần bổ sung. Đánh dấu mặt hàng có thể thay thế và mặt hàng cần giữ đúng quy cách. Ghi kỳ mua, thời điểm cần và nơi nhận trong cùng yêu cầu để dễ đối chiếu khi nhận báo giá."] },
    ],
    source: { name: "Double A — thông số giấy Premium A4 80 gsm, 500 tờ", url: "https://api-web.doubleapaper.com/product/double-a-premium-a4-copy-paper-80-gsm-500-sheets-2/", note: "Nguồn cho ví dụ khổ giấy, định lượng và đóng gói; không dùng giá từ trang nguồn." },
    note: "Quy cách đóng gói và đơn vị báo giá cần được xác nhận cho từng mặt hàng.",
  },
  {
    slug: "doi-chieu-thong-so-bao-ho",
    field: "Bảo hộ lao động",
    image: { src: "/khong-gian-bao-ho.jpg", alt: "Khu vực trưng bày đồ bảo hộ lao động tại Đan Khuê" },
    title: "Cách đối chiếu thông số sản phẩm bảo hộ theo tài liệu nhà sản xuất.",
    description: "Bắt đầu từ đúng model và hướng dẫn sử dụng, rồi trao đổi với người phụ trách an toàn về điều kiện làm việc.",
    sections: [
      { title: "Tìm tài liệu của đúng model", paragraphs: ["Ghi tên hãng, model và mã trên nhãn. Tìm hướng dẫn sử dụng cùng bảng thông số trên kênh chính thức của nhà sản xuất; kiểm tra tài liệu có khớp mã và phiên bản sản phẩm đang xem hay không. Lưu đường dẫn hoặc tệp để đối chiếu khi trao đổi."] },
      { title: "Đọc cả phạm vi và giới hạn", paragraphs: ["Đối chiếu công dụng, kích cỡ, giới hạn sử dụng, cảnh báo và yêu cầu bảo quản trong tài liệu. Một dấu tiêu chuẩn hoặc tên nhóm bảo hộ không đủ để kết luận sản phẩm phù hợp cho mọi môi trường.", "Hướng dẫn kính bảo hộ 3M 1611 yêu cầu đọc và hiểu hướng dẫn, giới hạn cùng cảnh báo. Hướng dẫn này chỉ áp dụng cho model được nêu, không được dùng để suy ra tính năng của kính khác."] },
      { title: "Xác nhận theo công việc thực tế", paragraphs: ["Gửi mô tả công việc, yêu cầu bảo vệ và tài liệu sản phẩm cho người phụ trách an toàn hoặc chuyên gia phù hợp. Khi dùng nhiều trang bị cùng lúc, cần xem xét sự vừa vặn và khả năng dùng cùng nhau. 3M lưu ý việc lựa chọn tổ hợp PPE phải dựa trên đánh giá mối nguy tại nơi làm việc.", "Trong yêu cầu báo giá, ghi rõ thông số đã xác nhận và phần cần tư vấn thêm. Không tự chọn cấp bảo vệ chỉ từ ảnh sản phẩm hoặc tên thương mại."] },
    ],
    source: { name: "3M — hướng dẫn sử dụng kính bảo hộ 1611 (PDF)", url: "https://multimedia.3m.com/mws/media/2577519O/3m-1611-protective-eyewear-use-instructions-pdf.pdf?fn=3m-1611-protective-eyewear-use-instruction.pdf", note: "Nguồn về việc đọc hướng dẫn, cảnh báo và giới hạn của đúng model." },
    extraSource: { name: "3M — sử dụng kết hợp phương tiện bảo vệ cá nhân", url: "https://www.3m.com/3M/en_US/worker-health-safety-us/safety-resources-training-news/integrated-protection-ppe/" },
    note: "Bài viết hỗ trợ đối chiếu tài liệu, không thay thế đánh giá rủi ro hoặc tư vấn an toàn chuyên môn.",
  },
];
