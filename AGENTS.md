# Repository Guidelines for Developers and Coding Agents

This repository is a Next.js 15 (`react` 19, TypeScript, Tailwind CSS v4) personal portfolio website managed with `npm` and `package-lock.json`.

## Setup

Install dependencies using `npm`:

```bash
npm ci
```

(Or `npm install` when updating dependencies. Running `npm install` / `npm ci` also runs the `prepare` script to configure Husky Git hooks.)

## Verification Commands

Run the following checks from the repository root before committing or opening a pull request:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
```

- `npm run lint`: Runs ESLint 9 (`eslint.config.mjs`) with Next.js Core Web Vitals, TypeScript, and Prettier-compatible rules. Exits non-zero on lint errors.
- `npm run format:check`: Verifies formatting with Prettier across the repository without modifying files. Exits non-zero on formatting mismatches.
- `npm run format`: Automatically formats files with Prettier (`prettier --write .`).
- `npm run typecheck`: Runs TypeScript type checking (`tsc --noEmit`) with `strict` mode enabled.
- `npm run build`: Builds the Next.js production bundle (`next build --turbopack`) and runs `postbuild` (`next-sitemap`).

## Pre-Commit Hook

Husky (`.husky/pre-commit`) runs `npx lint-staged` on every `git commit`:

- Staged TypeScript and JavaScript files (`*.{ts,tsx,js,jsx,mjs,cjs}`) are checked with ESLint and Prettier.
- Staged CSS, JSON, and Markdown files (`*.{css,json,md}`) are checked with Prettier.

Commits containing ESLint or Prettier violations are blocked until fixed.

## Ignored Generated Outputs

Generated build and sitemap outputs (`.next/`, `out/`, `build/`, `node_modules/`, `next-env.d.ts`, `public/sitemap.xml`, `public/sitemap-0.xml`, `public/robots.txt`) are excluded from ESLint and Prettier checks.
