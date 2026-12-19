// Dữ liệu nhóm hàng đối chiếu hồ sơ công khai; mã id chỉ dùng điều hướng, không phải SKU.
export type NhomHang = {
  id: string;
  name: string;
  productSlug: string;
  filter: string;
  image: string;
  description: string;
  examples: string;
  page: number;
  photo?: boolean;
};

// Cấu trúc nội dung dùng chung cho ba trang lĩnh vực và danh sách báo giá.
export type LinhVuc = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  image: string;
  imageAlt: string;
  guidance: string;
  checklist: { title: string; text: string }[];
  article: string;
  groups: NhomHang[];
};

// Nội dung biên tập từ hồ sơ trang 4, 8–11, 14–15; không công bố giá, tồn kho hay chứng nhận.
export const linhVuc: LinhVuc[] = [
  {
    slug: "bao-ho-lao-dong", name: "Bảo hộ lao động", shortName: "Bảo hộ lao động",
    description: "Tìm trang bị theo công việc, đối chiếu theo yêu cầu. Tập hợp nhu cầu bảo hộ cho từng vị trí trong cùng một danh sách.",
    seoTitle: "Đồ bảo hộ lao động tại Đà Nẵng | Đan Khuê",
    seoDescription: "Mũ, giày, găng tay, áo phản quang, thiết bị hô hấp và dây an toàn cho công trường, nhà xưởng. Gửi số lượng, kích cỡ để nhận báo giá.",
    image: "/khong-gian-bao-ho.jpg", imageAlt: "Không gian trưng bày hàng bảo hộ tại Đan Khuê",
    guidance: "Bắt đầu từ công việc cần bảo vệ.", article: "doi-chieu-thong-so-bao-ho",
    checklist: [
      { title: "Công việc và môi trường", text: "Mô tả vị trí làm việc và yêu cầu bảo vệ đã được người phụ trách an toàn xác định." },
      { title: "Quy cách và kích cỡ", text: "Ghi model nếu có, kích cỡ từng loại và tài liệu kỹ thuật cần đối chiếu." },
      { title: "Số lượng theo vị trí", text: "Tách số lượng, đơn vị cho mỗi loại; ghi yêu cầu in/thêu khi cần đồng phục." },
    ],
    groups: [
      { id: "dau-mat", name: "Bảo vệ đầu và mặt", productSlug: "bao-ve-dau-va-mat", filter: "Đầu, mặt & hô hấp", image: "/nhom-mu-bao-ho.png", description: "Mũ, kính và phụ kiện bảo vệ mặt. Ghi loại trang bị và yêu cầu cần đối chiếu.", examples: "Mũ bảo hộ · Kính bảo hộ · Kính gắn nón", page: 8 },
      { id: "trang-phuc", name: "Áo phản quang", productSlug: "ao-phan-quang", filter: "Trang phục & chân", image: "/nhom-ao-phan-quang.png", description: "Tập hợp kích cỡ, kiểu áo và số lượng cần trang bị cho từng vị trí.", examples: "Áo phản quang lưới · Áo phản quang vải dù", page: 4 },
      { id: "giay-ung", name: "Giày và ủng bảo hộ", productSlug: "giay-va-ung-bao-ho", filter: "Trang phục & chân", image: "/nhom-giay-bao-ho.png", description: "Chuẩn bị cỡ giày, số lượng từng cỡ và yêu cầu bảo vệ theo công việc.", examples: "Giày bảo hộ · Ủng bảo hộ", page: 8 },
      { id: "gang-tay", name: "Găng tay bảo hộ", productSlug: "gang-tay-bao-ho", filter: "Tay & làm việc trên cao", image: "/nhom-gang-tay.png", description: "Ghi công việc, kích cỡ và yêu cầu kỹ thuật để đối chiếu đúng loại găng.", examples: "Găng tay chịu nhiệt · Găng tay chống hóa chất", page: 11 },
      { id: "ho-hap", name: "Hô hấp và thính giác", productSlug: "ho-hap-va-thinh-giac", filter: "Đầu, mặt & hô hấp", image: "/nhom-ho-hap.png", description: "Trao đổi model, phụ kiện và tài liệu phù hợp với yêu cầu bảo vệ đã xác định.", examples: "Mặt nạ · Khẩu trang · Chụp tai · Nút tai", page: 9 },
      { id: "tren-cao", name: "Trang bị an toàn trên cao", productSlug: "trang-bi-an-toan-tren-cao", filter: "Tay & làm việc trên cao", image: "/nhom-day-an-toan.png", description: "Gửi cấu hình và yêu cầu từ người phụ trách an toàn để trao đổi sản phẩm.", examples: "Dây đai an toàn · Dây an toàn", page: 10 },
    ],
  },
  {
    slug: "thiet-bi-vat-tu", name: "Thiết bị vật tư", shortName: "Thiết bị vật tư",
    description: "Từ thiết bị PCCC đến trang bị văn phòng. Tìm theo nhóm hàng hoặc gửi mã, ảnh và thông số của vật tư bạn đang cần.",
    seoTitle: "Thiết bị PCCC, bàn ghế và tủ kệ văn phòng | Đan Khuê",
    seoDescription: "Bình chữa cháy, áo phao cứu hộ, bàn ghế, tủ hồ sơ và kệ lưu trữ. Gửi mã, ảnh hoặc thông số để được đối chiếu và báo giá.",
    image: "/nhom-ban-ghe.png", imageAlt: "Bàn ghế và kệ trong hồ sơ cung ứng Đan Khuê",
    guidance: "Đúng thông tin, dễ đối chiếu hơn.", article: "chuan-bi-thong-tin-thiet-bi-vat-tu",
    checklist: [
      { title: "Tên và mã thiết bị", text: "Gửi model, mã trên nhãn hoặc ảnh sản phẩm, bộ phận đang sử dụng." },
      { title: "Thông số cần tìm", text: "Ghi kích thước, kiểu kết nối, cấu hình hoặc quy cách đã xác định trong tài liệu." },
      { title: "Điều kiện mua sắm", text: "Nêu số lượng, đơn vị, nơi nhận và thời điểm dự kiến cần hàng." },
    ],
    groups: [
      { id: "pccc", name: "PCCC và cứu nạn", productSlug: "pccc-va-cuu-nan", filter: "PCCC & cứu nạn", image: "/nhom-pccc.png", description: "Trao đổi theo loại thiết bị và thông số đã được xác định cho công việc.", examples: "Bình chữa cháy · Áo phao cứu hộ", page: 4 },
      { id: "ban-ghe", name: "Bàn ghế văn phòng", productSlug: "ban-ghe-van-phong", filter: "Nội thất văn phòng", image: "/nhom-ban-ghe.png", photo: true, description: "Chuẩn bị số chỗ ngồi, kích thước khu vực và quy cách bàn ghế cần mua.", examples: "Bàn làm việc · Ghế văn phòng", page: 14 },
      { id: "tu-ke", name: "Tủ kệ và lưu trữ", productSlug: "tu-ke-va-luu-tru", filter: "Nội thất văn phòng", image: "/nhom-tu-ke.png", photo: true, description: "Ghi kích thước, nhu cầu chứa hồ sơ và vị trí bố trí để cùng đối chiếu.", examples: "Tủ hồ sơ · Kệ lưu trữ", page: 14 },
    ],
  },
  {
    slug: "van-phong-pham", name: "Văn phòng phẩm trọn gói", shortName: "Văn phòng phẩm",
    description: "Gom nhu cầu của từng bộ phận vào một danh sách. Chọn nhóm hàng, ghi rõ quy cách và chuẩn bị cho kỳ mua sắm tiếp theo.",
    image: "/khong-gian-van-phong-pham.jpg", imageAlt: "Kệ giấy và văn phòng phẩm tại cửa hàng Đan Khuê",
    seoTitle: "Văn phòng phẩm trọn gói cho doanh nghiệp | Đan Khuê",
    seoDescription: "Giấy in, bút viết, bìa hồ sơ và dụng cụ văn phòng cho doanh nghiệp. Gom nhu cầu nhiều bộ phận trong một danh sách báo giá.",
    guidance: "Một danh sách cho kỳ mua sắm tới.", article: "lap-danh-sach-van-phong-pham",
    checklist: [
      { title: "Nhu cầu từng bộ phận", text: "Tổng hợp các nhóm cần bổ sung, kiểm tra lượng còn dùng được trước khi chốt số lượng." },
      { title: "Quy cách và đóng gói", text: "Ghi khổ giấy, định lượng, màu, cỡ ngòi hoặc kiểu bìa; phân biệt gói, hộp và chiếc." },
      { title: "Kỳ mua và nơi nhận", text: "Nêu thời điểm cần, số lượng mỗi quy cách và nơi nhận trong cùng yêu cầu." },
    ],
    groups: [
      { id: "giay", name: "Giấy văn phòng", productSlug: "giay-van-phong", filter: "Giấy & viết", image: "/nhom-giay-van-phong.png", photo: true, description: "Tách từng dòng theo khổ, định lượng, số tờ mỗi gói và số gói cần mua.", examples: "Giấy in · Giấy photocopy", page: 15 },
      { id: "but", name: "Bút và dụng cụ viết", productSlug: "but-va-dung-cu-viet", filter: "Giấy & viết", image: "/nhom-but-viet.png", photo: true, description: "Ghi loại bút, màu mực, cỡ ngòi và đơn vị đóng gói cần tìm.", examples: "Bút viết · Bút đánh dấu", page: 15 },
      { id: "bia", name: "Bìa và lưu trữ hồ sơ", productSlug: "bia-va-luu-tru-ho-so", filter: "Lưu trữ & dụng cụ", image: "/nhom-bia-ho-so.png", photo: true, description: "Chọn theo khổ hồ sơ, kiểu bìa, màu và số lượng cho mỗi bộ phận.", examples: "Bìa hồ sơ · Bìa còng · Túi hồ sơ", page: 15 },
      { id: "dung-cu", name: "Dụng cụ văn phòng", productSlug: "dung-cu-van-phong", filter: "Lưu trữ & dụng cụ", image: "/nhom-dung-cu-van-phong.png", photo: true, description: "Gửi tên hoặc ảnh dụng cụ, quy cách và số lượng cần bổ sung.", examples: "Máy tính cầm tay · Dụng cụ bấm kim", page: 15 },
    ],
  },
];

// Trang đồng phục được bổ sung riêng theo yêu cầu, giữ nguyên ba lĩnh vực cung ứng chính.
linhVuc.push({
  slug: "trang-phuc-dong-phuc", name: "Trang phục & Đồng phục", shortName: "Trang phục/Đồng phục",
  description: "Từ đồng phục làm việc đến trang phục thể thao, hội nhóm. Cùng làm rõ kiểu dáng, màu sắc, kích cỡ và yêu cầu in/thêu trước khi báo giá.",
  seoTitle: "May đồng phục, in thêu logo tại Đà Nẵng | Đan Khuê",
  seoDescription: "Đồng phục lao động, áo polo, trang phục hội nhóm và thể thao, có in hoặc thêu logo theo yêu cầu. Gửi mẫu và số lượng để nhận báo giá.",
  image: "/xuong-dong-phuc.png", imageAlt: "Khu may và thêu đồng phục trong hồ sơ Đan Khuê",
  guidance: "Từ ý tưởng đến một yêu cầu rõ ràng.", article: "",
  checklist: [
    { title: "Mẫu và mục đích sử dụng", text: "Gửi hình tham khảo, kiểu áo, màu và yêu cầu chất liệu để trao đổi." },
    { title: "Bảng cỡ và số lượng", text: "Tách số lượng theo từng cỡ, kiểu nam/nữ nếu cần; thống nhất bảng cỡ trước khi chốt." },
    { title: "Nội dung in hoặc thêu", text: "Chuẩn bị tệp logo, tên/số, vị trí và kích thước mong muốn; nêu thời điểm cần nhận." },
  ],
  groups: [
    { id: "dong-phuc-lao-dong", name: "Đồng phục lao động", productSlug: "dong-phuc-lao-dong", filter: "Đồng phục làm việc", image: "/khong-gian-bao-ho.jpg", photo: true, description: "Trao đổi kiểu đồng phục công nhân, kỹ sư và yêu cầu may, in/thêu cho đơn vị.", examples: "Đồng phục công nhân · Đồng phục kỹ sư", page: 4 },
    { id: "ao-polo", name: "Áo polo đồng phục", productSlug: "ao-polo-dong-phuc", filter: "Đồng phục làm việc", image: "/nhom-ao-polo.png", description: "Gửi màu áo, kiểu cổ, bảng cỡ và vị trí logo cần thể hiện.", examples: "Áo có cổ · Màu sắc · Bảng cỡ", page: 13 },
    { id: "the-thao", name: "Trang phục thể thao", productSlug: "trang-phuc-the-thao", filter: "Thể thao & hội nhóm", image: "/nhom-trang-phuc-the-thao.png", description: "Tổng hợp số lượng theo cỡ, mẫu áo, tên và số cần in cho từng người.", examples: "Áo thể thao · Bộ thể thao · In tên, số", page: 13 },
    { id: "hoi-nhom", name: "Trang phục hội nhóm", productSlug: "trang-phuc-hoi-nhom", filter: "Thể thao & hội nhóm", image: "/nhom-trang-phuc-hoi-nhom.png", description: "Gửi mẫu tham khảo, màu, logo và số lượng dự kiến cho cả nhóm.", examples: "Áo nhóm · In/thêu theo yêu cầu", page: 13 },
  ],
});

// Tìm đường dẫn đang dùng của lĩnh vực, kể cả khi quản trị viên đã đổi slug danh mục.
export function duongDanLinhVuc(field: LinhVuc, categories: { slug: string; sector_slug: string | null }[]) {
  const sector = field.slug === "van-phong-pham" ? "van-phong-pham-tron-goi" : field.slug;
  const category = categories.find((item) => item.slug === field.slug) ?? categories.find((item) => item.sector_slug === sector);
  return `/danh-muc/${category?.slug ?? field.slug}`;
}

// Tra nhóm bằng khóa kết hợp duy nhất để giữ danh sách báo giá khi chuyển lĩnh vực.
export const tatCaNhom = linhVuc.flatMap((field) => field.groups.map((group) => ({ ...group, key: `${field.slug}/${group.id}`, field: field.name, slug: field.slug })));
