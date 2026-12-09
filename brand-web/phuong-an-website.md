# Phương án cấu trúc và nội dung website Đan Khuê

**Đề xuất ra mắt gồm 9 trang chính, 2 mẫu trang chi tiết và 2 trang hỗ trợ.** Ba trụ cột có lối vào riêng vì người mua cần những thông tin khác nhau để chọn hàng. Tất cả dùng chung dữ liệu sản phẩm và một luồng báo giá. Tin tức có vị trí trên menu chính để khách hàng đọc hướng dẫn mua sắm, theo dõi hoạt động của Đan Khuê và đi tiếp đến nhóm hàng liên quan.

## Điều hướng và phạm vi ra mắt

Thanh điều hướng gồm **Trang chủ · Sản phẩm · Năng lực · Tin tức · Liên hệ**. Mục Sản phẩm mở ra **Tất cả sản phẩm** và ba trụ cột. Tìm kiếm theo tên hoặc mã hàng mở kết quả trong trang Tất cả sản phẩm. Nút **Nhận báo giá** mở danh sách đang chọn kèm biểu mẫu. Khi đã có sản phẩm trong danh sách, nút hiển thị số dòng hàng đã chọn.

| Trang chính | Đường dẫn đề xuất | Nội dung và hành động chính |
| --- | --- | --- |
| Trang chủ | `/` | Giới thiệu một đầu mối cung ứng, dẫn vào ba trụ cột, giới thiệu quy trình báo giá và bằng chứng năng lực. Hành động chính là **Nhận báo giá**. |
| Tất cả sản phẩm | `/san-pham` | Tìm theo tên, mã SKU hoặc thương hiệu. Lọc theo lĩnh vực, nhóm hàng và thuộc tính có dữ liệu. Mở chi tiết hoặc thêm mặt hàng vào yêu cầu báo giá khi đã đủ thông tin. |
| Bảo hộ lao động | `/bao-ho-lao-dong` | Giới thiệu nhóm bảo hộ theo công việc và bộ phận cần bảo vệ. Cho khách mở danh mục đã lọc, đối chiếu thông số hoặc gửi nhu cầu theo vị trí làm việc. |
| Thiết bị vật tư | `/thiet-bi-vat-tu` | Hiển thị nhóm hàng theo công dụng và quy cách. Cho khách tìm mã hàng, tra thông số hoặc gửi yêu cầu khi chỉ có thông số cần đáp ứng. |
| Văn phòng phẩm trọn gói | `/van-phong-pham-tron-goi` | Giới thiệu danh mục tiêu hao, đơn vị đóng gói và cách gửi danh sách mua định kỳ. Hỗ trợ yêu cầu theo nhu cầu của văn phòng, trường học hoặc đơn vị mua tập trung. |
| Năng lực | `/nang-luc` | Trình bày hồ sơ doanh nghiệp, quy trình phục vụ, hình ảnh, chứng nhận đã được duyệt và liên kết tới hồ sơ công khai. |
| Tin tức | `/tin-tuc` | Tổng hợp hướng dẫn chọn hàng, kiến thức mua sắm và tin Đan Khuê. Lọc theo chủ đề trên cùng trang và mở bài viết. |
| Liên hệ | `/lien-he` | Hiển thị kênh liên hệ, địa chỉ, giờ làm việc và thông tin pháp lý đã xác nhận. Dẫn khách sang báo giá khi mục đích là hỏi hàng hoặc hỏi giá. |
| Yêu cầu báo giá | `/yeu-cau-bao-gia` | Cho khách chỉnh danh sách sản phẩm hoặc mô tả nhu cầu, nhập thông tin công ty, gửi và nhận mã yêu cầu. |

Hai mẫu dùng chung là **Chi tiết sản phẩm** (`/san-pham/[ten-san-pham]`) và **Chi tiết bài viết** (`/tin-tuc/[ten-bai-viet]`). Mỗi bản ghi có đường dẫn riêng để chia sẻ. Hai trang hỗ trợ là **Chính sách bảo mật**, đặt ở chân trang và cạnh biểu mẫu, cùng **trang 404**, dẫn khách về trang chủ hoặc tìm sản phẩm. Trạng thái gửi thành công hiển thị ngay trên trang báo giá. Các nhóm con và chuyên mục ban đầu được thể hiện bằng bộ lọc hoặc liên kết tới phần tương ứng trong trang.

## Nội dung từ trang chủ đến danh mục chuyên ngành

### Trang chủ

1. Giới thiệu ngắn Đan Khuê phục vụ ai, cung ứng những nhóm hàng nào và khách có thể gửi yêu cầu theo cách nào.
2. Đặt ba lối vào **Bảo hộ lao động**, **Thiết bị vật tư** và **Văn phòng phẩm trọn gói** ngay sau phần mở đầu. Mỗi lối vào có tên, vài nhóm hàng đã có dữ liệu và một liên kết đến trang chuyên ngành.
3. Giới thiệu quy trình từ gửi nhu cầu đến tư vấn và báo giá. Chọn vài sản phẩm hoặc nhóm hàng có dữ liệu thật để khách đi thẳng vào danh mục.
4. Tóm tắt năng lực bằng hồ sơ, hình ảnh hoặc chứng nhận phù hợp rồi dẫn đến trang Năng lực. Dùng bài viết hữu ích để giải đáp câu hỏi thường gặp trước khi đặt hàng.

Trên điện thoại, khách mở được từng trụ cột từ trang chủ bằng một lần chạm. Ô tìm kiếm và danh sách báo giá phải dễ tiếp cận trong lúc khách chuyển giữa danh mục, sản phẩm và bài viết.

### Ba trụ cột dùng chung dữ liệu sản phẩm

Các nhóm hàng và thuộc tính dưới đây là ví dụ để định hướng nhập liệu. Danh mục công khai lấy từ danh sách mã hàng được Đan Khuê xác nhận.

| Trụ cột | Câu hỏi của người mua | Cách tổ chức nội dung và bộ lọc |
| --- | --- | --- |
| Bảo hộ lao động | Loại bảo hộ nào phù hợp với công việc, kích cỡ và thông số cần có? | Nhóm hàng ví dụ gồm mũ, giày, găng và quần áo bảo hộ. Ưu tiên nhóm hàng, kích cỡ, chất liệu và tiêu chuẩn được ghi trong tài liệu của nhà sản xuất. Trang dẫn tới hướng dẫn đọc thông số hoặc yêu cầu tư vấn theo công việc. |
| Thiết bị vật tư | Có đúng mã, quy cách hoặc kích thước cần thay thế không? | Nhóm theo công dụng thực tế. Lọc theo mã, quy cách, kích thước, đơn vị hoặc thuộc tính có ý nghĩa trong từng nhóm. Liên kết tài liệu kỹ thuật và hiển thị thông tin tương thích khi có nguồn xác nhận. |
| Văn phòng phẩm trọn gói | Có thể gộp các mặt hàng tiêu hao và gửi danh sách mua theo kỳ như thế nào? | Nhóm theo nhu cầu sử dụng, quy cách đóng gói và đơn vị tính. Đưa ví dụ cách chuẩn bị danh sách mua, số lượng và tần suất đặt. Liên kết tới biểu mẫu báo giá điền sẵn lĩnh vực. |

Mỗi trang trụ cột có phần giới thiệu chuyên ngành, nhóm hàng, lối vào danh mục đã lọc, tài liệu hoặc bài viết liên quan và hành động báo giá. Một sản phẩm có một hồ sơ và một đường dẫn chi tiết, kể cả khi xuất hiện trong kết quả tìm kiếm, trang chuyên ngành và Tin tức.

### Mẫu chi tiết sản phẩm

- Phần đầu gồm ảnh thật, tên, mã SKU, quy cách hoặc biến thể, đơn vị tính, tình trạng hàng và hành động **Thêm vào yêu cầu báo giá**. Dùng **Liên hệ nhận giá** cho sản phẩm chưa có bảng giá công khai.
- Phần đối chiếu gồm bảng thông số, tài liệu kỹ thuật nếu có và sản phẩm cùng nhóm. Khách chọn đúng biến thể và số lượng trước khi thêm. Nếu biến thể chưa xác định được, khách có thể ghi yêu cầu để Đan Khuê kiểm tra.
- Khi hết kết quả tìm kiếm, hiển thị cách bỏ bớt bộ lọc, thử tìm bằng mã hoặc gửi nhu cầu. Khi danh mục tạm thời gặp lỗi, cho phép tải lại và dẫn sang biểu mẫu báo giá.

## Năng lực và liên hệ

Trang **Năng lực** dùng để người mua kiểm tra doanh nghiệp trước khi gửi danh sách hàng. Nội dung gồm phạm vi cung ứng, quy trình tiếp nhận và xử lý yêu cầu, hồ sơ năng lực và minh chứng. Chọn tư liệu từ `Profile` theo từng nội dung. Đối chiếu phạm vi áp dụng và hiệu lực của chứng nhận trước khi đưa vào trang. Các cam kết về thời gian, khu vực phục vụ hoặc giao nhận dựa trên thông tin đã được duyệt.

Trang **Liên hệ** phục vụ câu hỏi chung và giúp khách chọn đúng kênh. Dùng hotline, email, địa chỉ và giờ làm việc đã xác nhận. Có thể hiển thị bản đồ khi địa điểm được duyệt. Khách cần báo giá đi qua cùng biểu mẫu báo giá dùng trên toàn website để đội tiếp nhận theo dõi trong một hàng đợi.

## Tin tức và tư vấn mua hàng

Menu dùng nhãn **Tin tức**. Trang có thể dùng tiêu đề **Tin tức và tư vấn mua hàng** để khách biết có cả bài hướng dẫn. Mỗi bài có một nhóm nội dung chính và có thể gắn trụ cột liên quan.

| Nhóm nội dung | Chủ đề khởi đầu đề xuất | Điểm đến sau khi đọc |
| --- | --- | --- |
| Hướng dẫn chọn hàng | Cách đọc thông số và chọn kích cỡ giày bảo hộ theo tài liệu nhà sản xuất. | Nhóm giày bảo hộ hoặc sản phẩm được nhắc tới. |
| Hướng dẫn chọn hàng | Những thông số cần ghi khi hỏi mua vật tư thay thế. | Nhóm thiết bị vật tư hoặc biểu mẫu gửi thông số. |
| Kiến thức mua sắm | Cách lập danh sách văn phòng phẩm mua định kỳ theo bộ phận và đơn vị đóng gói. | Văn phòng phẩm trọn gói hoặc biểu mẫu báo giá. |
| Tin Đan Khuê | Cập nhật hoạt động, hồ sơ hoặc danh mục khi có thông tin được xác nhận. | Trang Năng lực hoặc danh mục liên quan. |

Mục tiêu ban đầu là **3–5 bài thực chất**, ưu tiên có một chủ đề hữu ích cho mỗi trụ cột. Mỗi mẫu bài có tiêu đề, tóm tắt, ngày đăng hoặc cập nhật, nguồn cho thông tin kỹ thuật và liên kết đi tiếp phù hợp. Trang tổng hợp có một nhóm bài nổi bật và danh sách bài gần đây. Trang chủ và trang chuyên ngành lấy các bài liên quan từ cùng kho bài viết.

Quy trình biên tập đề xuất gồm soạn nháp, kiểm tra thông tin và quyền sử dụng ảnh, duyệt kỹ thuật khi cần, rồi xuất bản. Người phụ trách nội dung rà soát lại bài khi thông số, danh mục hoặc chứng nhận thay đổi.

## Hai cách gửi yêu cầu báo giá

1. **Khách đã biết mã hoặc đã chọn được sản phẩm.** Tìm mã → đối chiếu thông số → chọn quy cách và số lượng → kiểm tra danh sách → gửi. Danh sách có thể chứa hàng của cả ba trụ cột và cho phép sửa số lượng hoặc ghi chú trước khi gửi.
2. **Khách có nhu cầu nhưng chưa biết mã hàng.** Mở trang chuyên ngành hoặc bấm **Nhận báo giá** → mô tả mặt hàng, công việc hoặc quy cách cần đáp ứng → gửi. Khi vào từ trang chuyên ngành, biểu mẫu chọn sẵn lĩnh vực tương ứng và khách có thể chỉnh lại.

Biểu mẫu dùng các trường đề xuất gồm tên doanh nghiệp, người liên hệ, số điện thoại hoặc email, và thông tin hàng cần mua. Nếu hỗ trợ tải danh sách đính kèm, cần xác định định dạng, giới hạn dung lượng và cách đội báo giá truy cập tệp trước khi mở tính năng. Khi gửi thành công, hệ thống lưu yêu cầu, hiển thị mã yêu cầu và chuyển đến người phụ trách. Gửi email xác nhận khi khách cung cấp email. Nếu gửi lỗi, giữ danh sách hàng và các trường đã nhập để khách thử lại.

## Dữ liệu và người phụ trách

| Nhóm dữ liệu | Nội dung cần chuẩn bị | Đầu mối đề xuất |
| --- | --- | --- |
| Nhận diện và liên hệ | Logo, tên pháp lý, địa chỉ, hotline, email, giờ làm việc, kênh liên hệ theo mục đích. | Đại diện Đan Khuê duyệt thông tin công khai. |
| Danh mục sản phẩm | Danh sách nhóm hàng, SKU, tên, ảnh, quy cách, đơn vị, tình trạng, thông số và tài liệu nếu có. | Người quản lý hàng hóa xác nhận dữ liệu, người biên tập chuẩn hóa. |
| Hồ sơ năng lực | Hồ sơ, ảnh đã duyệt, phạm vi và hiệu lực chứng nhận, bằng chứng theo từng tuyên bố. | Đại diện Đan Khuê duyệt nội dung công bố. |
| Bài viết | Chủ đề theo ba trụ cột, nguồn kỹ thuật, ảnh có quyền dùng và đường dẫn đến danh mục. | Người biên tập soạn, người phụ trách chuyên môn duyệt khi cần. |
| Báo giá | Kênh nhận, người xử lý, thông tin tối thiểu và mẫu xác nhận cho khách. | Đội kinh doanh thống nhất quy trình và thử nhận yêu cầu. |

## Trình tự triển khai và nghiệm thu

| Bước | Công việc | Điều kiện hoàn thành |
| --- | --- | --- |
| 1. Chốt nhóm hàng và dữ liệu | Xác định nhóm hàng có thể ra mắt, chọn SKU thật đại diện cho ba trụ cột, duyệt tư liệu năng lực, thông tin liên hệ và chủ đề bài viết. | Có dữ liệu đủ để thiết kế nhóm hàng, bộ lọc và chi tiết sản phẩm. |
| 2. Dựng điều hướng và danh mục | Tạo trang chủ, ba trang trụ cột, catalogue, mẫu chi tiết và tìm kiếm. Thiết lập cấu trúc nội dung dùng chung. | Khách tìm được theo tên và SKU, mở đúng trang chi tiết và chuyển qua lại giữa nhóm hàng với bộ lọc tương ứng. |
| 3. Nối báo giá và xuất bản nội dung | Hoàn thiện biểu mẫu, tiếp nhận yêu cầu, trang Năng lực, Liên hệ, Tin tức và bài viết. | Đội phụ trách nhận được cả yêu cầu có SKU lẫn yêu cầu mô tả, khách nhận được mã và các bài dẫn tới đích phù hợp. |
| 4. Kiểm tra trước công khai | Thử từ trang chủ, kết quả tìm kiếm và bài viết. Kiểm tra điện thoại, bàn phím, trạng thái rỗng, lỗi gửi, thông tin công khai và đường dẫn. | Dữ liệu biểu mẫu được giữ khi lỗi, các thông tin trên website đã được duyệt và người nhận báo giá đã thử luồng thực tế. |

Sau khi ra mắt, ưu tiên mở trang nhóm hàng, trang theo ngành phục vụ hoặc trang chuyên mục Tin tức riêng khi nhóm đó có nhu cầu truy cập rõ ràng, đủ nội dung và dữ liệu riêng, đồng thời có người cập nhật. Có thể đánh giá qua lượt tìm theo nhóm hàng, truy vấn không có kết quả, yêu cầu báo giá thực tế và các bài được khách đọc trước khi hỏi hàng.

Tài liệu đối chiếu gồm [định hướng sản phẩm](../PRODUCT.md), [kế hoạch website](plan.md) và [quy tắc triển khai](quy-tac.md).
