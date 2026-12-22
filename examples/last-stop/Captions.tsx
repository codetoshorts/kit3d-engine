// Captions: 1-2 words at a time from timings.json, Poppins ExtraBold (SIL OFL, public/fonts), a 3-frame pop on each new caption.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import T from "./timings.json";

type W = { w: string; s: number; e: number };
const FONT = "CaptionFont";
/** group the words two by two; a group never runs across a full stop, a comma or a colon */
export const captionsFrom = (words: W[], per = 2) => {
  const out: { t0: number; t1: number; text: string }[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) out.push({ t0: cur[0].s, t1: cur[cur.length - 1].e, text: cur.map((x) => x.w).join(" ") }); cur = []; };
  for (const w of words) { cur.push(w); if (cur.length >= per || /[.!?,:;]$/.test(w.w)) flush(); }
  flush();
  for (let i = 0; i + 1 < out.length; i++) if (out[i + 1].t0 - out[i].t1 < 0.35) out[i].t1 = out[i + 1].t0;   // no blink between close captions
  return out;
};
const CAPS = captionsFrom((T as { words: W[] }).words);

let fontP: Promise<unknown> | null = null;
export const useCaptionFont = () => {
  const [ok, setOk] = useState(false);
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => {
    fontP ??= new FontFace(FONT, `url(${staticFile("fonts/Poppins-ExtraBold.woff2")}) format("woff2")`, { weight: "800" }).load()
      .then((f) => { (document.fonts as unknown as { add: (x: FontFace) => void }).add(f); }).catch((e) => console.error("caption font failed", e));
    fontP.then(() => { setOk(true); continueRender(handle); });
  }, [handle]);
  return ok;
};

/** top = the caption's top edge as a share of the frame height */
export const Captions: React.FC<{ f: number; fps: number; top?: number }> = ({ f, fps, top = 0.68 }) => {
  const t = f / fps, c = CAPS.find((x) => t >= x.t0 - 0.03 && t < x.t1);
  if (!c) return null;
  const age = f - Math.round((c.t0 - 0.03) * fps), s = age < 3 ? 1.1 - 0.033 * age : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: `${(top * 100).toFixed(2)}%`, width: "100%", textAlign: "center", transform: `scale(${s})`, whiteSpace: "nowrap",
        fontFamily: `'${FONT}', 'Arial Black', sans-serif`, fontWeight: 800, fontSize: 72, lineHeight: 1.1, color: "#ffffff",
        WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "3px 4px 0 #000" }}>{c.text}</div>
    </AbsoluteFill>
  );
};
