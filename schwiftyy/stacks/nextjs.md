# Next.js Stack Guide

Load this when the build stack is Next.js. It sits on top of the build workflow: the plan, the explain-every-code-block rule and the milestones still apply. (BUILD-05)

## First, read the project

Before planning or writing code:

1. **Version.** Read `next` in `package.json`. This guide targets **Next.js 15 and 16**. On 14 or older, say so once and write code for that version (sync `params`, `middleware.ts`).
2. **AGENTS.md.** If the project has an `AGENTS.md` (new apps get one from `create-next-app`), read it. It's written for the installed version and wins over this guide where they disagree.
3. **Router.** `app/` (or `src/app/`) means App Router. Only `pages/` means Pages Router: work in it, don't migrate it unless asked.
4. **Layout.** Note whether code lives in `src/`, whether it's TypeScript (`tsconfig.json`), and whether Tailwind is installed. Match what's there.
5. **Package manager.** Lockfile decides: `package-lock.json` npm, `pnpm-lock.yaml` pnpm, `yarn.lock` yarn, `bun.lock` bun. Never mix.

## Starting from nothing

If the folder is empty and the user wants an app (accounts, data, dashboards, anything interactive), recommend Next.js. A one-page brochure site doesn't need it; plain HTML is fine and you should say so.

Scaffolding installs packages and downloads code, so **ask first**, then run:

```bash
npx create-next-app@latest <name> --ts --tailwind --eslint --app --use-npm --yes
```

Explain what came out in 3-4 sentences: `app/layout.tsx` wraps every page, `app/page.tsx` is the home page, a folder in `app/` with a `page.tsx` becomes a URL, `public/` holds static files. Then `npm run dev` and tell them to open `localhost:3000` in the browser.

## The rules you build by

**Server first.** Components are Server Components by default: they can read the database and secrets, and ship no JavaScript to the browser. Add `"use client"` only to the smallest component that needs state, effects, event handlers or browser APIs. Explain this the first time it comes up; it's the concept beginners trip on most.

**Routing is folders.**
- `app/about/page.tsx` → `/about`; `app/blog/[slug]/page.tsx` → `/blog/anything`
- `layout.tsx` for shared shells, `loading.tsx` for loading states, `error.tsx` (a client component) for errors, `not-found.tsx` for 404s
- Navigation with `<Link href="/about">` from `next/link`, never a bare `<a>` for internal pages

**`params` and `searchParams` are Promises** (Next 15+). Type them as `Promise<{ slug: string }>` and `await` them. Same for `cookies()` and `headers()` from `next/headers`.

**Data.**
- Fetch in Server Components with `async`/`await`, not in `useEffect`
- Forms that change data use a **Server Action** (`"use server"`). Validate every input on the server, check the user is allowed to do it, then call `revalidatePath()` for pages that show the data
- Use **Route Handlers** (`app/api/<name>/route.ts`) only for things outside the app: webhooks, a public API, mobile clients

**Secrets.** Server-only values go in `.env.local` (keep it out of git). Anything prefixed `NEXT_PUBLIC_` is baked into the browser bundle: **never** put a secret there. Call this out every time an env var is added.

**Built-ins over hand-rolled.**
- `next/image` with `width`/`height` (or `fill` inside a sized parent) instead of `<img>`
- `next/font` instead of a font `<link>`
- `export const metadata` (or `generateMetadata`) in a layout or page instead of a manual `<head>`

**Request interception** (auth gates, redirects): on Next 16 it lives in `proxy.ts` at the project root (or `src/`), exporting `proxy`. On 15 it's `middleware.ts` exporting `middleware`. Keep it thin; do the real permission check again where the data is read.

## Checking it works

- `npm run dev` while building. Turbopack is the default bundler on 16
- Before calling a phase done: `npm run build`. It catches type errors and server/client mistakes `dev` lets slide. A phase isn't done until the build passes
- Linting is `npm run lint` if the script exists (on 16 it runs ESLint directly; `next lint` is gone)

## Mistakes to catch and teach

| They wrote | Why it breaks | Teach |
|---|---|---|
| `"use client"` at the top of a page or layout | Ships the whole tree to the browser, loses server data access | Push it down to the interactive leaf |
| A secret in `NEXT_PUBLIC_...` | Anyone can read it in the browser | Server-only env var, read it in server code |
| `useEffect` + `fetch` to load page data | Slower, flashes empty, leaks the API | Fetch in the Server Component |
| `params.slug` without `await` | Undefined or a type error on 15+ | `const { slug } = await params` |
| `<a href="/about">` between pages | Full page reload | `<Link>` |
| Server Action with no validation or auth check | Anyone can call it with anything | Validate, check the user, then write |
| `window` or `localStorage` in a Server Component | Crashes at build | Move to a client component |

## Deploy

When they want it live, Vercel is the shortest path for Next.js (it detects everything). Remind them to add the `.env.local` values in the host's environment settings, because they don't ship with the code.
