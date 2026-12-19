# CẬP NHẬT SẢN PHẨM MVP CLUBMATCH SAU SOLUTION INTERVIEW LẦN 2

## 1. Nhiệm vụ

Hãy đọc mã nguồn hiện tại của website ClubMatch và cập nhật trực tiếp sản phẩm dựa trên kết quả phỏng vấn lần 2 của Aチーム, nhóm かめ, môn ITSS2.

Đây là sản phẩm MVP phục vụ môn học về quy trình phát triển sản phẩm, không phải sản phẩm thương mại. Mục tiêu là cải thiện giải pháp dựa trên phản hồi của người dùng và kiểm chứng các thay đổi sau phỏng vấn.

Tận dụng những chức năng đã hoàn thiện theo prompt-itss.md. Chỉ bổ sung hoặc sửa những phần chưa đáp ứng các yêu cầu dưới đây, không xây dựng lại toàn bộ dự án.

## 2. Các chức năng cần cập nhật

Căn cứ: sheet **2回目のソリューションインタビューサマリ（Aチーム）**, phần **MVP修正方針** (D13:D19).

### 2.1. Hồ sơ chi tiết CLB – Ưu tiên cao nhất

Căn cứ: 7/12 người ưu tiên mở rộng hồ sơ CLB; 5/12 người muốn bổ sung thông tin chi tiết.

Giữ các thông tin hiện có và bổ sung hoặc trình bày rõ hơn:

- Nội dung hoạt động, hình thức và các hoạt động thường xuyên của CLB.
- Chi phí tham gia: hội phí, chi phí gia nhập và các khoản phí phát sinh nếu có.
- Những kỹ năng sinh viên có thể học được khi tham gia.
- Văn hóa, môi trường hoạt động và cách thành viên hỗ trợ nhau.
- Yêu cầu tuyển thành viên, điều kiện đối với người chưa có kinh nghiệm.
- Hình ảnh và video hoạt động nếu có.

Các thông tin này cần được trình bày dễ hiểu để sinh viên đánh giá CLB có phù hợp với bản thân hay không. Thông tin chưa biết thì ghi “Chưa cập nhật”; dữ liệu minh họa cần được phân biệt với thông tin thật.

### 2.2. Bài test định hướng

Căn cứ: 4/12 người muốn bổ sung câu hỏi hoặc lựa chọn.

Kiểm tra bộ câu hỏi hiện tại và cải thiện những phần còn thiếu:

- Hình thức hoạt động yêu thích.
- Tính cách và phong cách hoạt động.
- Môi trường CLB mong muốn.
- Thời gian rảnh, mức độ linh hoạt và ngân sách tham gia.

Ưu tiên cải tiến các câu hỏi và đáp án hiện có. Chỉ thêm câu hỏi nếu thật sự cần thiết, tránh làm bài test dài hoặc khó sử dụng. Đồng thời cập nhật logic matching tương ứng với nội dung bổ sung.

### 2.3. Kết quả đề xuất CLB (Matching)

Căn cứ: 5/12 người muốn giải thích kết quả cụ thể hơn.

Giữ thuật toán matching hiện tại và cải thiện cách hiển thị kết quả:

- Hiển thị mức độ phù hợp tổng thể và theo từng tiêu chí.
- Giải thích rõ tại sao CLB phù hợp với sở thích, mục tiêu, tính cách và điều kiện của người dùng.
- Chỉ ra cụ thể những điểm chưa phù hợp, chẳng hạn lịch sinh hoạt trùng, chi phí vượt ngân sách hoặc môi trường hoạt động chưa phù hợp.
- Sử dụng thông tin thực tế có trong dữ liệu CLB để giải thích, không chỉ đưa ra nhận xét chung chung.

Ví dụ: “Bạn có ngân sách 100.000đ/tháng, nhưng hội phí của CLB là 150.000đ/tháng”, thay vì chỉ ghi “Chi phí chưa phù hợp”.

### 2.4. So sánh CLB

Căn cứ: 4/12 người muốn cải thiện tiêu chí và cách hiển thị.

Giữ chức năng so sánh từ 2–3 CLB, bổ sung các thông tin mới từ hồ sơ CLB, đặc biệt là:

- Nội dung hoạt động.
- Chi phí.
- Lịch sinh hoạt.
- Điều kiện tham gia.
- Văn hóa và môi trường hoạt động.

Làm nổi bật những thông tin có sự khác biệt giữa các CLB để người dùng dễ dàng đối chiếu và tự đưa ra lựa chọn.

### 2.5. Danh sách, tìm kiếm và bộ lọc CLB

Căn cứ: có ý kiến muốn tăng số lượng CLB và cải thiện bộ lọc chi phí.

- Bổ sung thêm dữ liệu CLB đa dạng để sinh viên có nhiều lựa chọn hơn.
- Giữ các chức năng tìm kiếm và bộ lọc hiện tại.
- Cải thiện bộ lọc chi phí để người dùng có thể thiết lập ngân sách cụ thể hơn.
- Phân biệt CLB miễn phí với CLB chưa có thông tin chi phí.

Không bắt buộc một số lượng CLB cụ thể; bổ sung dữ liệu phù hợp với phạm vi demo MVP.

### 2.6. Đánh giá CLB

Căn cứ: 4/12 người muốn nội dung đánh giá cụ thể hơn.

Giữ chức năng đánh giá hiện tại, bổ sung hướng dẫn để thành viên hoặc cựu thành viên có thể chia sẻ về:

- Trải nghiệm tham gia hoạt động.
- Chi phí và mức độ cam kết.
- Văn hóa, môi trường CLB và trải nghiệm của người mới.

Tiếp tục hiển thị số sao, tên, vai trò, nội dung, số lượt đánh giá và ngày đăng. Không cần xây dựng hệ thống xác minh danh tính hoặc đăng nhập.

## 3. Các chức năng giữ nguyên

- Hiển thị nguồn thông tin CLB và ngày cập nhật.
- Báo cáo thông tin chưa chính xác.
- Các chức năng hiện tại đã hoạt động tốt và không cần thay đổi theo kết quả phỏng vấn.

Chưa cần thêm chức năng lưu CLB hoặc thông báo tuyển thành viên vì chưa được lựa chọn trong phương châm chỉnh sửa của Aチーム lần này.

## 4. Yêu cầu khi cập nhật

- Ưu tiên hoàn thiện thông tin chi tiết CLB trước, sau đó cải tiến bài test, matching, so sánh, bộ lọc và đánh giá.
- Giữ nguyên công nghệ, cấu trúc dự án và phong cách giao diện hiện tại; chỉ sửa những phần cần thiết.
- Cập nhật cả Frontend, Backend và Database nếu cần để chức năng hoạt động thực tế. Không chỉ thay đổi giao diện hoặc sử dụng Mock Data ở Frontend.
- Viết code đơn giản, dễ đọc, phù hợp trình độ sinh viên IT. Không overengineering, không áp dụng thuật toán hoặc kiến trúc phức tạp không cần thiết.
- Tận dụng dữ liệu và component hiện có, không xóa dữ liệu đang sử dụng.
- Không tự ý mở rộng sản phẩm ngoài phạm vi MVP của Aチーム.

## 5. Kiểm tra và báo cáo

Sau khi cập nhật, hãy chạy thử các chức năng đã thay đổi, kiểm tra chúng hoạt động với dữ liệu thực tế của ứng dụng và bảo đảm các chức năng cũ vẫn hoạt động bình thường.

Tóm tắt ngắn gọn các chức năng đã cải thiện, phản hồi phỏng vấn tương ứng và kết quả kiểm tra. Nếu có phần chưa hoàn thành, ghi rõ.

Hãy trực tiếp cập nhật sản phẩm hiện tại theo các yêu cầu trên để nhóm có thể demo MVP sau Solution Interview lần 2. Tập trung vào việc phản hồi đúng nhu cầu người dùng, không cần biến ClubMatch thành sản phẩm chuyên nghiệp ngoài doanh nghiệp.
