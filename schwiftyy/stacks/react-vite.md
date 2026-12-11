# React + Vite Stack Guide

Load this when the build stack is React + Vite. It sits on top of the build workflow: the plan, the explain-every-code-block rule and the milestones still apply. (BUILD-06)

## First, read the project

Before planning or writing code:

1. **Versions.** Read `vite`, `react` and `react-router` (if present) in `package.json`. This guide targets **Vite 7 and 8, React 19**. On older versions, say so once and write code for what's installed.
2. **What it is.** React + Vite is a **single-page app**: everything runs in the browser, there is no server. That shapes every decision below, so say it out loud early.
3. **Layout.** Note TypeScript (`tsconfig.json`, `.tsx` files), Tailwind (`@tailwindcss/vite` in `vite.config.*`), the router, and how data is fetched today. Match what's there.
4. **Lint.** New Vite templates lint with Oxlint (`.oxlintrc.json`, `npm run lint`); older ones use ESLint (`eslint.config.js`). Use whichever the project has.
5. **Package manager.** Lockfile decides: `package-lock.json` npm, `pnpm-lock.yaml` pnpm, `yarn.lock` yarn, `bun.lock` bun. Never mix.

## Starting from nothing

Recommend React + Vite when the user wants an interactive app that needs no server of its own: a tool, a game, a dashboard over a public API, a prototype. If it needs accounts, a database or secrets, recommend Next.js instead and say why (it has a server). A brochure site doesn't need React at all.

Scaffolding downloads code, so **ask first**, then run:

```bash
npm create vite@latest <name> -- --template react-ts
```

Explain what came out in 3-4 sentences: `index.html` is the one real page, `src/main.tsx` mounts React into it, `src/App.tsx` is where the app starts, `public/` holds files served as-is. Then `npm install`, `npm run dev`, and tell them to open `localhost:5173` in the browser.

**Tailwind** (if they want it): `npm install tailwindcss @tailwindcss/vite`, add `tailwindcss()` to `plugins` in `vite.config.ts`, and put `@import "tailwindcss";` at the top of `src/index.css`.

## The rules you build by

**Everything ships to the browser.** There's no server side. Any code, key or value in `src/` can be read by anyone who opens DevTools. Teach this the first time it matters; it's the concept beginners trip on most.

**Secrets.** Only env vars prefixed `VITE_` reach the app (`import.meta.env.VITE_NAME`), and those are baked into the public bundle. So a `VITE_` var is **never** a secret. If a feature needs a secret (a paid API key, a database password), it needs a small backend: a serverless function on the host, or move the project to Next.js. Call this out every time an env var is added. `.env.local` stays out of git.

**Components.**
- One component per file, named in PascalCase, returning JSX
- State with `useState`; derive values during render instead of copying them into more state
- `useEffect` is for syncing with something outside React (a subscription, a timer, the DOM), not for computing values
- Lists need a stable `key` from the data (an id), not the array index

**Routing.** Multiple screens means React Router. The package is `react-router` (not `react-router-dom` on v7+). For most beginner apps use declarative mode:

```tsx
import { BrowserRouter, Routes, Route, Link } from "react-router";
```

Wrap the app in `<BrowserRouter>` in `main.tsx`, define `<Routes>`/`<Route path="..." element={...} />`, navigate with `<Link to="/about">`. Reach for data mode (`createBrowserRouter` + `loader`) only when they need data loaded before a screen renders.

**Data.**
- Fetching in the browser is normal here. Handle all three states every time: loading, error, data
- A `useEffect` fetch needs a cleanup (an `ignore` flag or `AbortController`) so a slow response can't overwrite a newer one
- For anything beyond a couple of requests, suggest TanStack Query; don't hand-roll caching

**Forms.** Controlled inputs (`value` + `onChange`) or a plain `<form>` with `FormData` in the submit handler. Validate in the browser for a nice experience, but remind them the real check must happen wherever the data is stored.

**Assets.** Import images from `src/` (`import logo from "./assets/logo.svg"`) so Vite fingerprints them. Files in `public/` are referenced by absolute path (`/favicon.svg`) and copied as-is.

## Checking it works

- `npm run dev` while building
- Before calling a phase done: `npm run build`. In the TypeScript template it runs `tsc -b` first, so it catches type errors `dev` ignores. A phase isn't done until the build passes
- `npm run preview` serves the built `dist/` locally to check the real output
- Lint with `npm run lint` if the script exists

## Mistakes to catch and teach

| They wrote | Why it breaks | Teach |
|---|---|---|
| An API key in `VITE_...` or in `src/` | Anyone can read it in the browser | A serverless function holds the key, the app calls the function |
| `useEffect` that sets state from other state | Extra render, values drift out of sync | Compute it during render |
| `fetch` in `useEffect` with no cleanup | Old responses overwrite new ones | `ignore` flag or `AbortController` |
| `key={index}` on a list that changes | Wrong items keep their state | Use an id from the data |
| `<a href="/about">` between screens | Full page reload, state lost | `<Link to="/about">` |
| Importing from `react-router-dom` on v7+ | Old package name | Import from `react-router` |
| Mutating state (`items.push(x)`) | React doesn't see the change | New array/object: `[...items, x]` |

## Deploy

The build output is static files in `dist/`, so free static hosting works (Netlify, Cloudflare Pages, Vercel). With client-side routing, a refresh on `/about` 404s unless the host serves `index.html` for unknown paths:
- Netlify: `public/_redirects` containing `/*  /index.html  200`
- Vercel: `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- Cloudflare Pages: serves `index.html` for unknown paths automatically when the build has no `404.html`

Remind them that `VITE_` values from `.env.local` must be added in the host's settings before the build, because they're baked in at build time.
