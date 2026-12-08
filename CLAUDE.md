# Visual-DSA Web

An independent web app that teaches data structures and algorithms through step-by-step animated visualisations. Each topic has **Learn** (guided lesson), **Play** (sandbox) and **Practice** (quizzes). It started from a one-time copy of the mobile app's platform-free code (`../visual-dsa`) and owns that code from then on. It has no backend, database or auth: everything a learner saves stays in their browser.

**Status:** Phases 0–6, Step 7.1, Step 8.1 and Phase 7B (three new topics) are done, and Step 9.1 (offline and installable) was done early on request. Phase 7C (interview patterns) is under way, one step at a time from `docs/interview-patterns-implementation-step.md`; the rest of Phase 8 follows it. Work proceeds one step at a time from `docs/Implementation-plan.md`. Find the current step by comparing `git log` with the plan's commit messages.

@AGENTS.md

## Docs: read the right one first

The docs live in `docs/`, which git ignores, so they exist only on this machine.

| When you need…                                                                            | Read                                                                 |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Why the web app exists, what was copied from the mobile app, scope, rules, decisions      | `docs/Plan.md`                                                       |
| What to build, feature IDs (F-xxx, W-xxx), priorities                                     | `docs/features.md`                                                   |
| Libraries and versions, the copy, the canvas, storage, folders, routes, testing, deploy   | `docs/tech-stack.md`                                                 |
| What to do next, step by step, with commit messages and skills per step                   | `docs/Implementation-plan.md`                                        |
| The interview patterns section: what it is (`patterns.md`) and its build steps (Phase 7C) | `docs/patterns.md`, `docs/interview-patterns-implementation-step.md` |

The mobile app's `docs/VISUAL-SPEC.md` (the look) and `docs/ALGORITHM-CATALOG.md` (the topics) are background. Where they differ from these docs, these docs win.

## Rules that always apply

1. **Never commit, push or stage.** The user reviews and commits every change. At the end of each step, summarise what changed and give the step's commit message from the plan, adjusted if the work changed.
2. **One plan step at a time.** Finish the step's "Done when" checks, then stop for review. Don't start the next step unprompted.
3. **Self-contained.** Nothing imports from, links to or reads from `../visual-dsa` at build or run time. Copying from it happens only in Step 0.2 or a deliberate porting step.
4. **No backend.** No server, database or auth. Small state read at startup goes in `localStorage`; data that grows goes in IndexedDB. Only `src/stores/storage.ts` touches either (`docs/tech-stack.md` §9).
5. **Bun, not npm.** `bun add` for packages, `bun run <script>` for scripts, and `bun run test` for tests (**never** `bun test`, which starts Bun's own runner instead of Vitest).
6. **No hard-coded values.** Colours, fonts, sizes and breakpoints live only in `src/theme/tokens.css`. Every tunable constant (limits, durations, defaults, choice lists, site text such as the title) lives only in `src/config/`, one file per area, read through the frozen `config` object; add a field or a new area file rather than a constant in a component, hook or store. Not config: ids, type lists, learner-facing copy (`content/`), and numbers that define an algorithm (keep those in place with an `eslint-disable` comment saying why). No arbitrary Tailwind values (`bg-[#…]`) and no Tailwind default palette. Lint enforces this, including named numbers (`const DELAY_MS = 300`) and number defaults (`gap = 12`) outside `config/`.
7. **Respect the boundaries** (`docs/tech-stack.md` §12): `src/engine/` is pure TypeScript (imports only `config/`, no React or DOM); `src/app/` holds routes only; `viz/` never imports `content/`; browser-only APIs only in client components.
8. **Static export.** `next.config.ts` builds with `output: 'export'`. No middleware, server actions or request-time rendering. `cacheComponents` and `partialPrefetching` stay off, because static export doesn't support them. Dynamic routes need `generateStaticParams`, and `useSearchParams` needs a `<Suspense>` boundary.
9. **Don't trust memory for library APIs.** Read the docs bundled in `node_modules/next/dist/docs/` for Next.js, and the current docs for Tailwind, Motion and Radix, before using an API.
10. **Use skills.** Load the matching project skill before working in an area (table in the plan): `next-best-practices`, `vercel-react-best-practices`, `frontend-design`, `web-design-guidelines`, `vitest`, `playwright-best-practices`. `review-animations` can only be started by the user (`/review-animations`), so at the end of a step that adds motion, ask them to run it.
11. **Distinctive, not generic.** Cool grey and charcoal neutrals (no pure white or black), the accent for actions, orange for "look here now", green for correct, Phosphor icons without background tiles, Schibsted Grotesk for UI and JetBrains Mono for values. Newsreader (serif) is for page and section headings on Home, the topic pages, Practice and Settings (the hero's headline, the topic titles, the quiz score, the 404's headline, "Pick up where you left off", "The learning path", the page titles, the "Next up" title and the section names), the "Visual DSA" wordmark, the footer's closing line and tile signature, and the italic margin notes on Home's preview only, never for UI text. No shadcn defaults, Inter, Geist, Lucide, shadows or emoji, and the footer is a charcoal band (`footer-*` tokens) in both themes, and no gradients except Home's `hero-mist` (the hero's paper and haze, also on the site's share image). Home's hero is a paper hero with its own `hero-paper`/`hero-haze*` tokens; the old meadow pictures, the blue hero and their tokens are gone (`docs/tech-stack.md` §4.2.1).

## Stack at a glance

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS v4 · SVG canvas + Motion · Radix Primitives · Phosphor icons · Schibsted Grotesk, Newsreader, JetBrains Mono · Zustand · `localStorage` / IndexedDB · Zod · Shiki (build time) · Vitest + React Testing Library · Playwright + axe · Vercel.

## Editor

The user works in **Zed**. Project settings live in `.zed/settings.json`. Don't add `.vscode/` files.

## Commands

Run these from the project root:

```bash
bun install            # install dependencies
bun run dev            # dev server at http://localhost:3000
bun run build          # static export to out/, then the service worker (out/sw.js)
bun run start          # serve out/ locally (after a build)
bun run lint           # ESLint, boundaries and no-hard-coding rules; warnings fail too
bun run typecheck      # route types, then tsc on the app and on scripts/
bun run format         # Prettier (format:check in CI)
bun run test           # Vitest, once (test:watch to keep it running). Never `bun test`.
bun run highlight      # Shiki → src/content/generated/code-tokens.json (also runs on install, dev, build)
bun run validate:content  # check every topic, lesson, quiz and reference sheet
bun run app-icons      # redraw the favicon and app icons from the logo (commit the files)
bun run e2e            # Playwright in Chromium, Firefox, WebKit (builds and serves out/ on :4173)
bun add <pkg>          # add a dependency
```

## Keep docs in sync

If a decision changes (a library, a rule, a token, the plan), update the relevant doc in `docs/` in the same step, and say so in the step summary.
