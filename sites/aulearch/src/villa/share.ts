import { brand } from "@/content";
import { track } from "./journey-copy";

const INK = "#323232";
const W = 1080;
const H = 1350;

/** Draws the owner's sketch and percentage on one picture: no name, plan or photo of the house. True if saved as a file. */
export async function shareCard(svg: SVGSVGElement, built: number, stage: string): Promise<boolean> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", "1800");
  copy.setAttribute("height", "1092");
  const css = document.createElementNS("http://www.w3.org/2000/svg", "style");
  css.textContent = `path{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.vk-fill{fill:currentColor;stroke:none}.vk-pane{fill:#efefef}.vk-ground{stroke:${INK};stroke-width:2}
.is-next{color:#cfc4b3}.is-done{color:${INK}}.is-now{color:#a8593a}`;
  copy.prepend(css);
  const art = new Image();
  art.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await art.decode();

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const font = getComputedStyle(document.body).fontFamily;
  g.fillStyle = "#efefef";
  g.fillRect(0, 0, W, H);
  g.fillStyle = INK;
  g.direction = "rtl";
  g.textAlign = "right";
  const line = (text: string, y: number, size: number, weight: number) => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillText(text, W - 80, y);
  };
  line(track.shareTitle, 170, 64, 700);
  g.direction = "ltr";
  line(`${built}%`, 390, 220, 700);
  g.direction = "rtl";
  line(stage, 480, 46, 400);
  g.drawImage(art, 60, 560, 960, 582);
  line(brand.nameAr, 1265, 40, 700);
  g.direction = "ltr";
  g.textAlign = "left";
  g.fillText(brand.nameLatin, 80, 1265);

  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
  if (!blob) throw new Error("blob");
  const file = new File([blob], "aulearch-home.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] }).catch((e: Error) => {
      if (e.name !== "AbortError") throw e;
    });
    return false;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return true;
}
