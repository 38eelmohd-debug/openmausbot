# Design and motion notes

What this page takes from Scrolltide, and how it is bent to the Aulē Arch identity. Brand rules (colours, fonts,
voice, "تصور ثلاثي الأبعاد" on every render) come from the studio's identity constitution and win any conflict.

## Principles taken from Scrolltide

Source: Scrolltide's public skill and house style, measured across 317 of their builds
(<https://github.com/scrolltide/ai-studio-skill>, MIT for the patterns). Nothing of their branding or library builds is used.

1. **One scroll moment per page.** Here it is the brand's own idea: *scrolling opens the courtyard (αὐλή) until the
   villa fills the screen.* Everything else stays quiet so that moment reads.
2. **Scroll motion is arithmetic, not animation.** Each beat is a window of progress (`range(p, a, b)`), eased with
   `smoothstep` or `easeOutCubic`. No CSS transition on anything the loop writes.
3. **One rAF loop runs the page.** Lenis (`lerp 0.09`) advances first, then each section reads its own progress and
   writes styles straight to its elements. React state changes only when a discrete index changes (the reel's
   active frame, the reached process step).
4. **Pinned stages in `svh`** (hero 440svh, reel 100svh + 52svh per frame) so mobile browser bars don't resize them.
5. **Real media, two cuts.** The studio's own renders, served at 1600 and 800 wide; no grey boxes, no stock.
6. **Quiet ground, one accent.** Per the AuleArch handover (chosen by Aqeel over the design-system artifact on
   12 Dec 2026): mist `#efefef` ground, graphite `#323232` text and dark sections, hairlines in `#ddd3c4`, and
   `clay` used once on the page (the 2% offer figure). No gradients or shadows.
7. **One family.** IBM Plex Sans Arabic only, headings at 700, Latin included.
8. **Fitted wordmark.** The closing «Aulē» is sized by measurement to the container, not by `vw`.
9. **Reveals never leave a blank page.** Hidden only after a `js` class is set; `prefers-reduced-motion` shows
   every final state, turns off smoothing and keeps the scroll mapping.

## Arabic and RTL adjustments

- No letter-spacing on Arabic (it breaks letter joining); headlines resolve with blur, rise and opacity instead.
- The reel runs right to left, with its focus line left of centre.
- Numbers that change are `tabular-nums` and set `dir="ltr"`.

## Motion tokens

| Use | Value |
| --- | --- |
| Entrances | `cubic-bezier(0.16, 1, 0.3, 1)`, 800ms, 70ms stagger |
| Hovers | 200ms |
| Hero beats | intro out 0–0.20 · courtyard opens 0.04–0.56 · headline resolves 0.46–0.70 |
| Reel | slides over 0.05–0.95 of its stage; frames dim and shrink by distance from the focus line |
