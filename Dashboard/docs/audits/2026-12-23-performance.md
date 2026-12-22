# Kết quả tối ưu Dashboard ngày 23/12/2026

Mốc trước là bản build trên máy sau khi dọn mã cũ. Mốc sau là bản dựng bằng `npm run quality:check`. Máy chạy Windows, Node 24.16.0, Vitest 4.1.12, Vite 8.3.5 và Microsoft Edge.

## Dung lượng và xử lý số

| Chỉ số | Trước | Sau | Thay đổi |
|---|---:|---:|---:|
| Tài nguyên trang chủ 1440 × 900, byte | 8.143.573 | 2.361.697 | −71,0% |
| Tài nguyên trang chủ 390 × 900, byte | 2.552.812 | 1.050.037 | −58,9% |
| Tài nguyên trang dữ liệu kịch bản 1, byte | 698.247 | 698.272 | +25 byte |
| Lượt tạo Intl.NumberFormat trên trang dữ liệu kịch bản 1 | 292 | 3 | −99,0% |
| Tổng dung lượng dist, byte | 354.843.014 | 349.061.078 | −1,63% |

Chạy Vite preview trên máy, xen kẽ bản trước và sau 5 lần mỗi bản. Mỗi lần mở riêng ba trang bằng ngữ cảnh Edge mới, giảm chuyển động. Truy cập `/#home` ở hai chiều rộng trên và `/#scenario-1-data-overview` ở 1440 px. Đợi nội dung, phông chữ, buộc ảnh hiển thị tải đủ bằng eager và decode, rồi đợi networkidle. Cộng encodedBodySize từ performance.getEntriesByType('resource'), không tính HTML chính hay header. Đếm các lệnh new Intl.NumberFormat bằng Proxy cài trước khi ứng dụng chạy.

Cả 5 lượt mỗi bản cho số liệu giống nhau. Không có lỗi JavaScript hoặc phản hồi HTTP ngoài 2xx trong 30 lần mở. So sánh SHA-256 của document.body.innerText, số hàng và chiều rộng ảnh hiển thị cho kết quả khớp theo từng trang. Bảng dữ liệu có 6 hàng ở cả hai bản. Mã băm văn bản theo thứ tự desktop, mobile và dữ liệu kịch bản 1 là

~~~
9b635af460b11c81709eb30642f3927115831c97202d4448da574750ef457cad
20771cf4df24ba5cf4a3e7cf8f87d0bf4dfd1272f42271118a37cd1f5aa1a20a
bbd2950cb02ded6a137c1b8c8f8eb41e1e582f5e240c6e7e4e24a3a7c8326bea
~~~

Chín ảnh WebP bổ sung 1.647.970 byte vào cây mã nguồn để giữ ảnh gốc cho lần tạo lại. WebP có nén mất dữ liệu. Phép đo phản ánh dung lượng tài nguyên toàn trang sau khi tải ảnh, chưa đo tốc độ trên mạng thực hay độ giống từng điểm ảnh.

## Thời gian chạy 21 test dữ liệu

Giữ nguyên mã ứng dụng và các assertion cuối cùng. Đổi duy nhất cấu hình Vitest giữa bản cũ dùng jsdom và bản mới dùng Node cho tệp .test.ts. Chạy xen kẽ trong tiến trình mới, ghi Duration do Vitest báo. Cả 10 lượt đều đạt 21/21.

| Môi trường | Lượt 1 | Lượt 2 | Lượt 3 | Lượt 4 | Lượt 5 | Trung vị |
|---|---:|---:|---:|---:|---:|---:|
| jsdom, giây | 5,60 | 5,05 | 6,48 | 6,52 | 5,93 | 5,93 |
| Node, giây | 1,68 | 2,06 | 1,36 | 1,54 | 1,62 | 1,62 |

Thời gian trung vị giảm 72,7% nhờ bỏ khởi tạo DOM và Testing Library cho nhóm này. Lệnh chạy từ Dashboard với từng cấu hình là

~~~sh
npm test -- --run --maxWorkers=2 tests/model-data.test.ts tests/year-ticks.test.ts tests/scenario1-comparison.test.ts tests/i18n-coverage.test.ts
~~~

## Kiểm tra hồi quy

- `npm run quality:check` đạt định dạng, ESLint, TypeScript, 88 test trong 17 tệp, 4 test công cụ, kiểm tra tham chiếu và build. Riêng Vitest chạy 23,24 giây ở lần này. Chưa đo mức cải thiện cho toàn bộ bộ test.
- `npm run e2e -- --workers=2` đạt 21/21 trên Edge. Khi 4174 bận, Vite chọn 4175 và Playwright dùng đúng địa chỉ đó.
- Hai ca ban đầu thất bại ở biểu đồ lợi nhuận. Test giá trị âm nay dùng dữ liệu âm có kiểm soát vì giá trị thật đều dương. Ca nhãn theo mùa giữ nguyên kiểm tra hình học tại 320 và 375 px. Khoảng cách cột nay phụ thuộc chế độ hiển thị. Kiểm tra trình duyệt bao phủ kích thước nhãn thực tế mà lint tĩnh không xác định được.
