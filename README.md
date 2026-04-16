# trip-planner

A voting + calendar app for planning group trips. Everyone rates activities 1–5 stars, then anyone can drag activities onto a shared calendar grid. State syncs across all participants via Vercel KV.

Currently set up for a Mexico City trip (March 2026) — see [ADAPT_PROMPT.md](./ADAPT_PROMPT.md) to swap in your own trip.

## Adapting it for your trip

1. Fork or clone this repo.
2. Open the repo folder in Claude Code.
3. Open [ADAPT_PROMPT.md](./ADAPT_PROMPT.md) — it's a template with a section at the top for your trip info.
4. Fill in your trip details (destination, dates, people, flights, activities, etc.).
5. Paste the whole filled-in prompt into Claude Code and let it do the edits.
6. When Claude finishes, run `npm install && npm run dev` to check the app locally.

## Deploying so multiple people can vote

The app needs a Vercel KV (Upstash Redis) store so votes and calendar state persist and sync across everyone.

1. Push your adapted version to a GitHub repo.
2. Go to [vercel.com](https://vercel.com), click "Add New → Project", import the repo, deploy.
3. In the Vercel dashboard for the project: **Storage → Create Database → KV**. Connect it to the project.
4. Redeploy (Vercel → Deployments → ⋯ → Redeploy) so the new KV env vars are picked up.
5. Share the deployed URL with your group.

Vercel injects the KV env vars automatically — you don't need to manage tokens yourself.

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Note: without a KV store configured, votes and calendar state won't persist locally — that's expected. The UI will still work; you'll just see console errors on save.

## Stack

- Next.js 15 (App Router)
- React 19
- Tailwind CSS 4
- Vercel KV (Upstash Redis) for shared state
