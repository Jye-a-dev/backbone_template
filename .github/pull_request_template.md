## Mô tả thay đổi (Description)

<!-- Tóm tắt ngắn gọn thay đổi và bối cảnh (feature / bugfix / strangler-fig migration) -->

## Loại thay đổi (Type of Change)

- [ ] `feat`: Tính năng mới
- [ ] `fix`: Sửa lỗi
- [ ] `refactor`: Tái cấu trúc mã nguồn (không đổi hành vi)
- [ ] `docs`: Cập nhật tài liệu
- [ ] `chore`: Cấu hình, dependencies, tooling

## Checklist kiểm tra (Quality Gates)

- [ ] `npm run type-check` pass không lỗi TypeScript strict
- [ ] `npm run lint` pass không lỗi/warning ESLint
- [ ] `npm run build` thành công
- [ ] View Backbone mới/sửa có dùng `this.listenTo()` và cleanup child views trong `remove()`
- [ ] Dữ liệu đầu vào/API được validate qua Zod schema (tại `parse()` hoặc API client)
- [ ] Không chèn HTML thô chưa escape (`innerHTML` / template string chứa user data)
