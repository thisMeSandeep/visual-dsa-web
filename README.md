<div align="center">

<img src="public/og/home.png" alt="Visual DSA: learn data structures and algorithms, step by step" width="100%" />

# Visual DSA

**Data structures and algorithms, step by step.**

Watch every algorithm move, one step at a time, with the code lit up beside it.<br />
30 topics, from arrays to graphs. Free and private, and it works offline.

![Next.js 16](https://img.shields.io/badge/Next.js-16-171717?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-171717?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-171717?style=flat-square&logo=typescript&logoColor=3178C6)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-171717?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Bun](https://img.shields.io/badge/Bun-runtime-171717?style=flat-square&logo=bun&logoColor=FBF0DF)
![PWA](https://img.shields.io/badge/PWA-offline-171717?style=flat-square&logo=pwa&logoColor=white)

</div>

---

## Three ways into every topic

|              | What you do                                                                                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Learn**    | A guided lesson in short chapters. Step forwards and back, play it like a video, change the speed or drag the timeline. Every step has a caption in plain English, and the code panel highlights the line that ran. |
| **Play**     | A sandbox with your own input. Push, pop, insert, delete, sort or search, and watch the structure react. Graph topics come with an editor: click to add nodes, join them with edges and set the weights.            |
| **Practice** | A quiz on each topic, with an explanation for every answer and a link back to the chapter that covers it. Questions you miss go on a revise list for later.                                                         |

<div align="center">
<img src="public/og/dijkstra.png" alt="Dijkstra's shortest path" width="49%" />
<img src="public/og/merge-sort.png" alt="Merge sort" width="49%" />
<img src="public/og/binary-search-tree.png" alt="Binary search tree" width="49%" />
<img src="public/og/hash-table.png" alt="Hash table" width="49%" />
</div>

## Topics

| Group           | Topics                                                                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Foundations** | Big O Notation · Recursion                                                                                                                                |
| **Linear**      | Array · Singly Linked List · Doubly Linked List · Circular Linked List · Stack · Queue · Deque                                                            |
| **Hashing**     | Hash Table                                                                                                                                                |
| **Trees**       | Binary Tree & Traversals · Binary Search Tree · Heap & Priority Queue · AVL Tree                                                                          |
| **Graphs**      | Graph Basics · Breadth-First Search · Depth-First Search · Topological Sort · Dijkstra’s Shortest Path · Minimum Spanning Tree                            |
| **Algorithms**  | Binary Search · Bubble Sort · Selection Sort · Insertion Sort · Merge Sort · Quick Sort · Heap Sort · Two Pointers · Sliding Window · Dynamic Programming |

## What's inside

- **A canvas that animates.** Eleven renderers (array, linked list, stack, queue, hash table, tree, graph, call stack, growth chart, DP table and real-world analogy scenes) draw each step in SVG and animate the change. Going back plays the animation in reverse. You can pan and zoom any canvas.
- **Code in five languages.** Pseudocode, JavaScript, Python, Java and C++, highlighted at build time and kept in step with the animation. Live variable values sit under the tabs.
- **Counters and complexity.** Comparisons and swaps are counted as they happen, and each topic has a reference sheet with complexity tables, key ideas and common mistakes.
- **Keyboard first.** `←` `→` to step, `Space` to play, `[` `]` for speed, `K` for code, `R` for the reference sheet, `L` for the colour legend, `?` for the full list.
- **Links to any step.** The lesson URL always holds the chapter and step, so a link opens exactly the moment you shared.
- **Your progress stays yours.** There's no account and no server. Settings, progress and the revise list are saved in your browser.
- **Works offline.** Install it as an app, and every lesson keeps working without a connection after your first visit.
- **Made for everyone.** Light, dark or system theme with five accent colours. It respects reduced motion, and screen readers hear each step's summary. Colours are never the only way a state is shown, and the layout works on screens from 320px wide.

## Getting started

You need [Bun](https://bun.sh).

```bash
bun install      # install dependencies (also builds the code highlighting)
bun run dev      # start the dev server at http://localhost:3000
```

To build the static site and serve it the way it ships:

```bash
bun run build    # static export to out/, plus the service worker
bun run start    # serve out/ locally
```

<details>
<summary><strong>All scripts</strong></summary>

| Command                    | What it does                                                       |
| -------------------------- | ------------------------------------------------------------------ |
| `bun run dev`              | Dev server at `localhost:3000`                                     |
| `bun run build`            | Static export to `out/`, then the service worker (`out/sw.js`)     |
| `bun run start`            | Serve `out/` after a build                                         |
| `bun run lint`             | ESLint, with boundary and no-hard-coded-value rules. Warnings fail |
| `bun run typecheck`        | Route types, then `tsc` on the app, scripts and service worker     |
| `bun run format`           | Prettier (`format:check` in CI)                                    |
| `bun run test`             | Vitest, once (`test:watch` to keep it running)                     |
| `bun run e2e`              | Playwright in Chromium, Firefox and WebKit                         |
| `bun run highlight`        | Shiki → `src/content/generated/code-tokens.json`                   |
| `bun run validate:content` | Check every topic, lesson, quiz and reference sheet                |
| `bun run share-images`     | Redraw the share images in `public/og/`                            |

> Run tests with `bun run test`. Plain `bun test` starts Bun's own test runner instead of Vitest.

</details>

## How it's built

Visual DSA is a fully static site. Every page is prerendered by Next.js with `output: 'export'`. There's no backend, database or sign-in.

```
src/
├── app/         routes only
├── engine/      pure TypeScript: structures, algorithms, the lesson compiler, the player
├── content/     topics: lessons, quizzes, reference sheets, code in five languages
├── viz/         the SVG canvas, renderers and the code panel
├── screens/     the pages: Home, topic, lesson, sandbox, practice, settings
├── components/  shared UI built on Radix primitives
├── stores/      Zustand stores; the only code that touches localStorage or IndexedDB
├── config/      every tunable value: limits, timings, defaults, site text
├── theme/       design tokens: colours, type, spacing, motion
└── sw/          the service worker
```

A few rules keep it that way, and lint checks them:

- **The engine is pure.** `src/engine/` imports nothing from React or the DOM. A lesson is a list of steps worked out ahead of time, and the canvas only draws them. That makes every step testable and every link to a step reproducible.
- **Nothing is hard-coded.** Colours, fonts and sizes live in `src/theme/tokens.css`. Limits, durations and defaults live in `src/config/`. Components read from both.
- **Content is checked.** Topics are validated with Zod, and `bun run e2e` steps through every lesson, sandbox and quiz in three browsers.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Radix · Phosphor icons · Zustand · Zod · Shiki · Serwist · Vitest · Playwright + axe

<div align="center">

---

Made by **Sandeep Singh** · [@DevSandeepSingh](https://x.com/DevSandeepSingh)

</div>
