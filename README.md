# Soham Vaidya — portfolio

**Live site: [sohamvaidya.vercel.app](https://sohamvaidya.vercel.app)**

My projects drawn as a constellation: each planet is an era of my GitHub (web, ML, analytics, AI agents), each moon a project. A chat agent (Gemini) answers questions about my work and lights up the projects it mentions.

**Everything is live from GitHub.** Add, rename, describe or delete a repo and the map, counts, archive and agent update on their own within about 10 minutes. No code changes needed.

Stack: Next.js 16 (App Router, Cache Components), Tailwind CSS 4, Framer Motion, `@google/genai`.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm test                     # categorising and map layout tests
```

## Environment variables

| Name | Required | What it is |
|---|---|---|
| `GEMINI_API_KEY` | yes, for chat | Key from Google AI Studio. Server-side only. |
| `GEMINI_MODEL` | no | First model to try (default `gemini-3.1-flash-lite`). If it's busy the route falls back to `gemini-3.8-flash`, then `gemini-3.5-flash`. |
| `GITHUB_USERNAME` | no | Defaults to `sohamsv`. |
| `GITHUB_TOKEN` | no | Fine-grained token, public repos read-only. Raises GitHub's limit from 60 to 5000 requests/hour. |
| `REVALIDATE_SECRET` | yes | Long random string protecting `/api/revalidate`. |

Without a Gemini key the site still works; the chat just says it isn't set up.

## Controlling categories from GitHub

Each repo is placed in an era automatically, by the first rule that matches:

1. **Topic override.** Add one of these topics to the repo on GitHub: `era-web`, `era-ml`, `era-analytics`, `era-agents`.
2. **Keywords** in the name, description or topics (e.g. *agent, llm* → AI agents; *prediction, classification, segmentation* → ML; *GA4, dashboard, analysis, SQL* → analytics; *django, html, website* → web).
3. **Year created** as a fallback.

Add the topic **`featured`** to pin a repo as a moon on the map (otherwise the map shows each era's most-starred, most recently updated repos). Forks and the profile README repo are hidden.

## Refreshing instantly

The data refreshes every 10 minutes by itself. To refresh right away, open:

```
https://<your-site>/api/revalidate?secret=<REVALIDATE_SECRET>
```

(It also accepts signed GitHub webhooks, using `REVALIDATE_SECRET` as the webhook secret, if you want to add one to a repo.)

## Where things live

- `lib/github.ts` – fetches repos and profile, cached with `"use cache"` + `cacheTag("repos")`.
- `lib/categorize.ts` – era rules, counts, ranking.
- `lib/mapLayout.ts` – positions planets, moons and labels without overlaps, keeping the chat launcher's corner free.
- `components/Constellation.tsx` – the animated SVG map. `components/EraList.tsx` is the phone version.
- `components/ChatWidget.tsx` + `app/api/chat/route.ts` – the chat launcher, panel and Gemini route (rate limited, 500-character messages, last 10 turns).
- `app/projects` – searchable archive of every repo; `app/about` – bio and era timeline.

## Deployment

Hosted on Vercel and connected to this repo, so every push to `master` deploys automatically.

- Live site: https://sohamvaidya.vercel.app (also https://soham-vaidya.vercel.app and https://sohamsv.vercel.app)
- Vercel dashboard (owner only): https://vercel.com/sohamsvs-projects/portfolio
