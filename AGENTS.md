# AGENTS.md

Instructions for contributors and coding agents working on `PranayK07/personal_website`.

## Tech Stack & Runtime

- **Framework**: Next.js 15 (`next build --turbopack`, standalone output in `next.config.ts`)
- **Language**: TypeScript 5 (`strict: true`, `noEmit: true` in `tsconfig.json`)
- **Styling**: Tailwind CSS v4
- **Sitemap**: `next-sitemap` (runs automatically via the `postbuild` script in `package.json`)
- **Node.js**: Target Node.js 20 (matching `.github/workflows/ci.yml` and `@types/node` `^20`)

## Local Verification Commands

Run these commands from the repository root to match CI and security audit checks:

```bash
# Clean install dependencies from package-lock.json
npm ci

# Typecheck with TypeScript strict mode
npx tsc --noEmit

# Build production bundle (Next.js Turbopack) and run next-sitemap postbuild
npm run build

# Check for high and critical npm security advisories
npm audit --audit-level=high
```

For local development:

```bash
npm run dev
# or with Turbopack:
npm run dev:turbo
```

## CI & Security Workflows

- **`.github/workflows/ci.yml`**: Runs on pull requests and pushes to `main` with `permissions: contents: read`. Uses Node.js 20 with npm caching and `.next/cache` caching (keyed by OS, `package-lock.json`, and source files), then runs `npm ci`, `npx tsc --noEmit`, and `npm run build`.
- **`.github/workflows/security-audit.yml`**: Runs weekly on a schedule, manually via `workflow_dispatch`, and on pull requests modifying `package.json` or `package-lock.json` with `permissions: contents: read`. Runs `npm audit --audit-level=high` and writes results to the job summary. Do **not** configure this workflow as a required branch-protection check because its path-filtered pull request trigger would leave unrelated PRs pending.
- **`.github/dependabot.yml`**: Configured for weekly `npm` and `github-actions` dependency updates.

## Guardrails

- Keep `tsconfig.json` strict settings (`"strict": true`, `"noEmit": true`) intact.
- Keep `next.config.ts` standalone Turbopack configuration (`output: 'standalone'`, `turbopack.root`) intact.
- Keep workflow permissions minimal (`contents: read` only).
