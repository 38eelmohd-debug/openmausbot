import type { ReactNode } from "react";

/** Three parts of the drawing per stage, in the order of the stage's three checks (journey.ts). */
const parts: [ReactNode, ReactNode, ReactNode][] = [
  // 1. soil report, permit, contracts
  [
    <path key="a" d="M40 378H100M170 378H640M40 414H640" strokeDasharray="2 9" />,
    <path key="b" d="M85 341V456M578 341V456" strokeDasharray="5 5" />,
    <path key="c" d="M146 312q0-7 7-7t7 7zM143 312h20M148 313q0 6 5 6t5-6M153 319V331M153 331l-4 10M153 331l4 10M153 323l9 2M153 323l-5 6M161 319h9v11h-9zM164 323h3M164 326h3" />,
  ],
  // 2. excavation, steel, footings
  [
    <path key="a" d="M100 341L112 372H308L318 346L328 372H478L490 341" strokeDasharray="6 5" />,
    <path key="b" d="M181 356V344M185 356V344M285 356V344M289 356V344M346 356V344M350 356V344M455 356V344M459 356V344M170 367.500H196M274 367.500H300M335 367.500H361M444 367.500H470" />,
    <path key="c" className="vk-fill" d="M168 356H198V364H168zM272 356H302V364H272zM333 356H363V364H333zM442 356H472V364H442z" />,
  ],
  // 3. damp-proofing, backfill, ground tank
  [
    <path key="a" d="M165 367V353H177V342M201 367V353H189V344M269 367V353H281V344M305 367V353H293V342M330 367V353H342V342M366 367V353H354V344M439 367V353H451V344M475 367V353H463V342" />,
    <path key="b" d="M208 349h.1M220 356h.1M232 349h.1M244 356h.1M256 349h.1M214 364h.1M238 364h.1M262 364h.1M374 349h.1M386 356h.1M398 349h.1M410 356h.1M422 349h.1M380 364h.1M404 364h.1M428 364h.1" strokeWidth="3" />,
    <path key="c" d="M115 354H159q3 0 3 3V391q0 3-3 3H115q-3 0-3-3V357q0-3 3-3zM112 366q6-4 12.500 0t12.500 0t12.500 0t12.500 0M128 354v-13h14v13" />,
  ],
  // 4. ground floor slab, first floor slab, roof room and stair
  [
    <g key="a">
      <path className="vk-fill" d="M180 336H290V342H180zM345 336H460V342H345zM180 268H290V274H180zM345 268H460V274H345zM180 342h6v14h-6zM284 342h6v14h-6zM345 342h6v14h-6zM454 342h6v14h-6z" />
      <path d="M181 274V336M185 274V336M285 274V336M289 274V336M346 274V336M350 274V336M455 274V336M459 274V336" />
    </g>,
    <g key="b">
      <path className="vk-fill" d="M180 198H290V204H180zM345 198H460V204H345z" />
      <path d="M181 204V268M185 204V268M285 204V268M289 204V268M346 204V268M350 204V268M455 204V268M459 204V268" />
    </g>,
    <g key="c">
      <path className="vk-fill" d="M180 143H252V149H180z" />
      <path d="M181 149V198M185 149V198M247 149V198M251 149V198M376 336v-8h8v-8h8v-8h8v-8h8v-8h8v-8h8v-8h8v-6" />
    </g>,
  ],
  // 5. ground floor walls, first floor walls, boundary wall
  [
    <path key="a" className="vk-fill" d="M180 274h6v14h-6zM180 324h6v12h-6zM454 274h6v14h-6zM454 324h6v12h-6z" />,
    <path key="b" className="vk-fill" d="M180 204h6v16h-6zM180 252h6v16h-6zM454 204h6v16h-6zM454 252h6v16h-6zM180 149h6v49h-6zM246 149h6v14h-6zM246 188h6v10h-6zM284 186h6v12h-6zM345 186h6v12h-6zM454 186h6v12h-6z" />,
    <path key="c" className="vk-fill" d="M82 300h6v41h-6zM575 300h6v41h-6z" />,
  ],
  // 6. electricity, plumbing, air conditioning
  [
    <path key="a" d="M263 296h9v14h-9zM266 306h3M267.500 296V279H238M267.500 279V209M198 170q18-17 36 0M205 177q11-10 22 0M216 184h.1" />,
    <path key="b" d="M197 143v-20q0-4 4-4h26q4 0 4 4v20M197 128h34M210 119v-5h8v5M156 354V348H173V112H214" />,
    <path key="c" d="M400 209H450V217H400zM410 217v6M422 217v6M434 217v6M190 209H240V217H190zM200 217v6M212 217v6M224 217v6M190 279H221V286H190zM198 286v6M208 286v6" />,
  ],
  // 7. plaster, waterproofing, flood test
  [
    <path key="a" d="M177 152V218M177 254V286M177 326V338M463 188V218M463 254V286M463 326V338M255 150V162M255 190V196" />,
    <path key="b" d="M258 192V195H281V188M354 188V195H451V188" strokeWidth="2.4" />,
    <path key="c" d="M259 190q3.500-3 7 0t7 0t7 0M356 190q6-3 12 0t12 0t12 0t12 0t12 0t12 0t12 0t9 0" />,
  ],
  // 8. tiles, stair, doors and windows
  [
    <path key="a" d="M188 333.500H282M353 333.500H452M188 265.500H282M353 265.500H452M200 336v-2.500M214 336v-2.500M228 336v-2.500M242 336v-2.500M256 336v-2.500M270 336v-2.500M200 268v-2.500M214 268v-2.500M228 268v-2.500M242 268v-2.500M256 268v-2.500M270 268v-2.500M366 268v-2.500M380 268v-2.500M394 268v-2.500M408 268v-2.500M422 268v-2.500M436 268v-2.500" />,
    <path key="b" d="M380 328V314L420 274M388 320V306M396 312V298M404 304V290M412 296V282" />,
    <path key="c" className="vk-pane" d="M178 288h10v36h-10zM178 306h10M178 220h10v32h-10zM178 236h10M452 288h10v36h-10zM452 306h10M452 220h10v32h-10zM452 236h10M244 163h10v25h-10zM258 265V226H278V265M273 247v4M429 265V226H447V265M433 247v4" />,
  ],
  // 9. paint, kitchen, light and cooling
  [
    <path key="a" d="M126 206H158V217H126zM158 211H164V224H143V232M139 232h8v24h-8zM126 200V176M133 200V168M140 200V180M147 200V170M154 200V184" />,
    <path key="b" d="M352 333V317H374V333M363 317V333M352 283H370V299H352zM361 283V299M368 317v-6h-5" />,
    <path key="c" d="M362 179h26q2 0 2 2v12q0 2-2 2h-26q-2 0-2-2v-12q0-2 2-2zM402 179h26q2 0 2 2v12q0 2-2 2h-26q-2 0-2-2v-12q0-2 2-2zM369 187a6 6 0 1 0 12 0a6 6 0 1 0-12 0M409 187a6 6 0 1 0 12 0a6 6 0 1 0-12 0M232 274v12M225 292q0-6 7-6t7 6zM389 204v14M381 224q0-6 8-6t8 6z" />,
  ],
  // 10. snags closed, papers, moved in
  [
    <path key="a" d="M468 341V290M476 341V290M462 290L566 280V286L462 296zM476 316L508 290" />,
    <path key="b" d="M318 341V286M318 312l-10-12M318 304l9-11M300 288q-9-6-4-16q-4-14 11-16q8-13 20-4q14 0 12 14q8 10-2 18q-5 10-17 5q-10 6-20-1zM614 341V284M614 306l-9-10M614 300l9-11M592 286q-9-8-3-18q-3-15 12-17q10-13 23-3q14 1 12 16q7 11-3 19q-7 9-19 4q-12 6-22-1zM96 341q1-14 5-16q1 8 3 16q2-12 6-13q0 8-2 13" />,
    <path key="c" d="M202 332v-12q0-3 4-3h3v9h32v-9h3q4 0 4 3v12M202 329h46M258 332v-7h16v7M196 264v-16M196 259h52v5M200 259v-6h13v6M372 264v-14M364 250h50M406 264v-14M356 264v-20M356 254h9M423 264v-20M423 254h-9M484 334h-3q-3 0-3-4v-6q0-4 5-5l13-2 10-10q2-2 6-2h20q5 0 8 4l8 9 12 2q5 1 5 6v5q0 3-4 3h-3M500 334h42M485 334a7 7 0 1 0 14 0a7 7 0 1 0-14 0M543 334a7 7 0 1 0 14 0a7 7 0 1 0-14 0" />,
  ],
];

export type PartState = "done" | "now" | "next" | "gone";

// The dig and the flood test leave the site once the build moves on.
const passing = (stage: number, part: number) => (stage === 2 && part === 0) || (stage === 7 && part === 2);

/** Ink for what is built, clay for what is left of the stage being looked at, faint for what is ahead. */
export const partState = (stage: number, part: number, at: number, ticks: number[], selected = at): PartState => {
  const done = stage < at || (stage === at && ticks.includes(part));
  if (stage === selected && !(stage === at && done)) return "now";
  if (stage < at && passing(stage, part)) return "gone";
  return done ? "done" : "next";
};

/** The guide's villa section, drawn by the owner's own progress. */
export default function Sketch({
  state,
  label,
  onPick,
}: {
  state: (stage: number, part: number) => PartState;
  label: string;
  onPick?: (stage: number) => void;
}) {
  return (
    <svg
      className="vk"
      viewBox="40 96 600 364"
      role="img"
      aria-label={label}
      onClick={
        onPick &&
        ((e) => {
          const n = nearest(e.currentTarget, e.clientX, e.clientY);
          if (n) onPick(n);
        })
      }
    >
      <path className="vk-ground" d="M40 341H640" />
      {/* what is still ahead goes under what is built */}
      {(["next", "done", "now"] as const).map((layer) =>
        parts.map((three, i) =>
          three.map((art, j) =>
            state(i + 1, j) === layer ? (
              <g key={`${i}-${j}`} className={`vk-part is-${layer}`} data-stage={i + 1}>
                {art}
              </g>
            ) : null,
          ),
        ),
      )}
    </svg>
  );
}

/** The lines are thin, so a tap picks the nearest one within a finger's reach. */
function nearest(svg: SVGSVGElement, x: number, y: number) {
  let best = 0;
  let gap = 22;
  svg.querySelectorAll<SVGPathElement>("[data-stage] path").forEach((el) => {
    const m = el.getScreenCTM();
    if (!m) return;
    const length = el.getTotalLength();
    for (let at = 0; at <= length; at += 5) {
      const q = el.getPointAtLength(at).matrixTransform(m);
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < gap) {
        gap = d;
        best = Number(el.closest<SVGGElement>("[data-stage]")?.dataset.stage);
      }
    }
  });
  return best;
}
