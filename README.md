# Backbone.js Modernized Template (`backbone_template`)

> [!WARNING]
> **Lưu ý kiến trúc (Maintenance-Only):** **Backbone.js chỉ ở trạng thái bảo trì (maintenance-only)** và **không được khuyến nghị cho các dự án greenfield mới** (hãy ưu tiên React, Vue, Svelte, Angular hoặc SolidJS cho dự án mới). Template này được thiết kế để:
>
> 1. Hiện đại hóa các ứng dụng Backbone.js cũ theo chiến lược **Strangler Fig** (bọc bằng Vite + ESM + TypeScript Strict + Zod + Tailwind CSS v4 trước khi thay thế từng phần).
> 2. Tham khảo mô hình **Classical MVC** (`Model` — `Collection` — `View` — `Router`) sạch sẽ, không rò rỉ bộ nhớ và an toàn trước XSS.

---

## Phiên bản thư viện đã cài đặt

| Gói / Công cụ                               | Phiên bản (`package.json`)       | Vai trò                                                           |
| :------------------------------------------ | :------------------------------- | :---------------------------------------------------------------- |
| `backbone`                                  | `^1.6.1`                         | Core MVC (`Model`, `Collection`, `View`, `Router`, `Events`)      |
| `underscore`                                | `^1.13.9`                        | Thư viện tiện ích bắt buộc của Backbone                           |
| `jquery`                                    | `^4.1.0`                         | DOM & event delegation cho `Backbone.View` (`Backbone.$ = $`)     |
| `typescript`                                | `^6.0.3`                         | Kiểm tra kiểu tĩnh nghiêm ngặt (`strict: true`)                   |
| `vite`                                      | `^8.4.5`                         | Build tool & Dev server ESM tốc độ cao                            |
| `tailwindcss` / `@tailwindcss/vite`         | `^4.3.5`                         | Tailwind CSS v4 (zero-config `@import "tailwindcss";`)            |
| `zod`                                       | `^4.6.7`                         | Validate biến môi trường, API payload & `Model.parse()`           |
| `lucide-static`                             | `^1.96.0`                        | SVG icon tĩnh, render an toàn qua `DOMParser`                     |
| `clsx` / `tailwind-merge`                   | `^2.1.1` / `^3.7.3`              | Gộp class Tailwind qua helper `cn()`                              |
| `eslint` / `typescript-eslint`              | `^10.17.0` / `^8.77.0`           | Linter Flat Config (`eslint.config.mjs`)                          |
| `prettier` / `prettier-plugin-tailwindcss`  | `^3.10.3` / `^0.8.1`             | Format mã nguồn & tự động sắp xếp class Tailwind                  |
| `husky` / `lint-staged` / `@commitlint/cli` | `^9.1.7` / `^17.7.1` / `^21.3.0` | Git hooks (`pre-commit`, `commit-msg` chuẩn Conventional Commits) |

---

## Yêu cầu hệ thống

- **Node.js:** `>= 22.x` (khớp `.nvmrc`)
- **npm:** `>= 10.x` (Windows PowerShell chặn `npm.ps1` hãy dùng `npm.cmd` / `npx.cmd`)
- **Git:** `>= 2.x`

---

## Khởi chạy nhanh (Quick Start)

```bash
# 1. Cài đặt dependencies
npm install

# 2. Tạo file môi trường từ mẫu (nếu chưa có)
cp .env.example .env

# 3. Khởi chạy dev server tại http://localhost:5000
npm run dev
```

Mở trình duyệt tại: **`http://localhost:5000`**

---

## Biến môi trường (`.env`)

| Biến                | Mặc định (`.env.example`)   | Mô tả                                                                             |
| :------------------ | :-------------------------- | :-------------------------------------------------------------------------------- |
| `PORT`              | `5000`                      | Cổng chạy `vite dev` và `vite preview` (đọc qua `loadEnv` trong `vite.config.ts`) |
| `VITE_APP_URL`      | `http://localhost:5000`     | URL gốc của ứng dụng frontend (validate bởi Zod tại `src/config/env.ts`)          |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL của REST API backend (validate bởi Zod tại `src/config/env.ts`)          |

---

## Cấu trúc thư mục & Quy tắc đặt file

```text
backbone_template/
├── .github/
│   └── pull_request_template.md    # Mẫu PR chuẩn cho team
├── .husky/
│   ├── commit-msg                  # Kiểm tra Conventional Commits
│   └── pre-commit                  # Chạy lint-staged trước khi commit
├── .vscode/                        # Đồng bộ formatOnSave + ESLint auto-fix
├── src/
│   ├── components/ui/              # UI primitives tái sử dụng (button, badge, icon)
│   ├── config/env.ts               # Fail-fast Zod validation cho import.meta.env
│   ├── features/
│   │   └── example/                # Feature module chuẩn MVC hiện đại hóa
│   │       ├── api/                # Giao tiếp HTTP + fallback demo
│   │       ├── models/             # Backbone.Model & Collection (validate tại parse())
│   │       ├── schemas/            # Zod schemas dùng chung cho API & Form
│   │       ├── services/           # Business orchestration giữa API & Collection
│   │       ├── types/              # TypeScript interfaces/types của feature
│   │       └── views/              # Backbone.View (listenTo + remove() cleanup, XSS-safe)
│   ├── lib/http-client.ts          # Typed fetch wrapper + timeout + Zod schema parsing
│   ├── styles/global.css           # Tailwind CSS v4 (@import "tailwindcss";)
│   ├── types/api.ts                # Kiểu dữ liệu API dùng chung
│   ├── utils/
│   │   ├── cn.ts                   # clsx + tailwind-merge
│   │   └── dom.ts                  # escapeHtml & DOM builder an toàn XSS
│   ├── app.ts                      # Bootstrap ứng dụng, gắn Backbone.$ = $, mount shell
│   ├── main.ts                     # Entry point & error boundary cấp root
│   └── router.ts                   # Thin Backbone.Router điều phối view
├── AGENTS.md                       # Quy tắc kiến trúc dành cho AI coding agents
├── CLAUDE.md                       # Tham chiếu @AGENTS.md
├── eslint.config.mjs               # ESLint Flat Config + typescript-eslint + Prettier
├── tsconfig.json                   # TypeScript 6 strict mode (paths @/* không dùng baseUrl)
└── vite.config.ts                  # Vite + @tailwindcss/vite + alias @/* + loadEnv PORT
```

**Nguyên tắc đặt file:**

- Code theo từng nghiệp vụ đặt trong `src/features/<tên-feature>/` (tách rõ `models/`, `views/`, `schemas/`, `api/`, `services/`, `types/`).
- Không nhồi logic nghiệp vụ vào `src/router.ts` hoặc `src/app.ts`.
- Mọi View con phải được lưu tham chiếu và gọi `.remove()` trước khi render lại hoặc khi View cha bị hủy (`override remove()`).

---

## Các lệnh npm (Scripts)

| Lệnh                 | Mô tả                                                   |
| :------------------- | :------------------------------------------------------ |
| `npm run dev`        | Chạy Vite dev server (mặc định port `5000` từ `.env`)   |
| `npm run build`      | Build production vào thư mục `dist/`                    |
| `npm run preview`    | Xem trước bản build production (port `5000` từ `.env`)  |
| `npm run type-check` | Kiểm tra kiểu TypeScript (`tsc --noEmit`)               |
| `npm run lint`       | Kiểm tra lỗi và chuẩn code bằng ESLint                  |
| `npm run format`     | Format toàn bộ mã nguồn bằng Prettier + Tailwind plugin |

---

## Quy chuẩn Commit (Conventional Commits)

Dự án tích hợp **Commitlint** qua Husky. Mọi commit message phải tuân thủ định dạng:

```text
<type>(<scope>): <subject>
```

Ví dụ hợp lệ:

- `feat(example): add Zod schema validation in Model.parse()`
- `fix(views): dispose child views in ExampleListView.remove()`
- `docs(readme): update environment variable table`
- `chore(deps): upgrade vite and typescript`
