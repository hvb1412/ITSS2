# ClubMatch

**Tìm câu lạc bộ phù hợp với bạn.** MVP của Aチーム, nhóm かめ, môn ITSS2 thuộc chương trình Việt Nhật, Đại học Bách khoa Hà Nội.

Sinh viên thường phải tìm lịch, chi phí và điều kiện tham gia CLB từ nhiều nguồn. ClubMatch tập trung hồ sơ để sinh viên tìm, lọc và so sánh. Bài test 20 câu giúp sinh viên khám phá xu hướng cá nhân và nhận gợi ý CLB theo sở thích, mục tiêu và điều kiện tham gia.

## Chức năng

- **Định hướng.** Bài test gồm câu chọn một, chọn nhiều và thang Likert. Tiến độ được lưu theo phiên bản bộ câu hỏi.
- **Kết quả.** Xem hồ sơ định hướng, radar 5 xu hướng và điểm từng nhóm. Giải thích dựa trên hoạt động, kỹ năng, môi trường, lịch và chi phí trong hồ sơ CLB.
- **Hồ sơ.** Xem hình thức, hoạt động thường xuyên, kỹ năng, văn hóa, lịch, hội phí, phí gia nhập, chi phí phát sinh và điều kiện cho người mới. Hình ảnh và video hiển thị khi có dữ liệu.
- **Khám phá.** Tìm theo tên, tên viết tắt hoặc mô tả. Lọc theo lĩnh vực, lịch, mức cam kết, khoảng phí hoặc hội phí tối đa. Có bộ lọc riêng cho CLB miễn hội phí và CLB chưa cập nhật hội phí.
- **So sánh.** Chọn 2–3 CLB trên danh sách, hồ sơ hoặc kết quả. Bảng làm nổi bật những dòng có thông tin khác nhau và hiển thị điểm đánh giá, nguồn, ngày cập nhật.
- **Đánh giá.** Đọc và gửi đánh giá 1–5 sao với tên và vai trò tự khai. Biểu mẫu gợi ý nhận xét về hoạt động, chi phí, cam kết, văn hóa và trải nghiệm của người mới.
- **Nguồn và báo sai.** Xem nguồn, ngày cập nhật và gửi nội dung cần đính chính từ hồ sơ.

## Mã nguồn và PostgreSQL

| Thư mục | Công nghệ và trách nhiệm |
| --- | --- |
| `frontend/` | React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Router, Axios và Sonner. Các trang trong `src/pages` dùng API tại `src/api`. Context và localStorage lưu lựa chọn so sánh, đáp án và kết quả gần nhất. |
| `backend/` | Node.js, Express, JavaScript ES Modules, pg, dotenv, cors và nodemon. Route gọi controller, controller gọi service, service truy vấn PostgreSQL qua pg.Pool. |
| `docs/` | [REST API](docs/api.md), [cải tiến bài test](docs/orientation.md), [kiểm thử](docs/test-cases.md) và [kịch bản demo](docs/demo-script.md). |

```mermaid
flowchart LR
    Web["React / Vite"] -->|Axios / REST| API["Express"]
    API -->|pg.Pool / SQL| DB[("PostgreSQL")]
```

| Bảng | Dữ liệu |
| --- | --- |
| `clubs` | Hồ sơ, lịch, chi phí, yêu cầu, nguồn và ngày cập nhật. JSONB lưu các danh sách và tiêu chí matching bổ sung. |
| `questions` | Nội dung, tiêu chí, thứ tự, phiên bản, nhóm, loại và giới hạn lựa chọn. |
| `options` | Các lựa chọn, giá trị JSONB, tag matching và cờ loại trừ. Khóa ngoại đến `questions`. |
| `reviews` | Tên, vai trò, số sao, nhận xét và ngày đăng. Khóa ngoại đến `clubs`. |
| `reports` | ID CLB, nội dung sai và ngày gửi. Khóa ngoại đến `clubs`. |

Backend tính trung bình các câu được đánh giá trong từng nhóm, rồi tổng hợp theo trọng số 30%, 25%, 15%, 25% và 5%. Trọng số được chuẩn hóa theo các nhóm có điểm. Điểm tổng là `null` khi thiếu dữ liệu để đánh giá. Xem [cách ánh xạ và tính điểm](docs/orientation.md).

## Chạy cục bộ

Cần Node.js 22 LTS từ 22.12 trở lên hoặc một bản LTS mới hơn, npm, Git và PostgreSQL UTF-8. Có thể dùng máy local hoặc PostgreSQL cloud.

1. Tạo database trong psql hay pgAdmin.

   ```sql
   CREATE DATABASE clubmatch WITH ENCODING 'UTF8' TEMPLATE template0;
   ```

2. Tạo `backend/.env` từ [backend/.env.example](backend/.env.example) và thay `DATABASE_URL` bằng chuỗi kết nối thật. Giữ `PORT=3000` và `FRONTEND_URL=http://localhost:5173` khi chạy theo cổng mặc định. Tạo `frontend/.env` từ [frontend/.env.example](frontend/.env.example) nếu muốn thay `VITE_API_URL`. Mặc định frontend gọi `http://localhost:3000/api`.
3. Tại thư mục gốc, chạy:

   ```bash
   npm ci
   npm run setup
   npm run dev
   ```

   Frontend ở <http://localhost:5173>. Health check của Backend ở <http://localhost:3000/api/health>.

`npm run setup` cài hai ứng dụng rồi chạy schema, migration và seed. Để nâng cấp cơ sở dữ liệu đang có, chạy `npm run db:init --prefix backend` rồi `npm run db:seed --prefix backend`. Hai lệnh bổ sung hồ sơ và bộ câu hỏi phiên bản 3, đồng thời giữ các CLB, phiên bản câu hỏi cũ, đánh giá và báo cáo đã lưu. Tiến độ bài test được lưu theo phiên bản, nên người dùng bắt đầu bài test phiên bản 3 từ câu đầu. `npm run dev` khởi động ứng dụng.

```bash
npm run build
npm test
```

Để kiểm thử REST API, cấu hình `TEST_DATABASE_URL` trỏ đến một cơ sở dữ liệu PostgreSQL trống dành riêng cho kiểm thử rồi chạy `npm run test:integration --prefix backend`.

## Triển khai cho buổi demo

1. **Neon.** Tạo database UTF-8, lấy chuỗi kết nối PostgreSQL trong bảng điều khiển và giữ tham số TLS của nhà cung cấp. Đặt chuỗi kết nối trong môi trường Backend trên máy dùng để khởi tạo, rồi chạy `npm ci --prefix backend`, `npm run db:init --prefix backend` và `npm run db:seed --prefix backend`. Gói miễn phí có hạn mức lưu trữ, compute và có thể tạm dừng compute khi nhàn rỗi. [Kết nối PostgreSQL](https://neon.com/docs/connect/connect-from-any-app) · [Hạn mức Neon](https://neon.com/docs/introduction/plans)
2. **Render.** Tạo Node Web Service, liên kết repo, đặt Root Directory là `backend`, Build Command là `npm ci`, Start Command là `npm start` và Health Check Path là `/api/health`. Cấu hình `NODE_ENV=production`, `DATABASE_URL` và `FRONTEND_URL` là origin HTTPS của Vercel. Render cấp `PORT`. Dịch vụ miễn phí có thể tạm dừng sau 15 phút rảnh và mất khoảng một phút để khởi động lại. Mở health check trước phần demo để làm nóng dịch vụ. [Render Web Services](https://render.com/docs/web-services) · [Giới hạn Render Free](https://render.com/docs/free)
3. **Vercel.** Nhập repo với Root Directory là `frontend`, chọn Vite, Build Command `npm run build` và Output Directory `dist`. Đặt `VITE_API_URL=https://<backend-domain>/api`. [Cấu hình SPA](frontend/vercel.json) chuyển các đường dẫn React Router về `index.html`. [Hướng dẫn Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite)
4. Kiểm tra health, tải danh sách, hoàn thành bài test, so sánh, đăng đánh giá và báo sai trên URL HTTPS. Mở trực tiếp `/clubs/1` và tải lại `/quiz/results` để kiểm tra SPA. Nếu đổi origin frontend, cập nhật `FRONTEND_URL` trên Render.

Chuỗi kết nối PostgreSQL chỉ nằm ở Backend. Seed là bước thiết lập chủ động, tách khỏi khởi động và deploy.

## Dữ liệu và phạm vi

- Seed gồm 28 hồ sơ CLB giả lập, 20 câu hỏi, 133 lựa chọn và 29 đánh giá mẫu. Các hồ sơ dùng chung một fanpage theo cấu hình demo và mô phỏng quy trình kiểm duyệt của trưởng CLB. Cơ sở dữ liệu giữ cờ `is_demo` để phân biệt các bản ghi mẫu. Link tuyển là tùy chọn.
- Tên và vai trò người đánh giá do người dùng tự khai và được hiển thị công khai. Báo sai lưu nội dung để nhóm xem trong PostgreSQL.
- Tiến độ, kết quả và lựa chọn so sánh lưu trong trình duyệt đang dùng. Hồ sơ định hướng và radar phản ánh các câu trả lời tự đánh giá.
- Task No.1–15, No.17–18 được hiện thực trong mã nguồn. No.16 được ghi nhận trong [kết quả kiểm thử](docs/test-cases.md). No.20 có cấu hình triển khai, dữ liệu và kịch bản demo. No.19 thuộc giai đoạn sau khi cả hai nhóm hoàn thành.

<details>
<summary>Ảnh minh họa và prompt tạo ảnh</summary>

Ảnh sinh viên và các ảnh cover demo được tạo bằng công cụ imagegen tích hợp. Ảnh lưu tại `frontend/public/images/campus.webp` và `frontend/public/images/clubs/`. Ảnh `*-activity.webp` và clip `*-intro.mp4` được dùng theo nhóm lĩnh vực. Clip được dựng từ ảnh.

> Use case: photorealistic-natural. Generate one clean contact sheet for the ClubMatch Vietnamese university demo, exactly 2 columns × 3 rows of independent wide landscape photographs, edge-to-edge, no borders and no gutters. Split x at exactly 50%, y at exactly one third and two thirds. Top left: two Vietnamese university students in their twenties pair-program with laptops and paper notes at a campus workshop. Top right: small Vietnamese college language exchange group practices conversation with open notebooks. Middle left: four Vietnamese college students around a table planning a campus event, sticky notes and notebooks. Middle right: Vietnamese college student creative club rehearses or records a performance in a campus arts room, camera and microphone. Bottom left: friendly mixed Vietnamese college team warming up and passing a ball on an outdoor campus multisport court. Bottom right: Vietnamese college volunteers outdoors plant seedlings in a small campus community garden. Natural campus daylight, unstaged editorial framing, realistic clothing, each subject centered inside their own cell for wide cropping. No readable text, no logos, no watermarks, no graphic embellishments.

> Photorealistic-natural website hero asset for a Vietnamese university club discovery platform. Wide landscape 3:2, candid outdoor editorial photograph of five fictional Vietnamese college students in their early twenties at a campus club meetup, seated and gathered at a wooden picnic table, laughing and chatting naturally with notebooks and laptop, comfortable contemporary clothes, one denim blue jacket, warm sunlight, green trees and university buildings softly blurred behind, youthful, welcoming campus atmosphere, high quality modern lifestyle photography, balanced composition with people across center, no logos, no text, no watermark.

> Photorealistic-natural. A clean contact sheet with six completely separate landscape editorial photographs, precisely 2 columns and 3 rows edge-to-edge, with no borders or gutters, every cell equal sized and the seam perfectly straight at 50% width and 33.33%, 66.67% height. Each photo is an independent illustration of a fictional Vietnamese university club, use realistically depicted Vietnamese college students aged 19–23. TOP LEFT: a few programming students working on laptops in a modern computer lab, cool blue light. TOP RIGHT: students building a small robotics project on a workbench with circuit boards. MIDDLE LEFT: Japanese language exchange, three students meeting over notebooks. MIDDLE RIGHT: young student photographer with a camera in a bright creative room. BOTTOM LEFT: students outdoors on campus organizing a community volunteering event. BOTTOM RIGHT: college club musicians rehearsing with guitar and keyboard. No design elements, no text, no logos, no watermark. Strong recognizable subjects centered within each cell so each cell crops cleanly to 2:1.

</details>
