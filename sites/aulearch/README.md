# أوليه أرتش · Aulē Arch website

The studio's site rebuilt as a scroll-driven page: Next.js (App Router) + TypeScript + Tailwind CSS v4, with
[Lenis](https://github.com/darkroomengineering/lenis) smoothing and one `requestAnimationFrame` loop driving every
scroll moment. Arabic, right to left.

```bash
cd sites/aulearch
npm install
npm run dev      # http://localhost:3000
npm run build    # static prerender, deploys as-is to Vercel or Netlify
```

On Vercel, set the project's **Root Directory** to `sites/aulearch`.

## Where things are

| Path | What |
| --- | --- |
| `src/content.ts` | Every word, link and project on the page |
| `src/app/globals.css` | Brand tokens (from the identity constitution) and all section styles |
| `src/lib/scroll.ts` | The scroll loop: Lenis, `drive()`, progress helpers |
| `src/components/HeroStage.tsx` | The courtyard that opens as you scroll |
| `src/components/WorkReel.tsx` | Pinned sideways reel of project renders |
| `src/components/ProcessPath.tsx` | The line that draws through the five stages |
| `public/projects/` | Web copies of the studio's renders (WebP, 1600 and 800 wide) |
| `DESIGN-NOTES.md` | The design and motion rules this page follows |

## Adding or replacing renders

Put the original `.jpg` renders in a folder, then:

```bash
node scripts/optimize-images.mjs /path/to/renders
```

and add the frames to `projects` in `src/content.ts`.

## Owners' area: `/villa`

Each owner signs in with a name and a code and sees their own plans and renders, view only. This repo is public, so
the plans are stored encrypted (AES-256-GCM) in `owners-data/`, under file names that don't say whose they are.
`OWNERS_KEY` opens them; it lives in Vercel (Preview and Production) and never here.

- Add or change an owner: edit the private source folder, run
  `OWNERS_KEY=... node scripts/seal-owners.mjs /path/to/source`, commit `owners-data/`. A changed code signs that owner out.
- Floors stacked at `/villa`, each opening `/villa/plan/N`: a house whose `villa.json` has `posts`, and `iso` + `shape` on every floor
  (`src/villa/Stack.tsx`). Its plans are redrawn for display and say so. Houses without them keep the plan viewer on `/villa`.
  `gap` (default 50) sets the room between floors; a deep plot needs about 66.
- News for every owner: `news` in `src/villa/copy.ts`.
- `/villa/track`: the owner marks the stage the build has reached, which opens its tips, ticks off its three checks, and uploads site photos.
  Each check inks in one part of the drawing (`src/villa/Sketch.tsx`); the percentage uses the shares in `journey-copy.ts`. Stages and
  tips are in `src/villa/journey.ts`. Stage and photo list live in Redis; the photos in a **private** Vercel Blob store
  connected to the project (it sets `BLOB_STORE_ID`). Without a store, uploading is hidden. Previews keep separate records.
- Tips about one owner's own house: `tips` in their `villa.json` (stage number to `[title, text]` pairs). They ship sealed, never in the code.
- The `studio` account has no villa: it sees every owner's stage and photos at `/villa`.

## Games: `/tahaddi` and `/khabeer`

- `/tahaddi`: «أي منطقة تعرف عمارتها؟», six timed questions opening with a Saudi-series question; every
  score counts for the player's region. Modes: live head-to-head (`/api/duel`, random opponent or a friend
  room by 4-digit code), solo against a recorded player, and a "same questions" challenge link.
- `/khabeer`: «عندك خبير؟», 15 of 41 questions for people about to build; four levels.
- Photos and source links come from Arabic Wikipedia's summary API, fetched by the player's browser.
- Objections land in Redis; read them at `/api/game/report?key=…` once `REPORTS_KEY` is set in Vercel.
- Questions live in `src/game/data.ts`. The server re-scores every answer from that file.
- The region leaderboard, opponents and "better than X%" need an Upstash Redis database.
  In Vercel: Storage → Create → Upstash for Redis → connect it to this project (it adds
  `KV_REST_API_URL` and `KV_REST_API_TOKEN`), then redeploy. Without it both games still play;
  the leaderboard just stays empty.
