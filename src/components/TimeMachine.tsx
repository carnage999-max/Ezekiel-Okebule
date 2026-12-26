"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "./TimeMachine.css";

// Plain class names (not a CSS module): next.config.ts pipes every *.css file
// through the Tailwind loader, which turns a module into global CSS and drops
// the generated names.
const styles = {
  root: "tm-root",
  svg: "tm-svg",
  frame: "tm-frame",
  n2: "tm-n2",
  n3: "tm-n3",
  n8: "tm-n8",
  first: "tm-first",
  bob: "tm-bob",
  streak: "tm-streak",
  tw: "tm-tw",
  ring: "tm-ring",
  skip: "tm-skip",
  sr: "tm-sr",
};
import {
  machine,
  textWidth,
  stars,
  streaks,
  textRects,
  tunnel,
  type Rect,
} from "./timeMachineArt";

const START_YEAR = 2026;
const END_YEAR = 1999;
const COUNT_MS = 1800; // the year counter finishes just before...
const REDIRECT_MS = 2000; // ...we leave for the retro site

const MACHINE_X = 80 - 34; // centres the hull (its centre is x=34 inside the sprite)
const MACHINE_Y = 26;

const CAPTION = "TRAVELLING TO 1999";
const caption = textRects(CAPTION, 80, 79, 1, "#ffe58a");
const PLATE_W = textWidth(CAPTION, 1) + 8;

const css = (vars: Record<string, string>) => vars as CSSProperties;

function Pixels({ rects }: { rects: Rect[] }) {
  return (
    <>
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
      ))}
    </>
  );
}

/** Shows one frame of a set at a time; see TimeMachine.module.css. */
function Frames({ frames, cycle }: { frames: Rect[][]; cycle: number }) {
  const n = frames.length;
  const cls = n === 2 ? styles.n2 : n === 3 ? styles.n3 : styles.n8;
  return (
    <>
      {frames.map((rects, i) => (
        <g
          key={i}
          className={`${styles.frame} ${cls} ${i === 0 ? styles.first : ""}`}
          style={css({ "--d": `${cycle}s`, "--o": `${(i * cycle) / n}s` })}
        >
          <Pixels rects={rects} />
        </g>
      ))}
    </>
  );
}

export default function TimeMachine({ destination }: { destination: string }) {
  const [year, setYear] = useState(START_YEAR);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = reduceMotion ? 1 : Math.min(1, (now - t0) / COUNT_MS);
      const eased = 1 - (1 - p) * (1 - p);
      setYear(START_YEAR - Math.round((START_YEAR - END_YEAR) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // replace(), not assign(): this page should not be left in the history,
    // or Back from the retro site would bounce straight back into it.
    const timer = window.setTimeout(() => window.location.replace(destination), REDIRECT_MS);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [destination]);

  const yearText = String(year);
  const yearShadow = textRects(yearText, 82, 8, 3, "#1a0f2e");
  const yearFront = textRects(yearText, 80, 6, 3, "#ffe14d");

  return (
    <div className={styles.root}>
      <svg
        className={styles.svg}
        viewBox="0 0 160 90"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Pixel art of a time machine flying through a tunnel of light while a year counter runs backwards"
      >
        {/* stars */}
        {stars.map((s, i) => (
          <rect
            key={i}
            x={s.x}
            y={s.y}
            width={s.size}
            height={s.size}
            fill={s.c}
            className={s.twinkle ? styles.tw : undefined}
            style={s.twinkle ? css({ "--d": `${1.4 + s.twinkle * 0.8}s`, "--o": `${-((i * 0.37) % 2)}s` }) : undefined}
          />
        ))}

        {/* tunnel of nested squares, colours cycling outward */}
        {tunnel.map((t) => (
          <rect
            key={t.i}
            x={t.x}
            y={t.y}
            width={t.size}
            height={t.size}
            fill="none"
            stroke={t.colour}
            strokeWidth={t.stroke}
            className={styles.ring}
            style={css({ "--o": `${-(((6 - (t.i % 6)) % 6) * 0.2)}s` })}
          />
        ))}

        {/* speed lines */}
        <g className={styles.streak}>
          {[-80, 0, 80, 160, 240].map((tx) => (
            <g key={tx} transform={`translate(${tx},0)`}>
              {streaks.map((s, i) => (
                <rect key={i} x={s.x} y={s.y} width={s.w} height={1} fill={s.c} fillOpacity={0.75} />
              ))}
            </g>
          ))}
        </g>

        {/* the machine */}
        <g transform={`translate(${MACHINE_X},${MACHINE_Y})`}>
          <g className={styles.bob}>
            <Pixels rects={machine.ringBack} />
            <Pixels rects={machine.hull} />
            <Pixels rects={machine.ringFront} />
            <Frames frames={machine.handFrames} cycle={1.2} />
            <Frames frames={machine.flameFrames} cycle={0.36} />
            <Frames frames={machine.blinkFrames} cycle={0.6} />
          </g>
        </g>

        {/* year counter + caption */}
        <Pixels rects={yearShadow} />
        <Pixels rects={yearFront} />
        <rect x={80 - PLATE_W / 2} y={77} width={PLATE_W} height={9} fill="#07031a" fillOpacity={0.85} />
        <Pixels rects={caption} />
      </svg>

      <p className={styles.sr} role="status">
        Travelling to 1999. You will arrive at the retro edition of this site in a moment.
      </p>
      <a className={styles.skip} href={destination}>
        Skip the ride
      </a>
    </div>
  );
}
