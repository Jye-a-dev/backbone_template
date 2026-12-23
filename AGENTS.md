# AI Coding Agent Rules — backbone_template

## Context & Applicability

- Backbone.js is **maintenance-only** (not recommended for greenfield projects).
- Use this template only for strangler-fig legacy modernization with Vite + TypeScript or studying classical MVC.
- Pure ESM (`"type": "module"`). Never use `require()`, `module.exports`, AMD, RequireJS, or Bower.

## Architecture (Feature-Based Hybrid)

- Keep `src/router.ts` and `src/app.ts` thin; place domain logic inside `src/features/<feature>/`.
- Separate each feature into `api/`, `models/`, `views/`, `schemas/`, `services/`, and `types/`.
- Put shared UI primitives in `src/components/ui/`, HTTP client in `src/lib/`, env validation in `src/config/env.ts`, and class helpers in `src/utils/cn.ts`.

## Backbone.js + TypeScript Strict Rules

- Bind jQuery explicitly (`Backbone.$ = $`) at app bootstrap.
- Under TS `target: ES2022+`, never set `events`, `routes`, or `model` as bare class fields that overwrite prototype/constructor state after `super()`; configure them inside `override preinitialize()` or `override defaults()`.
- Always register model/collection listeners with `this.listenTo(...)` (never `.on(...)` directly) so `view.remove()` automatically detaches listeners.
- Parent views rendering child views must track them and call `child.remove()` before re-render and inside `override remove()`.
- Validate all external payloads with Zod (`zod` v4) at `Model.parse()`, `Collection.parse()`, or `httpClient`.
- Never render unescaped user data via `innerHTML` or template strings; build DOM nodes via `createElement` (`src/utils/dom.ts`) or `textContent`.

## Styling & Tooling

- Use Tailwind CSS v4 (`@import "tailwindcss";` in `src/styles/global.css`; no `tailwind.config.js`).
- Merge conditional classes with `cn()` from `@/utils/cn`.
- Render icons via `lucide-static` parsed safely with `createIcon()` in `src/components/ui/icon.ts`.
- Use path alias `@/*` (`./src/*`) for cross-module imports (configured in `tsconfig.json` and `vite.config.ts`).

## Quality Gates & Git Workflow

- Before finishing any task, run: `npm run type-check`, `npm run lint`, and `npm run build`.
- Follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) enforced by Husky + Commitlint.
- Default dev/preview port is `5000` configured via `.env` (`PORT=5000`), never hardcoded `--port` CLI flags.
