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
