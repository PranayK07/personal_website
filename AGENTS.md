# AGENTS.md

## Project Overview

Personal portfolio website built with Next.js 15 (App Router + Turbopack), React 19, TypeScript (`strict: true`), Tailwind CSS v4, and `next-sitemap` postbuild generation.

## Local Verification (CI Parity)

Run these exact commands from the repository root before opening or updating a pull request. They match the checks executed in `.github/workflows/ci.yml` on Node.js 20:

```bash
npm ci
npx tsc --noEmit
npm run build
```

- `npm ci`: Installs dependencies cleanly from `package-lock.json`.
- `npx tsc --noEmit`: Runs strict TypeScript typechecking (`strict` and `noEmit` in `tsconfig.json`).
- `npm run build`: Runs `next build --turbopack` followed automatically by the `postbuild` `next-sitemap` step (`next-sitemap.config.js`).

## Guardrails

- Do not weaken compiler flags in `tsconfig.json` (keep `"strict": true` and `"noEmit": true`).
- Do not disable or bypass the `postbuild` `next-sitemap` generation in `package.json` or `next-sitemap.config.js`.
- Keep `.github/workflows/ci.yml` free of path filters that could skip required branch-protection checks on pull requests.
