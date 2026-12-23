import type { StageId } from "./data";

/** The villa as an architect's section. Parts ink in as each stage is reached. */
export default function VillaSection({
  now,
  done,
  label,
  onPick,
}: {
  now: StageId[];
  done: StageId[];
  label: string;
  onPick: (id: StageId) => void;
}) {
  const part = (id: StageId) => {
    const state = now.includes(id) ? "is-now" : done.includes(id) ? "is-done" : "is-next";
    return { className: `vs-part ${state}`, onClick: () => onPick(id) };
  };
  return (
    <svg className="vs" viewBox="40 96 600 372" role="img" aria-label={label}>
      <g {...part("soil")}>
        <path d="M40 378H100M170 378H640M40 414H640" strokeDasharray="2 9" />
        <path d="M265 342V436M400 342V436" strokeWidth="2" />
        <path d="M259 342h12v12h-12zM259 366h12v12h-12zM259 390h12v12h-12zM259 414h12v12h-12zM394 342h12v12h-12zM394 366h12v12h-12zM394 390h12v12h-12zM394 414h12v12h-12z" className="vs-fill" />
        <path d="M292 428q9-6 18 0t18 0t18 0t18 0" />
      </g>

      <path className="vs-ground" d="M40 341H640" />

      <g {...part("survey")}>
        <path d="M85 341V456M578 341V456" strokeDasharray="5 5" />
        <path d="M85 450H578M79 456l12-12M572 456l12-12" />
        <path d="M85 341V296l16 6-16 7M578 341V296l16 6-16 7" />
      </g>

      <g {...part("build")}>
        {/* slabs, walls and footings are cut, so they are solid */}
        <path
          className="vs-fill"
          d="M180 336H290V342H180zM180 268H290V274H180zM180 198H290V204H180zM180 143H252V149H180z
             M345 336H460V342H345zM345 268H460V274H345zM345 198H460V204H345z
             M180 274h6v14h-6zM180 324h6v12h-6zM180 204h6v16h-6zM180 252h6v16h-6zM180 149h6v49h-6zM246 149h6v14h-6zM246 188h6v10h-6z
             M284 186h6v12h-6zM454 186h6v12h-6z
             M454 274h6v14h-6zM454 324h6v12h-6zM454 204h6v16h-6zM454 252h6v16h-6z
             M168 356H198V364H168zM180 342h6v14h-6zM272 356H302V364H272zM284 342h6v14h-6zM333 356H363V364H333zM345 342h6v14h-6zM442 356H472V364H442zM454 342h6v14h-6z
             M85 300h5v41h-5zM573 300h5v41h-5z"
        />
        <path d="M183 288V324M183 220V252M249 163V188M457 288V324M457 220V252" />
        <path d="M285 274V336M289 274V336M285 204V268M289 204V268M346 274V336M350 274V336M346 204V268M350 204V268" />
        <path d="M290 271H345" strokeDasharray="4 4" />
        <path d="M376 336v-8h8v-8h8v-8h8v-8h8v-8h8v-8h8v-8h8v-6" />
      </g>

      <g {...part("supervise")}>
        <g transform="translate(46 0)">
          <path d="M100 312q0-7 7-7t7 7zM97 312h20" />
          <path d="M102 313q0 6 5 6t5-6M107 319V331M107 331l-4 10M107 331l4 10M107 323l9 2M107 323l-5 6" />
          <path d="M115 319h9v11h-9zM118 323h3M118 326h3" />
        </g>
      </g>

      <g {...part("tank")}>
        <rect x="112" y="354" width="50" height="40" rx="3" />
        <path d="M112 366q6-4 12.500 0t12.500 0t12.500 0t12.500 0M128 354v-13h14v13" />
        <path d="M197 143v-20q0-4 4-4h26q4 0 4 4v20M197 128h34M210 119v-5h8v5" />
        <path d="M156 354V348H173V112H214" strokeDasharray="3 3" />
      </g>

      <g {...part("ac")}>
        <rect x="362" y="177" width="30" height="20" rx="2" />
        <rect x="400" y="177" width="30" height="20" rx="2" />
        <circle cx="377" cy="187" r="6" />
        <circle cx="415" cy="187" r="6" />
        <path d="M400 209H450V217H400zM410 217v6M422 217v6M434 217v6" />
        <path d="M190 209H240V217H190zM200 217v6M212 217v6M224 217v6" />
        <path d="M190 279H221V286H190zM198 286v6M208 286v6" />
        <path d="M415 197V209" strokeDasharray="3 3" />
      </g>

      <g {...part("smart")}>
        <path d="M198 170q18-17 36 0M205 177q11-10 22 0" />
        <circle cx="216" cy="184" r="2.5" />
        <path d="M462 280h5l9 4-2 6-9-4M566 310h6v11h-6zM569 314v1" />
        <path d="M263 296h9v14h-9zM266 306h3" />
      </g>

      <g {...part("windows")}>
        <path d="M178 288h10v36h-10zM178 306h10M178 220h10v32h-10zM178 236h10M452 288h10v36h-10zM452 306h10M452 220h10v32h-10zM452 236h10" />
      </g>

      <g {...part("doors")}>
        <path d="M258 268V226H278V268M273 248v4M429 268V226H447V268M433 248v4" />
      </g>

      <g {...part("railing")}>
        <path d="M380 328V314L420 274M388 320V306M396 312V298M404 304V290M412 296V282" />
      </g>

      <g {...part("garage")}>
        <path d="M563 341V310q0-8-8-8H520M559 341V311q0-5-5-5H520M559 332h4M559 322h4M546 302v4M534 302v4" />
        <path d="M509 299h11v10h-11z" />
      </g>

      <g {...part("paint")}>
        <path d="M130 206H162V217H130zM162 211H168V224H147V232M143 232h8v24h-8z" />
        <path d="M130 200V176M137 200V168M144 200V180M151 200V170M158 200V184" />
      </g>

      <g {...part("shade")}>
        <path d="M468 341V290M476 341V290M462 290L566 280V286L462 296z" />
        <path d="M476 316L508 290" />
        <path d="M484 334h-3q-3 0-3-4v-6q0-4 5-5l13-2 10-10q2-2 6-2h20q5 0 8 4l8 9 12 2q5 1 5 6v5q0 3-4 3h-3M500 334h42" />
        <circle cx="492" cy="334" r="7" />
        <circle cx="550" cy="334" r="7" />
      </g>

      <g {...part("trees")}>
        <path d="M318 341V286M318 312l-10-12M318 304l9-11" />
        <path d="M300 288q-9-6-4-16q-4-14 11-16q8-13 20-4q14 0 12 14q8 10-2 18q-5 10-17 5q-10 6-20-1z" />
        <path d="M614 341V284M614 306l-9-10M614 300l9-11" />
        <path d="M592 286q-9-8-3-18q-3-15 12-17q10-13 23-3q14 1 12 16q7 11-3 19q-7 9-19 4q-12 6-22-1z" />
        <path d="M96 341q1-14 5-16q1 8 3 16q2-12 6-13q0 8-2 13" />
      </g>

      <g {...part("kitchen")}>
        <path d="M352 336V317H374V336M363 317V336M352 283H370V299H352zM361 283V299M368 317v-6h-5" />
      </g>

      <g {...part("furniture")}>
        <path d="M202 334v-14q0-3 4-3h3v9h32v-9h3q4 0 4 3v14M202 330h46" />
        <path d="M258 334v-8h16v8" />
        <path d="M196 266v-18M196 260h52v6M200 260v-6h13v6" />
        <path d="M232 274v12M225 292q0-6 7-6t7 6z" />
        <path d="M372 266v-16M364 250h50M406 266v-16M356 266v-22M356 254h9M423 266v-22M423 254h-9" />
        <path d="M389 204v14M381 224q0-6 8-6t8 6z" />
      </g>
    </svg>
  );
}
