# Astro Stack Guide

Load this when the build stack is Astro. It sits on top of the build workflow: the plan, the explain-every-code-block rule and the milestones still apply. (BUILD-07)

## First, read the project

Before planning or writing code:

1. **Version.** Read `astro` in `package.json`. This guide targets **Astro 6 and 7**. On older versions, say so once and write code for what's installed (content collections and env handling changed a lot).
2. **Agent files.** If the project has an `AGENTS.md` or similar file for AI tools, read it. It's written for the installed version and wins over this guide where they disagree.
3. **Rendering.** Read `astro.config.*`: no `output` and no adapter means a fully static site. An `adapter` (`@astrojs/netlify`, `/vercel`, `/cloudflare`, `/node`) means some pages render on demand.
4. **Integrations.** Note UI frameworks (`@astrojs/react`, `vue`, `svelte`...), MDX, Tailwind, and whether there's a `src/content.config.ts`. Match what's there.
5. **Node.** Astro 7 needs a recent Node 22 (check `engines` in `node_modules/astro/package.json` if install fails). Say so before they spend ten minutes on a cryptic error.
6. **Package manager.** Lockfile decides: `package-lock.json` npm, `pnpm-lock.yaml` pnpm, `yarn.lock` yarn, `bun.lock` bun. Never mix.

## Starting from nothing

Recommend Astro for content sites: a portfolio, a blog, docs, a marketing site with a few interactive bits. It ships zero JavaScript by default, so it's fast without trying. For an app with accounts and lots of interactivity, Next.js is the better fit; say why.

Scaffolding downloads code, so **ask first**, then run:

```bash
npm create astro@latest <name> -- --template minimal --install --git --yes
```

Explain what came out in 3-4 sentences: every file in `src/pages/` becomes a URL, `.astro` files are HTML with a code fence at the top that runs at build time, `src/layouts/` holds shared page shells, `public/` holds files served as-is. Then `npm run dev` and tell them to open `localhost:4321` in the browser.

Adding things uses the CLI, which edits the config for them (ask first, it installs packages): `npx astro add react`, `npx astro add mdx`, `npx astro add netlify`.

## The rules you build by

**The frontmatter runs on the server, once.** Code between the `---` fences at the top of a `.astro` file runs at build time (or per request on on-demand pages). It never reaches the browser. It can read files, fetch data and use secrets. Explain this the first time; it's the concept beginners trip on most.

**Static first, islands for interaction.** A React (or Vue, Svelte...) component in an `.astro` file renders to plain HTML with **no JavaScript** unless you add a directive:
- `client:load` hydrate immediately (above-the-fold, needed now)
- `client:idle` hydrate when the browser is idle
- `client:visible` hydrate when scrolled into view (the usual choice below the fold)
- `client:only="react"` skip server rendering entirely (for code that needs `window`)

Pick the laziest one that works. Props passed to a hydrated island must be serializable: no functions. `.astro` components can't be imported inside React components; pass them in as children from an `.astro` file.

**Routing is files.** `src/pages/about.astro` → `/about`; `src/pages/blog/[slug].astro` → `/blog/anything`. On a static site, dynamic routes export `getStaticPaths()` returning every slug. Link with a plain `<a href="/about">` (that's correct in Astro).

**Content goes in collections.** Blog posts, projects, docs: define them in `src/content.config.ts`:
- `defineCollection` from `astro:content`, `glob` / `file` loaders from `astro/loaders`, `z` from `astro/zod`
- `glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" })`, with a schema so a missing title fails the build instead of the page
- Query with `getCollection("blog")` / `getEntry("blog", id)`, render with `const { Content } = await render(entry)`

**Secrets.** Only env vars prefixed `PUBLIC_` reach browser code; everything else stays on the server. For typed, validated env vars use `env.schema` in the config with `envField` (`context: "server", access: "secret"` for secrets), then import from `astro:env/server` or `astro:env/client`. Never put a secret in a `PUBLIC_` var. Call this out every time an env var is added. `.env` files stay out of git.

**Forms and mutations** use **Actions**: `src/actions/index.ts` exports `server = { name: defineAction({ input: z.object(...), handler }) }`. The `input` schema is the validation; still check the user is allowed to do it, and throw `ActionError` when not. Actions need the page to render on demand (`export const prerender = false;`) and an adapter. A static contact form can just post to a form service instead.

**Images.** `import { Image } from "astro:assets"` with an image imported from `src/` gets resized and optimized; `alt` is required. Files in `public/` are served untouched.

**Astro 7 strictness.** The compiler now errors on unclosed tags and invalid nesting (a `<div>` inside a `<p>`) instead of silently fixing them. Inline elements written back to back with no space between them render with no space: put `{" "}` between them.

## Checking it works

- `npm run dev` while building
- Before calling a phase done: `npm run build`. It type-checks content schemas, renders every static page and fails on broken markup. A phase isn't done until the build passes
- `npx astro check` for TypeScript errors in `.astro` files, if they're using TypeScript
- `npm run preview` serves the built `dist/` locally

## Mistakes to catch and teach

| They wrote | Why it breaks | Teach |
|---|---|---|
| `client:load` on every component | Ships JavaScript the page doesn't need | No directive for static, `client:visible` below the fold |
| A React component expected to be interactive with no directive | It's static HTML, clicks do nothing | Add a `client:*` directive |
| A secret in `PUBLIC_...` or in a hydrated island | Anyone can read it in the browser | Read it in frontmatter, an endpoint or an Action |
| `window` / `document` in frontmatter | Runs on the server, crashes the build | `<script>` tag or a `client:only` island |
| Function props on a hydrated island | Not serializable, errors | Keep the handler inside the island |
| Markdown posts with no collection schema | Typos in frontmatter break pages silently | Schema in `src/content.config.ts` |
| Action on a prerendered page | Form posts to nothing | `prerender = false` + an adapter |

## Deploy

A static Astro site (no adapter) builds to `dist/` and deploys free on Netlify, Cloudflare Pages or Vercel, each of which detects Astro. On-demand pages and Actions need the matching adapter: `npx astro add netlify` (or `vercel`, `cloudflare`, `node`). Remind them to add server env vars in the host's settings, because `.env` doesn't ship with the code.
