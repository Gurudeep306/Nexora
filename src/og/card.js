// The one Open Graph card (docs/redesign/06 A5): 1200×630, dark, text only. The mark and
// "NexoraGuru" top left; a small trail (Courses / DSA / Binary search); the title in Newsreader 500
// (up to three lines); a 1.5px ink line that ends in the stop; the address. Drawn with satori
// (MPL-2.0) into SVG and resvg (MPL-2.0) into PNG, on our own server, with fonts from @fontsource
// (OFL-1.1). Colours are the Nexora Ink dark tokens (docs/redesign/00-decisions.md §3.1).
"use strict";

const fs = require("fs");
const path = require("path");

const W = 1200;
const H = 630;
const INK = {
  bg: "#0D0E12",
  text: "#E8E9EC",
  text3: "#95989F",
  hair: "#2B2E34",
  stop: "#F75F4C",
};

const ROOT = path.join(__dirname, "..", "..");
const font = (pkg, file) => fs.readFileSync(path.join(ROOT, "node_modules", "@fontsource", pkg, "files", file));

let fontsCache = null;
function fonts() {
  return (fontsCache ||= [
    { name: "Inter", data: font("inter", "inter-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Inter", data: font("inter", "inter-latin-500-normal.woff"), weight: 500, style: "normal" },
    { name: "Newsreader", data: font("newsreader", "newsreader-latin-500-normal.woff"), weight: 500, style: "normal" },
  ]);
}

let markCache = null;
/** The mark as drawn for dark backgrounds (client/public/brand), as a data URI. */
function mark() {
  if (markCache) return markCache;
  const svg = fs.readFileSync(path.join(ROOT, "client", "public", "brand", "ngmark-on-dark.svg"), "utf8");
  return (markCache = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`);
}

// satori takes a React-like element tree; plain objects need no JSX.
const el = (type, style, children) => ({ type, props: children === undefined ? { style } : { style, children } });

/** Keep text to what fits: one line for the trail, about three lines for the title. */
const clip = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};

function tree({ crumb, title, foot = "nexoraguru.in" }) {
  const t = clip(title, 110);
  const size = t.length > 70 ? 52 : 64;
  const M = 64;
  const inner = el(
    "div",
    { width: W - 2 * M, height: H - 2 * M, display: "flex", flexDirection: "column", fontFamily: "Inter" },
    [
      el("div", { display: "flex", alignItems: "center", gap: 16 }, [
        { type: "img", props: { src: mark(), width: 48, height: 48, style: { width: 48, height: 48 } } },
        el("div", { color: INK.text, fontSize: 30, fontWeight: 500 }, "NexoraGuru"),
      ]),
      el("div", { display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center" }, [
        crumb ? el("div", { color: INK.text3, fontSize: 28, marginBottom: 20 }, clip(crumb, 70)) : null,
        el("div", { color: INK.text, fontSize: size, fontFamily: "Newsreader", fontWeight: 500, lineHeight: 1.15, maxHeight: size * 1.15 * 3, overflow: "hidden" }, t),
      ].filter(Boolean)),
      // The line ends in the stop.
      el("div", { display: "flex", alignItems: "center", marginBottom: 24 }, [
        el("div", { flexGrow: 1, height: 2, backgroundColor: INK.text }),
        el("div", { width: 14, height: 14, borderRadius: 7, backgroundColor: INK.stop, marginLeft: 6 }),
      ]),
      el("div", { color: INK.text3, fontSize: 24 }, foot),
    ],
  );
  return el("div", { width: W, height: H, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: INK.bg }, [inner]);
}

/** Render a card to a PNG buffer. */
async function renderCard(card) {
  const { default: satori } = await import("satori");
  const { Resvg } = require("@resvg/resvg-js");
  const svg = await satori(tree(card), { width: W, height: H, fonts: fonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
}

module.exports = { renderCard, tree, W, H, INK };
