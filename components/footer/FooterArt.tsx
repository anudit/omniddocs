"use client";

import { useEffect, useRef } from "react";
import { OMNID_PATHS } from "./OmnidIcon";
import s from "./footer.module.css";

// Rings: lines from the essays. Many voices around one still point.
const RINGS = [
  "DHYĀNA · STILLNESS · ",
  "A PLAIN OLD HUMAN ON THE ROCKS · ",
  "PERSPECTIVE > IDENTITY · ",
  "DARE TO BE LESS FOR A WHILE · ",
  "MANY VOICES, ONE ROOT · ",
  "HONESTY IN MOTION · ",
  "FREEING ATTENTION · ",
  "PROVE WITHOUT REVEALING · ",
  "CONTRIBUTION OVER CERTIFICATION · ",
  "IDENTITY SHOULD SET US FREE · ",
  "WIND TOWARD PORT · ",
  "PEOPLE BUILD FOR PEOPLE · ",
];
const RING_SIZES = [13, 17, 26, 15, 36, 19, 46, 21, 34, 56, 24, 44];

// Field: the plaintext hidden under the noise. Terms from the protocol docs.
const TERMS = [
  "WALLFACER", "CHORUS", "SOPHON", "NULLIFIER", "COMMITMENT", "ONE ROOT", "ATTESTATION", "WITNESS",
  "PLAINTEXT", "NONCE", "SCOPE", "POSEIDON2", "SUM-CHECK", "ML-DSA-44", "X-WING", "MERKLE PATH",
  "PRESENTATION", "ZKFETCH", "VAULT", "STREAK >= 365", "N = P2(S, SCOPE)", "128 BITS", "HUMAN",
  "NO TRUSTED SETUP", "FROZEN CAPTURE",
];
const NOISE = "0123456789ABCDEF:/-+.";

const CELL_W = 9;
const CELL_H = 14; // Nominal: rows stretch slightly so the last one is never cut.
const TAU = Math.PI * 2;
const FRAME_MS = 1000 / 30;

const hash = (a: number, b: number, c = 0) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
  const bottom = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
  return top * (1 - v) + bottom * v;
};

type Glyph = { char: string; word: number; mid: number };

/** One row of plaintext, tagged by word so whole words can surface together. */
function plaintextRow(row: number, cols: number) {
  const out: Glyph[] = [];
  const pad = (count: number) => {
    for (let g = 0; g < count; g++) out.push({ char: "", word: -1, mid: 0 });
  };
  pad(Math.floor(hash(row, 1, 8) * 8));
  for (let n = 0; out.length < cols; n++) {
    const term = TERMS[Math.floor(hash(row, n, 7) * TERMS.length)];
    if (out.length + term.length > cols) break;
    const mid = out.length + term.length / 2;
    for (const char of term) out.push({ char, word: n, mid });
    pad(2 + Math.floor(hash(row, n, 9) * 6));
  }
  pad(cols - out.length);
  return out;
}

/**
 * Letters rasterised once and then stamped. Browsers cache text per angle, so
 * calling fillText on hundreds of turning letters redraws every one of them.
 * One sheet lives as long as the footer: each is 16MB, and browsers are slow to
 * free discarded canvases.
 */
function createAtlas() {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 2048;
  const ctx = sheet.getContext("2d")!;
  const cells = new Map<string, { x: number; y: number; side: number }>();
  let x = 0, y = 0, shelf = 0, style = "", ratio = 1, color = "";

  const clear = () => {
    cells.clear();
    x = y = shelf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sheet.width, sheet.height);
  };

  return {
    /** Empties the sheet only when the letters on it would look different. */
    use(nextRatio: number, nextColor: string, scale: number) {
      const next = `${nextRatio} ${nextColor} ${scale}`;
      if (next === style) return;
      style = next;
      ratio = nextRatio;
      color = nextColor;
      clear();
    },
    stamp(target: CanvasRenderingContext2D, char: string, font: string, size: number) {
      const key = font + char;
      let cell = cells.get(key);
      if (!cell) {
        const side = Math.ceil(size * ratio * 1.3) + 2;
        if (x + side > sheet.width) {
          x = 0;
          y += shelf;
          shelf = 0;
        }
        if (y + side > sheet.height) clear();
        cell = { x, y, side };
        cells.set(key, cell);
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.setTransform(ratio, 0, 0, ratio, x + side / 2, y + side / 2);
        ctx.fillText(char, 0, 0);
        x += side;
        shelf = Math.max(shelf, side);
      }
      const out = cell.side / ratio;
      target.drawImage(sheet, cell.x, cell.y, cell.side, cell.side, -out / 2, -out / 2, out, out);
    },
    /** For when a web font arrives after letters were drawn without it. */
    clear,
  };
}

export function FooterArt() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mono = getComputedStyle(canvas).fontFamily;
    const logo = OMNID_PATHS.map((d) => new Path2D(d));
    const pointer = { x: -9999, y: -9999 };
    let w = 0, h = 0, cellH = CELL_H, page = "", ink = "", rows: Glyph[][] = [];
    const atlas = createAtlas();
    let raf = 0, last = 0, settle = 0, visible = false;

    const ringScale = () => Math.min(1.15, Math.max(0.62, w / 1300));

    const drawRings = (t: number) => {
      const unit = ringScale();
      const core = 62 * unit;
      const cx = w / 2, cy = core * 2;
      const reach = Math.hypot(w / 2, h - cy);
      let r = core;

      ctx.fillStyle = ctx.strokeStyle = ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; r < reach; i++) {
        const text = RINGS[i % RINGS.length];
        let size = RING_SIZES[i % RING_SIZES.length] * unit;
        const girth = TAU * (r + size * 0.95);
        const count = text.length * Math.max(1, Math.round(girth / (text.length * size * 0.74)));
        size = Math.min(size, girth / count / 0.68);
        r += size * 0.95;

        const step = TAU / count;
        const spin = (i % 2 ? -1 : 1) * t * (7 / (r + 160)) + i * 1.7;

        // Redactions: bars that slide over a ring and hide the letters beneath.
        const bars = i % 3 === 2
          ? [0, 1, 2].map((b) => ({ from: -spin * 1.6 + b * 2.2 + i, span: 0.07 + hash(i, b) * 0.16 }))
          : [];
        ctx.lineWidth = size * 0.82;
        for (const { from, span } of bars) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, from, from + span);
          ctx.stroke();
        }

        const font = `${size > 30 * unit ? 600 : 500} ${size}px ${mono}`;
        for (let n = 0; n < count; n++) {
          const a = spin - n * step;
          const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
          if (x < -size || x > w + size || y < -size || y > h + size) continue;
          if (bars.some(({ from, span }) => (((a - from + step * 0.6) % TAU) + TAU) % TAU < span + step * 1.2)) continue;
          if (text[n % text.length] === " ") continue;
          // Letters drop out and return, like a signal at the edge of range.
          if (i > 2 && hash(i, n, Math.floor(t / 2.5 + hash(n, i) * 9)) < 0.03) continue;
          const cos = Math.sin(a), sin = -Math.cos(a);
          ctx.save();
          ctx.transform(cos, sin, -sin, cos, x, y);
          atlas.stamp(ctx, text[n % text.length], font, size);
          ctx.restore();
        }

        r += size * 0.85;
        ctx.lineWidth = i % 3 === 1 ? 1.4 : 0.6;
        ctx.setLineDash(i % 2 ? [1, 7] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }


      // Let the rings emerge from the page above, clearing just under the disc.
      const fade = ctx.createLinearGradient(0, cy - core * 1.5, 0, cy + core * 1.5);
      fade.addColorStop(0, "#000");
      fade.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, cy + core * 1.5);
      ctx.globalCompositeOperation = "source-over";

      // The disc goes on last so the fade never dulls it.
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(cx, cy, core, 0, TAU);
      ctx.fill();

      // The mark at the centre: the only thing here that does not turn.
      const mark = (core * 1.36) / 512;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(mark, mark);
      ctx.translate(-256, -256);
      ctx.fillStyle = page;
      for (const path of logo) ctx.fill(path);
      ctx.restore();
    };

    // Signed distance from the ragged edge: below zero is page, above is footer.
    const edgeAt = (col: number, row: number, t: number) => {
      const n = noise(col * 0.045 + 40, row * 0.15 - t * 0.04) * 0.6
        + noise(col * 0.16 + 9, row * 0.38 + t * 0.06) * 0.28
        + noise(col * 0.6, row * 0.95) * 0.12;
      return (row * cellH - h * 0.76) / (h * 0.13) + (n - 0.5) * 2.9;
    };

    const drawField = (t: number) => {
      const cols = Math.ceil(w / CELL_W);
      ctx.font = `500 10px ${mono}`;

      for (let row = Math.floor(rows.length * 0.5); row < rows.length; row++) {
        // Whole pixels, so stacked rows leave no seams.
        const y = Math.round(row * cellH), rowH = Math.round((row + 1) * cellH) - y;
        const glyphs: { char: string; x: number; color: string; alpha: number }[] = [];
        let run = "", start = 0;
        const flush = (col: number, next: string) => {
          if (next === run) return;
          if (run) {
            ctx.fillStyle = run;
            ctx.fillRect(start * CELL_W, y, (col - start) * CELL_W, rowH);
          }
          run = next;
          start = col;
        };

        for (let col = 0; col < cols; col++) {
          const x = col * CELL_W;
          const edge = edgeAt(col, row, t);
          const { char, word, mid } = rows[row][col];

          const reach = Math.hypot(x - pointer.x, (y - pointer.y) * 1.25);
          const touched = reach < 95 + hash(col, row) * 55;
          const surfaced = word >= 0
            && hash(row, word, Math.floor(t / 5 + hash(row, word) * 5)) < 0.2
            && Math.abs(edgeAt(mid, row, t)) < 0.6;
          // A surfaced word takes one side of the edge, so it is never split.
          const inside = (surfaced ? edgeAt(mid, row, t) : edge) > 0 || row >= rows.length - 3;
          const clear = touched || surfaced;
          const chip = clear && word >= 0 && hash(row, word, 3) < 0.4;
          const filled = inside !== chip;

          flush(col, filled ? ink : clear ? page : "");
          const show = clear ? char : hash(col, row, 5) < Math.exp(-Math.abs(edge) * (inside ? 2 : 3.2)) * 0.55
            ? NOISE[Math.floor(hash(col, row, Math.floor(t * 0.7 + hash(row, col) * 40)) * NOISE.length)]
            : "";
          if (show && show !== " ") {
            glyphs.push({ char: show, x: x + CELL_W / 2, color: filled ? page : ink, alpha: clear ? 1 : 0.3 + hash(row, col, 2) * 0.5 });
          }
        }
        flush(cols, "");

        for (const { char, x, color, alpha } of glyphs) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.fillText(char, x, y + rowH / 2 + 0.5);
        }
        ctx.globalAlpha = 1;
      }
    };

    const density = () => Math.min(window.devicePixelRatio || 1, 2);

    const draw = (now: number) => {
      const t = still.matches ? 12 : now / 1000;
      ctx.clearRect(0, 0, w, h);
      drawRings(t);
      drawField(t);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      draw(now);
    };

    // Animate only while on screen, and hold a single frame for reduced motion.
    const sync = () => {
      cancelAnimationFrame(raf);
      if (!visible || !w) return;
      atlas.use(density(), ink, ringScale());
      if (still.matches) draw(0);
      else raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const ratio = density();
      if (w === canvas.clientWidth && h === canvas.clientHeight && canvas.width === Math.round(w * ratio)) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const cols = Math.ceil(w / CELL_W);
      const count = Math.max(1, Math.round(h / CELL_H));
      cellH = h / count;
      rows = Array.from({ length: count }, (_, row) => plaintextRow(row, cols));
      sync();
    };

    const readTheme = () => {
      const css = getComputedStyle(document.documentElement);
      page = css.getPropertyValue("--color-fd-background").trim();
      ink = css.getPropertyValue("--color-fd-foreground").trim();
      sync();
    };

    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      if (visible && still.matches) draw(0);
    };

    const theme = new MutationObserver(readTheme);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    // Size at once the first time, then only after a window drag settles.
    const size = new ResizeObserver(() => {
      window.clearTimeout(settle);
      if (w) settle = window.setTimeout(resize, 150);
      else resize();
    });
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    view.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    still.addEventListener("change", sync);
    Promise.all([500, 600].map((weight) => document.fonts.load(`${weight} 10px ${mono}`, "AĀ"))).then(() => {
      atlas.clear();
      sync();
    }, () => {});
    readTheme();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      theme.disconnect();
      size.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", onMove);
      still.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} className={s.art} aria-hidden />;
}
