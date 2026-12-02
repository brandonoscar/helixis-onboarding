import { useEffect, useRef, useState } from "react";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/ibm-plex-sans";
import { AnalyticsOptOut, TrackingOptOut } from "./ConsentBar";
import { SIGNUP_LABEL, SIGNUP_PATH } from "./components/Waitlist";
import { APP_URL, DEMO_URL, GITHUB_URL } from "./lib/urls";
import { creditFor, type PagePhoto } from "./photos";

// ─────────────────────────────────────────────────────────────────────
// SITE CHROME — the nav, the footer, and everything more than one page
// needs.
//
// This exists because Occupella stopped being a landing page. /features and
// /pricing are real pages now, and a visitor who lands on one of them must
// get the same header, the same footer and the same way back as a visitor who
// arrived at /. The alternative — each page carrying its own copy of the nav —
// is how the wordmark ends up in two places with two paddings and the
// "Start setup" button says something different on one of them.
//
// ⚠ THE DESIGN SPEC LIVES IN Landing.tsx's header comment AND IT GOVERNS THIS
// FILE TOO. Weight ceiling 600, negative tracking scaled to size, one
// chromatic accent (--iris) and nothing else, 1px hairlines instead of
// shadows, hover changes background or hairline but never scale. New pages
// that quietly relax any of those are how a considered page becomes a
// templated one.
//
// ⚠ WHAT BELONGS HERE vs IN A PAGE. Shared chrome and the primitives every
// page uses (Reveal, Icon, the section rhythm, the card grids). NOT the
// landing hero, the rotating word, the tilting product panel or the
// alternating bands — those are the front door's and moving them here would
// invite a second page to borrow them, which is exactly how every page ends
// up looking like the homepage.
//
// ⚠ Legal.tsx keeps its OWN shell, deliberately. Those are long-form
// documents that carriers and procurement read, they render at a narrower
// measure, and they were working before this refactor. Unifying them is a
// real improvement and a real risk; it is not worth taking the night before a
// launch. If you do it later, the thing to preserve is the reading measure —
// 720px, not 1120px.
// ─────────────────────────────────────────────────────────────────────

export const siteCss = `
  /* ── marketing tokens ────────────────────────────────────────────────
     Scoped to .lp, the root of every marketing page, so the setup wizard
     (/start) and the OAuth popup keep the app's own fonts and tokens untouched.
     Redefining the shared names (--iris, --line, --font-sans) here rather
     than inventing new ones is what lets theme.ts's .btn and every page's
     existing rules pick the marketing values up without a second copy.

     One chromatic colour, #1957A0, for primary buttons, links, the typed
     word in the hero and the closing band. The app's #1E73BC/#2A80CC read
     light next to the Fraunces headings. */
  .lp {
    --iris: #1957A0;
    --iris-hover: #144A8A;
    --iris-press: #0F3B70;
    --iris-soft: rgba(25, 87, 160, 0.10);
    --iris-ring: rgba(25, 87, 160, 0.35);
    --band: #E3EDF9;
    --line: #DCE3EC;
    --line-strong: #C5D0DD;
    --card-edge: #DCE3EC;
    --foot: #F6F8FB;
    --font-display: 'Fraunces Variable', Georgia, 'Times New Roman', serif;
    --font-sans: 'IBM Plex Sans Variable', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --dur-reveal: 200ms;
    --dur-entrance: 200ms;

    position: relative; overflow-x: clip;
    background: var(--canvas);
    color: var(--ink);
    font-family: var(--font-sans);
    font-size: 17px;
    line-height: 1.6;
    font-variant-numeric: normal;
  }
  .lp-wrap { max-width: 1200px; margin: 0 auto; padding: 0 32px; }
  @media (max-width: 640px) { .lp-wrap { padding: 0 20px; } }

  .lp a { color: var(--iris); }
  .lp a:hover { color: var(--iris-hover); }

  /* ── buttons: primary, secondary, text link. 6px radius, no shadow ── */
  .lp .btn { font-family: var(--font-sans); font-weight: 600; border-radius: 6px; box-shadow: none; }
  .lp .btn:focus-visible { box-shadow: 0 0 0 3px var(--iris-ring); }
  .lp .btn-primary, .lp .btn-primary:hover { color: #fff; }
  .lp .btn-secondary { background: var(--canvas); border-color: var(--line-strong); color: var(--ink); }
  .lp .btn-secondary:hover:not(:disabled) { background: var(--canvas); border-color: var(--ink-subtle); color: var(--ink); }
  .lp .btn-ghost { color: var(--ink-muted); font-weight: 500; }
  .lp .btn-ghost:hover { color: var(--ink); background: transparent; }

  /* ── type scale: Fraunces for H1 and H2, IBM Plex Sans for the rest ── */
  .lp-h1-page, .lp-h2 {
    font-family: var(--font-display);
    font-optical-sizing: auto;
    font-weight: 560;
    color: var(--ink);
    text-wrap: balance;
  }
  .lp-h1-page {
    font-size: clamp(40px, 5.6vw, 64px);
    line-height: 1.04;
    letter-spacing: -0.02em;
    max-width: 16ch;
  }
  .lp-h2 {
    font-size: clamp(30px, 3.6vw, 44px);
    line-height: 1.1;
    letter-spacing: -0.015em;
    max-width: 22ch;
  }

  .lp-lede {
    font-size: 19px;
    line-height: 1.55;
    color: var(--ink-muted);
    max-width: 58ch;
  }

  .lp-body { font-size: 17px; line-height: 1.6; color: var(--ink-muted); max-width: 62ch; }

  .lp-sr {
    position: absolute;
    width: 1px; height: 1px;
    padding: 0; margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  /* ── header: solid white, one hairline, fixed height ────────────────
     It used to be a translucent blue tint with a backdrop blur, and the
     copy scrolling under it showed through. */
  .lp-nav {
    position: sticky; top: 0; z-index: 20;
    height: 64px;
    display: flex; align-items: center;
    background: var(--canvas);
    border-bottom: 1px solid var(--line);
  }
  .lp-nav-inner {
    max-width: 1200px; margin: 0 auto; padding: 0 32px; width: 100%;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .lp .lp-wordmark {
    font-family: var(--font-display);
    font-optical-sizing: auto;
    font-size: 25px; font-weight: 600; letter-spacing: -0.015em; line-height: 1;
    color: var(--ink); text-decoration: none;
  }
  .lp .lp-wordmark:hover { color: var(--ink); }
  .lp-nav-right { display: flex; align-items: center; gap: 4px; }
  .lp-nav-right .btn-ghost { font-size: 15px; padding: 8px 12px; }
  .lp-nav-right .btn-primary,
  .lp-nav-right .btn-secondary { height: 36px; padding: 0 16px; font-size: 14px; margin-left: 8px; }

  /* ── the menu: dropdowns at desktop ── */
  .lp-menu { display: flex; align-items: center; gap: 2px; list-style: none; margin: 0 auto 0 32px; padding: 0; }
  .lp-menu-item { position: relative; }
  .lp .lp-menu-btn {
    display: inline-flex; align-items: center; gap: 5px;
    height: 40px; padding: 0 12px; border: 0; background: none; cursor: pointer;
    font: inherit; font-size: 15px; font-weight: 500; color: var(--ink-muted); text-decoration: none;
    border-radius: 6px;
  }
  .lp .lp-menu-btn:hover, .lp-menu-item[data-open="true"] > .lp-menu-btn { color: var(--ink); }
  .lp .lp-menu-btn[aria-current="page"] { color: var(--ink); font-weight: 600; }
  .lp .lp-menu-btn:focus-visible { outline: 2px solid var(--iris); outline-offset: 2px; }
  .lp-menu-btn svg { transition: transform var(--dur-state) var(--ease-std); }
  .lp-menu-item[data-open="true"] .lp-menu-btn svg { transform: rotate(180deg); }
  .lp-menu-panel {
    position: absolute; top: 100%; left: -8px; padding-top: 8px; z-index: 30;
    visibility: hidden; opacity: 0; transform: translateY(-4px);
    transition: opacity 120ms var(--ease-std), transform 120ms var(--ease-std), visibility 0s linear 120ms;
  }
  .lp-menu-item[data-open="true"] > .lp-menu-panel {
    visibility: visible; opacity: 1; transform: none;
    transition: opacity 120ms var(--ease-std), transform 120ms var(--ease-std);
  }
  .lp-menu-panel ul {
    list-style: none; margin: 0; padding: 8px; min-width: 300px;
    background: var(--canvas); border: 1px solid var(--line); border-radius: 8px;
    box-shadow: 0 18px 40px -18px rgba(14, 22, 32, 0.28);
  }
  .lp .lp-menu-panel a { display: block; padding: 10px 12px; border-radius: 6px; text-decoration: none; }
  .lp .lp-menu-panel a:hover, .lp .lp-menu-panel a:focus-visible { background: var(--band); outline: none; }
  .lp-menu-l { display: block; font-size: 15px; font-weight: 600; color: var(--ink); }
  .lp-menu-n { display: block; margin-top: 2px; font-size: 14px; color: var(--ink-muted); }

  /* ── the drawer: every link, full screen, below 960px ── */
  .lp .lp-menu-toggle {
    display: none; height: 36px; padding: 0 12px; margin-left: 8px;
    border: 1px solid var(--line-strong); border-radius: 6px; background: var(--canvas);
    font: inherit; font-size: 14px; font-weight: 600; color: var(--ink); cursor: pointer;
  }
  .lp-drawer {
    position: fixed; inset: 0; z-index: 50; background: var(--canvas);
    display: none; flex-direction: column; overflow-y: auto;
  }
  .lp-drawer[data-open="true"] { display: flex; }
  .lp-drawer-top { height: 64px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; border-bottom: 1px solid var(--line); }
  .lp-drawer .lp-menu-toggle { display: inline-flex; align-items: center; }
  .lp-drawer-body { padding: 8px 20px 32px; display: flex; flex-direction: column; }
  .lp-drawer-group { display: flex; flex-direction: column; padding: 16px 0; border-bottom: 1px solid var(--line); }
  .lp-drawer-h { font-size: 14px; font-weight: 600; color: var(--ink-muted); margin-bottom: 4px; }
  .lp .lp-drawer-group a { padding: 10px 0; font-size: 18px; font-weight: 500; color: var(--ink); text-decoration: none; }
  .lp .lp-drawer-cta { margin-top: 24px; height: 48px; font-size: 16px; }
  .lp .lp-drawer-demo { margin-top: 12px; height: 48px; font-size: 16px; }

  @media (max-width: 959px) {
    .lp-menu { display: none; }
    .lp .lp-menu-toggle { display: inline-flex; align-items: center; }
  }
  @media (max-width: 640px) {
    .lp-nav-inner { padding: 0 20px; }
    .lp-nav-signin, .lp-nav-demo { display: none; }
    .lp-nav-right .btn-primary { margin-left: 0; }
    .lp-nav-right .lp-nav-cta { padding: 0 12px; }
  }
  /* The call to action, the wordmark and Menu share one line on a phone,
     a little smaller below 420px. Below 360px the drawer and the page carry
     the call to action. (Set when it read "Join the waitlist"; not
     re-measured for the shorter "Sign up".) */
  @media (max-width: 419px) {
    .lp-nav-right .lp-nav-cta { padding: 0 10px; font-size: 13px; }
    .lp .lp-nav-right .lp-menu-toggle { padding: 0 10px; margin-left: 6px; }
  }
  @media (max-width: 359px) {
    .lp-nav-right .lp-nav-cta { display: none; }
  }

  /* ── sections: more space between them than inside them ── */
  .lp-section { padding: clamp(80px, 10vw, 128px) 0 0; }
  .lp-section-head { display: flex; flex-direction: column; gap: 16px; }

  /* A secondary page's opening. Shorter than the landing hero on purpose:
     somebody who clicked "Pricing" has already been sold the idea and wants
     the number, not another pitch. */
  .lp-pagehead { padding: clamp(56px, 7vw, 96px) 0 0; }
  .lp-pagehead .lp-lede { margin-top: 22px; }

  .lp .lp-textlink {
    font-size: 16px; font-weight: 600; color: var(--iris);
    text-decoration: none; transition: color var(--dur-state) var(--ease-std);
  }
  .lp .lp-textlink:hover { color: var(--iris-hover); }
  .lp-note { font-size: 15px; color: var(--ink-muted); }

  /* ── text blocks: a heading and a paragraph under a thin rule, no box.
     Most pages describe the books in words rather than pictures, so these
     are shared (Blocks, Checks, Coming below). Moved here from /features. */
  .lp-anchor { scroll-margin-top: 88px; }
  .lp-blocks { display: grid; gap: 36px 56px; margin-top: 48px; }
  @media (min-width: 760px) { .lp-blocks { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 1024px) { .lp-blocks[data-cols="3"] { grid-template-columns: repeat(3, 1fr); } }
  .lp-block { border-top: 1px solid var(--line); padding-top: 20px; }
  .lp-block-t { font-size: 18px; font-weight: 600; line-height: 1.4; color: var(--ink); }
  .lp-block-b { margin-top: 8px; font-size: 16px; line-height: 1.6; color: var(--ink-muted); }

  /* A plain list a manager scans for the one line they care about. */
  .lp-list { display: flex; flex-direction: column; margin-top: 28px; max-width: 820px; }
  .lp-list-item {
    display: flex; gap: 12px; align-items: flex-start;
    padding: 12px 0; border-top: 1px solid var(--line);
    font-size: 17px; line-height: 1.5; color: var(--ink);
  }
  .lp-list-item svg { flex: none; margin-top: 4px; color: var(--ink-muted); }

  /* "Coming": something not built yet, or not on app.occupella.com yet.
     ⚠ Monochrome on purpose. Spending the one colour on "not ready yet"
     would make the unfinished thing the loudest element on the page. */
  .lp-coming {
    display: inline-flex; align-items: center; align-self: flex-start; vertical-align: 2px;
    margin-left: 8px; padding: 1px 9px;
    border: 1px solid var(--line-strong); border-radius: 999px; background: var(--canvas);
    font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--ink-muted); white-space: nowrap;
  }
  /* Above a section's heading it stands alone, not after a word. */
  .lp-section-head > .lp-coming { margin-left: 0; }

  /* ── a New York photograph under a page's opening (src/photos.ts): cropped
     to a wide band, its place and credit under it ── */
  .lp-photo { margin: 48px 0 0; }
  .lp-photo img {
    display: block; width: 100%; height: auto; aspect-ratio: 5 / 2; max-height: 440px;
    object-fit: cover; border-radius: 14px; filter: saturate(0.85);
  }
  @media (max-width: 759px) { .lp-photo img { aspect-ratio: 3 / 2; } }
  .lp-photo-credit { margin-top: 10px; font-size: 12px; line-height: 1.4; color: var(--ink-muted); }

  /* ── video: a plain container. The recordings carry their own window
     chrome, so the page adds none: no fake browser bar, no tilt, no glow.
     width/height on the <video> plus aspect-ratio reserve the box before a
     byte arrives, so nothing jumps when the poster lands. */
  .lp-video { margin: 0; }
  .lp-video-box {
    border: 1px solid var(--line); border-radius: 8px; overflow: hidden;
    background: var(--canvas-1);
    box-shadow: 0 18px 44px -24px rgba(14, 22, 32, 0.30);
  }
  .lp-video video { display: block; width: 100%; height: auto; }
  .lp-caption { margin-top: 14px; font-size: 15px; color: var(--ink-muted); }

  .rise { opacity: 0; transform: translateY(-10px); animation: rise var(--dur-entrance) var(--ease-out) var(--d, 0ms) forwards; }
  @keyframes rise { to { opacity: 1; transform: none; } }

  /* ── scroll reveals: headers + cards only, 12px, once ── */
  .reveal { opacity: 0; transform: translateY(12px); transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out); }
  .reveal[data-in="true"] { opacity: 1; transform: none; }

  /* ── closing band: the page's one full-width brand colour ── */
  .lp-close { margin-top: clamp(96px, 12vw, 144px); background: var(--iris); }
  .lp-close-inner {
    max-width: 1200px; margin: 0 auto; padding: clamp(64px, 8vw, 96px) 32px;
    display: flex; flex-direction: column; align-items: flex-start; gap: 20px;
  }
  .lp-close h2 {
    font-family: var(--font-display); font-optical-sizing: auto;
    font-size: clamp(30px, 3.6vw, 44px); font-weight: 560; line-height: 1.1;
    letter-spacing: -0.015em; color: #fff; max-width: 20ch; text-wrap: balance;
  }
  .lp-close p { font-size: 18px; line-height: 1.55; color: #DCE7F4; max-width: 52ch; }
  .lp .lp-close .btn-primary { background: #fff; color: var(--iris); height: 48px; padding: 0 24px; font-size: 16px; }
  .lp .lp-close .btn-primary:hover { background: var(--band); color: var(--iris-press); }
  .lp .lp-close .btn:focus-visible { box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.6); }

  /* ── footer: light, a top border, headings in normal case ───────────
     It is also the mobile navigation: the nav drops its section links
     under 640px, so these columns are how somebody on a phone reaches
     /features and /pricing. */
  .lp-footer { background: var(--foot); border-top: 1px solid var(--line); }
  .lp-footer-inner {
    max-width: 1200px; margin: 0 auto; padding: clamp(48px, 6vw, 72px) 32px 40px;
  }
  .lp-footer-cols {
    display: grid; gap: 32px 24px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (min-width: 760px) { .lp-footer-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (min-width: 1100px) { .lp-footer-cols { grid-template-columns: 1.4fr repeat(5, minmax(0, 1fr)); } }
  .lp-footer-brand { display: flex; flex-direction: column; gap: 12px; }
  .lp-footer-blurb { font-size: 15px; line-height: 1.55; color: var(--ink-muted); max-width: 30ch; }
  .lp-footer-h { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 12px; }
  .lp-footer-col { display: flex; flex-direction: column; gap: 10px; }
  .lp .lp-footer-col a { font-size: 15px; color: var(--ink-muted); text-decoration: none; }
  .lp .lp-footer-col a:hover { color: var(--ink); }
  /* The tracking opt-out sits in the Legal column and has to read as one of
     its links, but it is a button: it changes a stored preference rather
     than navigating, and an <a> with no href is not reachable by keyboard. */
  .lp-optout {
    font: inherit; font-size: 15px; text-align: left;
    background: none; border: 0; padding: 0; cursor: pointer;
    color: var(--ink-muted);
  }
  .lp-optout:hover { color: var(--ink); }
  .lp-optout:focus-visible { outline: 2px solid var(--iris); outline-offset: 2px; border-radius: 2px; }
  .lp-optout-done { font-size: 15px; color: var(--ink-muted); }
  .lp-footer-legal {
    margin-top: clamp(36px, 5vw, 52px); padding-top: 20px;
    border-top: 1px solid var(--line);
    display: flex; flex-wrap: wrap; gap: 8px 24px; align-items: center;
    font-size: 14px; color: var(--ink-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .reveal { transition: none; }
  }
`;

// ── primitives ───────────────────────────────────────────────────────

/**
 * Scroll reveal — threshold 0.25 + once: it fires when you have committed to
 * looking at the element and never re-fires. Applied to section heads and
 * cards, never to body copy.
 */
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return (
    <div ref={ref} className="reveal" data-in={seen} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/**
 * A product video: muted, looping, with a poster and a caption.
 *
 * ⚠ ONE definition, used by the landing hero and by /features. Two copies of
 * an autoplay path drift, and the ways this one fails are all silent:
 *
 * 1. React does NOT render a `muted` ATTRIBUTE. It assigns `muted` as a DOM
 *    property, in prop order, so the browser can evaluate `autoplay` against
 *    an element that is not yet muted, apply its block-audible-autoplay rule,
 *    and refuse, with no error, no log, just a still frame. `start()` sets
 *    both the property and the attribute from a ref.
 * 2. `play()` returns a promise that REJECTS when the browser declines.
 *    Unhandled, that is a console error on a marketing page.
 * 3. Safari will not autoplay an element that is off screen, and on /features
 *    this one is below the fold. So it is started again the moment it
 *    intersects; play() on something already playing is a no-op.
 *
 * `preload="metadata"` with a poster: the first thing a visitor sees is the
 * poster, and the bytes of a video below the fold are not spent until it is
 * near. `width`/`height` are the video's INTRINSIC size.
 */
export function DemoPanel({
  src,
  poster,
  caption,
  width,
  height,
  controls = false,
}: {
  src: string;
  poster: string;
  caption: string;
  width: number;
  height: number;
  /**
   * ⚠ Per video, and it turns on AUDIO REACH, not playback control. Default
   * OFF: a silent screen capture on a marketing page is a moving picture.
   * A video with a NARRATION TRACK has to set it true. Without controls there
   * is no unmute button, and muted autoplay is the only kind a browser allows,
   * so a narrated video with controls off is one nobody can ever hear.
   */
  controls?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const start = () => {
      const v = video.current;
      if (!v) return;
      v.muted = true;
      v.setAttribute("muted", "");
      void v.play().catch(() => {
        /* Declined by policy. The poster stays up, which is the point of
           having one. */
      });
    };
    start();

    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure className="lp-video">
      <div className="lp-video-box" ref={box} style={{ aspectRatio: `${width} / ${height}` }}>
        <video
          ref={video}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          controls={controls}
          preload="metadata"
          width={width}
          height={height}
        />
      </div>
      <figcaption className="lp-caption">{caption}</figcaption>
    </figure>
  );
}

export function Icon({ d, size = 15 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export const CHECK = "M20 6L9 17l-5-5";
export const LOCK =
  "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4";
export const SHIELD = "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z";
export const BELL = "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 0 1-3.4 0";
export const MINUS = "M5 12h14";

/**
 * Every call to action on the marketing pages: "Sign up", a plain link to the
 * sign-up page, /signup (founder, 2026-12-02: "you should click sign up and it
 * take you to a new page"). app.occupella.com is not open to new companies, so
 * that page says so first and takes an email for when it opens; nothing here
 * links to the wizard at /start, whose own buttons keep their labels.
 *
 * ⚠ It replaced "Join the waitlist" to a form on the home page (the same day),
 * which replaced "Start free" (founder, 2026-11-13), which replaced "Start
 * free trial". One source, so the header, the closing band, the footer and
 * every page say the same thing; claims.test.ts reads every page for it.
 */
export const CTA = { href: SIGNUP_PATH, label: SIGNUP_LABEL } as const;

/**
 * "Book a demo", a secondary button, only once `DEMO_URL` (lib/urls.ts) names
 * a calendar. With it empty this renders nothing, so no page ships a button
 * that goes nowhere. `url` is a parameter for the test (demoLink.test.tsx).
 */
export function DemoLink({
  className,
  url = DEMO_URL,
  onClick,
}: {
  className: string;
  url?: string;
  onClick?: () => void;
}) {
  if (!url) return null;
  return (
    <a className={className} href={url} onClick={onClick}>
      Book a demo
    </a>
  );
}

/**
 * A New York photograph with its place and credit under it (src/photos.ts).
 * Lazy, since it sits below a page's opening words.
 */
export function PhotoFigure({ photo, className = "lp-photo" }: { photo: PagePhoto; className?: string }) {
  return (
    <figure className={className}>
      <img
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
      />
      <figcaption className="lp-photo-credit">{creditFor(photo)}</figcaption>
    </figure>
  );
}

/** Something built and not yet reachable, said in one word. See .lp-coming. */
export function Coming() {
  return <span className="lp-coming">Coming</span>;
}

export type Block = { t: string; b: React.ReactNode; coming?: boolean };

/** Headings and paragraphs under thin rules, two or three across. */
export function Blocks({ items, cols }: { items: Block[]; cols?: 3 }) {
  return (
    <div className="lp-blocks" data-cols={cols}>
      {items.map((c) => (
        <div className="lp-block" key={c.t}>
          <h3 className="lp-block-t">
            {c.t}
            {c.coming ? <Coming /> : null}
          </h3>
          <p className="lp-block-b">{c.b}</p>
        </div>
      ))}
    </div>
  );
}

/** A list of short lines, each with a check. */
export function Checks({ items }: { items: string[] }) {
  return (
    <div className="lp-list">
      {items.map((w) => (
        <div className="lp-list-item" key={w}>
          <Icon d={CHECK} size={15} />
          <span>{w}</span>
        </div>
      ))}
    </div>
  );
}

/** A section's heading and its one paragraph. */
export function SectionHead({
  title,
  coming,
  children,
}: {
  title: string;
  coming?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="lp-section-head">
        {coming ? <Coming /> : null}
        <h2 className="lp-h2">{title}</h2>
        {children ? <p className="lp-body">{children}</p> : null}
      </div>
    </Reveal>
  );
}

/**
 * The name, in one place: the header and the footer both render this.
 *
 * TODO(brandon): provide the lowercase Fraunces "occupella" SVG. Until then
 * this is live text set in Fraunces; swapping the SVG in is this one element.
 */
export function Wordmark({ className = "lp-wordmark" }: { className?: string }) {
  // The wizard passes its own class (`.ob-word`), because its styles are
  // scoped under `.ob` the way the marketing pages' are under `.lp`.
  return (
    <a className={className} href="/" aria-label="Occupella home">
      occupella
    </a>
  );
}

export type SitePage = "home" | "features" | "pricing" | "solutions" | "resources";

type MenuItem = { href: string; label: string; note?: string };
type MenuGroup = { key: string; label: string; page: SitePage; items: MenuItem[] };

/**
 * The site menu, and (with FOOTER_EXTRA) everything the footer links to.
 *
 * ⚠ EVERY HREF HERE MUST RESOLVE. nav.test.tsx checks each one against
 * MARKETING_ROUTES, and each #anchor against an id the page renders, so a
 * renamed section or a page that is not built yet fails the build instead
 * of sending a visitor to the 404 page. A page that is planned and not built
 * is left out until it exists.
 *
 * ⚠ The Product anchors are the /features section ids. The labels are those
 * sections' headings, so a click lands where the menu said it would.
 */
export const MENU: MenuGroup[] = [
  {
    key: "product",
    label: "Product",
    page: "features",
    items: [
      { href: "/features#trust-accounting", label: "Trust accounting" },
      { href: "/features#rent", label: "Rent, leases and the rent roll" },
      { href: "/features#bills-and-owners", label: "Bills, owners and draws" },
      { href: "/features#month-end", label: "Month-end and reports" },
      { href: "/features#ai-assistant", label: "The AI assistant" },
      { href: "/features", label: "All features" },
    ],
  },
  {
    key: "solutions",
    label: "Solutions",
    page: "solutions",
    items: [
      { href: "/solutions/delinquency", label: "Late rent", note: "Late fees, balances and payments" },
      { href: "/solutions/owner-reporting", label: "Owner reporting", note: "Statements, draws and the year-end" },
      { href: "/solutions/maintenance", label: "Maintenance", note: "Work orders and vendors" },
      { href: "/solutions/leasing", label: "Leasing", note: "Listings, applications and signed leases" },
    ],
  },
  {
    key: "resources",
    label: "Resources",
    page: "resources",
    items: [
      { href: "/integrations", label: "Switching to Occupella", note: "From Buildium and other systems" },
      { href: "/state-laws", label: "Landlord rules by state", note: "Deposits, late fees and notices" },
      { href: "/blog", label: "Blog", note: "Notes from Occupella Engineering" },
      { href: "/tools/deposit-deadline", label: "Deposit deadline calculator", note: "The day a deposit is due back" },
      { href: "/tools/notice-period", label: "Notice period calculator", note: "Pay-or-quit and month-to-month" },
      { href: "/changelog", label: "Changelog", note: "What changed, newest first" },
    ],
  },
];

export const TOP_LINKS: { href: string; label: string; page: SitePage }[] = [
  { href: "/pricing", label: "Pricing", page: "pricing" },
];

/**
 * Desktop: dropdowns that open on hover and on click, close on Escape, on a
 * click outside and when focus leaves. Below 960px: one Menu button that
 * opens a full-screen drawer with every link.
 *
 * ⚠ The panels are ALWAYS in the HTML and only hidden by CSS. The prerendered
 * page is what a crawler reads, and a menu that only exists after a click is
 * a menu of links no search engine follows.
 */
export function SiteNav({ active }: { active?: SitePage }) {
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drawer) {
        setDrawer(false);
        menuBtnRef.current?.focus();
      } else if (open) {
        const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${open}"]`);
        setOpen(null);
        btn?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, drawer]);

  // The drawer is modal: the page behind it does not scroll, focus starts on
  // its first link and Tab stays inside it until it closes.
  useEffect(() => {
    if (!drawer) return;
    const el = drawerRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(el?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    focusables()[0]?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onTab);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onTab);
    };
  }, [drawer]);

  return (
    <nav className="lp-nav" ref={navRef} aria-label="Main" data-cta="header">
      <div className="lp-nav-inner">
        <Wordmark />
        <ul className="lp-menu">
          {MENU.map((g) => (
            <li
              key={g.key}
              className="lp-menu-item"
              data-open={open === g.key}
              onMouseEnter={() => setOpen(g.key)}
              onMouseLeave={() => setOpen((o) => (o === g.key ? null : o))}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === g.key ? null : o));
              }}
            >
              <button
                type="button"
                className="lp-menu-btn"
                data-menu={g.key}
                aria-expanded={open === g.key}
                aria-controls={`menu-${g.key}`}
                aria-current={active === g.page ? "page" : undefined}
                // A mouse click always opens: the pointer got here by hovering,
                // which already opened the panel, and toggling would shut it
                // under the click. Enter and Space (detail 0) toggle.
                onClick={(e) => setOpen((o) => (e.detail === 0 && o === g.key ? null : g.key))}
              >
                {g.label}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className="lp-menu-panel" id={`menu-${g.key}`}>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <a href={it.href} onClick={() => setOpen(null)}>
                        <span className="lp-menu-l">{it.label}</span>
                        {it.note ? <span className="lp-menu-n">{it.note}</span> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          {TOP_LINKS.map((l) => (
            <li key={l.href} className="lp-menu-item">
              <a className="lp-menu-btn" href={l.href} aria-current={active === l.page ? "page" : undefined}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="lp-nav-right">
          <a className="btn btn-ghost lp-nav-signin" href={GITHUB_URL}>
            GitHub
          </a>
          {/* No "Sign in" here while app.occupella.com is closed to new companies (founder, 2026-12-02):
              the footer keeps one for people who already have an account. */}
          {/* "Book a demo" shows once DEMO_URL in lib/urls.ts is set. */}
          <DemoLink className="btn btn-secondary lp-nav-demo" />
          <a className="btn btn-primary lp-nav-cta" href={CTA.href}>
            {CTA.label}
          </a>
          <button
            type="button"
            className="lp-menu-toggle"
            ref={menuBtnRef}
            aria-expanded={drawer}
            aria-controls="site-drawer"
            onClick={() => setDrawer(true)}
          >
            Menu
          </button>
        </div>
      </div>

      <div
        className="lp-drawer"
        id="site-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        data-open={drawer}
        data-cta="drawer"
      >
        <div className="lp-drawer-top">
          <Wordmark />
          <button
            type="button"
            className="lp-menu-toggle"
            onClick={() => {
              setDrawer(false);
              menuBtnRef.current?.focus();
            }}
          >
            Close
          </button>
        </div>
        <div className="lp-drawer-body">
          {MENU.map((g) => (
            <div className="lp-drawer-group" key={g.key}>
              <div className="lp-drawer-h">{g.label}</div>
              {g.items.map((it) => (
                <a key={it.href} href={it.href} onClick={() => setDrawer(false)}>
                  {it.label}
                </a>
              ))}
            </div>
          ))}
          <div className="lp-drawer-group">
            {TOP_LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setDrawer(false)}>
                {l.label}
              </a>
            ))}
            <a href={GITHUB_URL}>GitHub</a>
          </div>
          <a className="btn btn-primary lp-drawer-cta" href={CTA.href} onClick={() => setDrawer(false)}>
            {CTA.label}
          </a>
          <DemoLink className="btn btn-secondary lp-drawer-demo" onClick={() => setDrawer(false)} />
        </div>
      </div>
    </nav>
  );
}

/** The closing band's words unless a page gives its own. */
export const SIGNUP_BODY =
  "Occupella's hosted version isn't open to new companies yet. Sign up and we'll email you when it opens, or run the code from GitHub today and bring your records in from CSV files with the switching tool.";

/**
 * The closing call to action. Every page ends on one, and they end on the
 * SAME one — a visitor who reads the pricing table to the bottom and a
 * visitor who reads the features page to the bottom both arrive at the same
 * door, which is the only thing either page is for.
 */
export function CloseBand({
  title = "Bring your company over.",
  body = SIGNUP_BODY,
  github = false,
}: {
  title?: string;
  body?: string;
  /** A second button to the open-source repository (the home page's). */
  github?: boolean;
}) {
  return (
    <section className="lp-close" data-cta="band">
      <div className="lp-close-inner">
        <Reveal>
          <h2>{title}</h2>
        </Reveal>
        <Reveal delay={60}>
          <p>{body}</p>
        </Reveal>
        <Reveal delay={120}>
          <a className="btn btn-primary" href={CTA.href}>
            {CTA.label}
          </a>
          {github ? (
            <a className="btn btn-secondary" href={GITHUB_URL} style={{ marginLeft: 12 }}>
              Read the code on GitHub
            </a>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}

function FooterCol({ title, links }: { title: string; links: MenuItem[] }) {
  return (
    <div>
      <div className="lp-footer-h">{title}</div>
      <div className="lp-footer-col">
        {links.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}

/** Every link the footer carries, for nav.test.tsx. */
export const FOOTER_EXTRA: string[] = [
  "/",
  "/features",
  "/pricing",
  "/terms",
  "/privacy",
  "/sms",
  "/contact",
  "/security",
  "/security#subprocessors",
  "/integrations/buildium",
  SIGNUP_PATH,
];

export function SiteFooter() {
  return (
    <footer className="lp-footer" data-cta="footer">
      <div className="lp-footer-inner">
        <div className="lp-footer-cols">
          <div className="lp-footer-brand">
            <Wordmark />
            <p className="lp-footer-blurb">
              Free property management software, with trust accounting built in.
            </p>
          </div>

          {/* ⚠ Home is here because the menu has no Home item: on a phone
              this column and the wordmark are the way back. */}
          <FooterCol
            title="Product"
            links={[
              { href: "/", label: "Home" },
              { href: "/features", label: "Features" },
              { href: "/pricing", label: "Pricing" },
              { href: "/integrations/buildium", label: "Switching from Buildium" },
              { href: CTA.href, label: CTA.label },
              { href: GITHUB_URL, label: "Source code on GitHub" },
            ]}
          />
          <FooterCol title="Solutions" links={MENU.find((g) => g.key === "solutions")!.items} />
          <FooterCol title="Resources" links={MENU.find((g) => g.key === "resources")!.items} />
          <FooterCol
            title="Company"
            links={[
              { href: "/contact", label: "Contact" },
              { href: "/security", label: "Security" },
              { href: "mailto:team@occupella.com", label: "team@occupella.com" },
            ]}
          />

          <div>
            <div className="lp-footer-h">Legal</div>
            <div className="lp-footer-col">
              <a href="/terms">Terms</a>
              <a href="/privacy">Privacy</a>
              <a href="/sms">SMS program</a>
              <a href="/security#subprocessors">Subprocessors</a>
              <TrackingOptOut />
              <AnalyticsOptOut />
            </div>
          </div>
        </div>

        <div className="lp-footer-legal">
          <span>© 2026 Oscar Ventures LLC</span>
          <span>
            Occupella is not affiliated with Buildium. Switching from it works from CSV files you
            export.
          </span>
          {/* The one way in for people who already have an account (founder,
              2026-12-02): the header's "Sign in" went while sign-up is closed. */}
          <span>
            Have an account? <a href={APP_URL}>Sign in</a>
          </span>
        </div>
      </div>
    </footer>
  );
}

/**
 * A secondary page: nav, an opening, the page, the closing band, the footer.
 *
 * ⚠ The landing page does NOT use this — it composes `SiteNav` and
 * `SiteFooter` itself, because its hero is a different shape (rotating word,
 * tilting panel, proof strip) and forcing it through a shared shell would
 * mean parameterising the shell until it fits one caller.
 */
export function SitePageShell({
  active,
  title,
  lede,
  css,
  children,
  close,
  photo,
}: {
  active?: SitePage;
  title: string;
  lede: React.ReactNode;
  css?: string;
  children: React.ReactNode;
  /** A New York photograph under the opening (src/photos.ts). */
  photo?: PagePhoto;
  /** The closing band's words; null for none (the sign-up page, whose
   *  band would be a "Sign up" button to itself). */
  close?: { title?: string; body?: string } | null;
}) {
  return (
    <div className="lp">
      <style>{siteCss}</style>
      {css ? <style>{css}</style> : null}
      <SiteNav active={active} />
      <header className="lp-pagehead">
        <div className="lp-wrap">
          <h1 className="lp-h1-page rise" style={{ "--d": "0ms" } as React.CSSProperties}>
            {title}
          </h1>
          <p className="lp-lede rise" style={{ "--d": "80ms" } as React.CSSProperties}>
            {lede}
          </p>
          {photo ? <PhotoFigure photo={photo} /> : null}
        </div>
      </header>
      {children}
      {close === null ? null : <CloseBand title={close?.title} body={close?.body} />}
      <SiteFooter />
    </div>
  );
}
