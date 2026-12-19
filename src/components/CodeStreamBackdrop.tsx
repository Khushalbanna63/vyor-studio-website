import React, { useEffect, useRef } from "react";

/**
 * Decorative, never-ending "live code" backdrop drawn on a canvas.
 * Columns of generic, syntax-highlighted code scroll upward forever at
 * different speeds and depths, while a foreground pane types new lines
 * with a blinking cursor. The snippets are generic algorithms only and
 * reveal nothing about this site's real code, config or services.
 * Pauses automatically when off-screen or when the tab is hidden.
 */

const SNIPPETS: string[] = [
  "function fib(n) {",
  "  let a = 0, b = 1;",
  "  for (let i = 0; i < n; i++) [a, b] = [b, a + b];",
  "  return a;",
  "}",
  "const lerp = (a, b, t) => a + (b - a) * t;",
  "const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));",
  "// smooth noise field",
  "for (let y = 0; y < rows; y++) {",
  "  for (let x = 0; x < cols; x++) {",
  "    field[y][x] = noise(x * 0.08, y * 0.08, t);",
  "  }",
  "}",
  "async function stream(source) {",
  "  for await (const chunk of source) yield transform(chunk);",
  "}",
  "class Vec3 {",
  "  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }",
  "  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }",
  "  length() { return Math.sqrt(this.dot(this)); }",
  "}",
  "const quickSort = ([p, ...xs]) => p === undefined ? [] :",
  "  [...quickSort(xs.filter(x => x < p)), p, ...quickSort(xs.filter(x => x >= p))];",
  "uniform float uTime;",
  "varying vec2 vUv;",
  "void main() {",
  "  float d = length(vUv - 0.5);",
  "  gl_FragColor = vec4(vec3(smoothstep(0.5, 0.2, d)), 1.0);",
  "}",
  "export function debounce(fn, ms = 200) {",
  "  let id;",
  "  return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); };",
  "}",
  "const matrix = Array.from({ length: 4 }, (_, i) => new Float32Array(4));",
  "while (queue.length) {",
  "  const node = queue.shift();",
  "  if (seen.has(node)) continue;",
  "  seen.add(node);",
  "  queue.push(...graph[node]);",
  "}",
  "def binary_search(arr, target):",
  "    lo, hi = 0, len(arr) - 1",
  "    while lo <= hi:",
  "        mid = (lo + hi) // 2",
  "        if arr[mid] == target: return mid",
  "        lo, hi = (mid + 1, hi) if arr[mid] < target else (lo, mid - 1)",
  "    return -1",
  "const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;",
  "requestAnimationFrame(function loop(now) {",
  "  update(now - last); render(); last = now;",
  "  requestAnimationFrame(loop);",
  "});",
  "fn gcd(a: u64, b: u64) -> u64 {",
  "    if b == 0 { a } else { gcd(b, a % b) }",
  "}",
  "const memo = new Map();",
  "let hash = 0x811c9dc5;",
  "for (const c of input) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);",
  "SELECT id, COUNT(*) AS total FROM events GROUP BY id ORDER BY total DESC;",
  "const theta = (i / segments) * Math.PI * 2;",
  "points.push(Math.cos(theta) * radius, Math.sin(theta) * radius, 0);",
  "// return early when nothing changed",
  "if (prev === next) return false;",
  "type Point = { x: number; y: number };",
  "const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);",
  "for i in range(1, 101):",
  "    print('FizzBuzz' if i % 15 == 0 else i)",
  "const primes = n => [...Array(n).keys()].filter(isPrime);",
  "mesh.rotation.y += delta * 0.4;",
  "return pipeline.map(step).filter(Boolean).reduce(merge, {});",
];

const KEYWORDS = new Set([
  "function", "const", "let", "var", "return", "for", "while", "if", "else", "class",
  "new", "async", "await", "yield", "of", "in", "export", "import", "def", "fn", "type",
  "void", "float", "uniform", "varying", "vec2", "vec3", "vec4", "continue", "SELECT",
  "FROM", "GROUP", "BY", "ORDER", "DESC", "AS", "true", "false", "undefined", "this",
  "constructor", "u64", "number", "print", "range", "lo", "hi",
]);

const COLORS = {
  keyword: "rgb(252, 196, 108)", // warm amber
  string: "rgb(163, 230, 145)", // soft green
  number: "rgb(125, 211, 252)", // sky
  comment: "rgb(160, 150, 135)", // muted stone
  punct: "rgb(214, 200, 180)",
  plain: "rgb(236, 228, 214)",
};

type Token = { text: string; kind: keyof typeof COLORS };

function tokenize(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("#")) return [{ text: line, kind: "comment" }];
  const out: Token[] = [];
  const re = /(\s+)|('[^']*'|"[^"]*"|`[^`]*`)|(0x[0-9a-f]+|\d+\.?\d*)|([A-Za-z_$][\w$]*)|([^\sA-Za-z_$0-9'"`]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ text: m[1], kind: "plain" });
    else if (m[2]) out.push({ text: m[2], kind: "string" });
    else if (m[3]) out.push({ text: m[3], kind: "number" });
    else if (m[4]) out.push({ text: m[4], kind: KEYWORDS.has(m[4]) ? "keyword" : "plain" });
    else if (m[5]) out.push({ text: m[5], kind: "punct" });
  }
  return out;
}

const TOKENIZED = SNIPPETS.map(tokenize);

type Column = {
  x: number;
  offset: number;
  speed: number;
  fontSize: number;
  alpha: number;
  start: number; // index into SNIPPETS
  width: number;
};

export const CodeStreamBackdrop: React.FC<{ className?: string }> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speedScale = reduced ? 0.25 : 1;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let columns: Column[] = [];
    let lastBuildWidth = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    // Foreground "typing" pane state
    let typeLine = 0;
    let typeChar = 0;
    let typeTimer = 0;
    const typed: string[] = [];

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Phones resize the viewport height while scrolling (address bar). Keep the
      // existing columns in that case so the code doesn't visibly "jump".
      if (columns.length && Math.abs(rect.width - lastBuildWidth) < 2) return;
      lastBuildWidth = rect.width;

      const colWidth = width < 640 ? 260 : 380;
      const count = Math.max(2, Math.ceil(width / colWidth) + 1);
      columns = Array.from({ length: count }, (_, i) => {
        const depth = Math.random();
        return {
          x: i * colWidth,
          width: colWidth - 24,
          offset: Math.random() * 2000,
          speed: (14 + depth * 26) * speedScale,
          fontSize: 11 + Math.round(depth * 3),
          alpha: 0.1 + depth * 0.22,
          start: Math.floor(Math.random() * SNIPPETS.length),
        };
      });
    };

    // measureText is slow; widths are cached per font + token so each frame only draws.
    const widthCache = new Map<string, number>();
    let currentFont = "";
    const setFont = (f: string) => {
      currentFont = f;
      ctx.font = f;
    };
    const measure = (text: string) => {
      const key = currentFont + "|" + text;
      let w = widthCache.get(key);
      if (w === undefined) {
        w = ctx.measureText(text).width;
        if (widthCache.size > 4000) widthCache.clear();
        widthCache.set(key, w);
      }
      return w;
    };
    const drawLine = (tokens: Token[], x: number, y: number, alpha: number) => {
      let cx = x;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      for (const t of tokens) {
        if (t.text.trim()) {
          ctx.fillStyle = COLORS[t.kind];
          ctx.fillText(t.text, cx, y);
        }
        cx += measure(t.text);
      }
      ctx.globalAlpha = 1;
      return cx;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        last = now;
        return;
      }
      // A slow-scrolling backdrop looks identical at ~30fps and halves the CPU/GPU
      // work, leaving the main thread free so page scrolling stays buttery.
      if (now - last < 32) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = "top";

      // Scrolling code columns
      for (const col of columns) {
        col.offset += col.speed * dt;
        const lh = col.fontSize * 1.7;
        setFont(`${col.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`);
        const first = Math.floor(col.offset / lh);
        const shift = col.offset % lh;
        const rowsVisible = Math.ceil(height / lh) + 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(col.x, 0, col.width, height);
        ctx.clip();
        for (let r = 0; r < rowsVisible; r++) {
          const idx = (col.start + first + r) % SNIPPETS.length;
          const y = r * lh - shift;
          // fade in at bottom, fade out at top
          const edge = Math.min(1, y / (height * 0.18), (height - y) / (height * 0.18));
          if (edge <= 0) continue;
          const lineNo = String(((first + r) % 999) + 1).padStart(3, " ");
          ctx.globalAlpha = col.alpha * 0.45 * edge;
          ctx.fillStyle = COLORS.comment;
          ctx.fillText(lineNo, col.x + 8, y);
          ctx.globalAlpha = 1;
          drawLine(TOKENIZED[idx], col.x + 8 + col.fontSize * 2.6, y, col.alpha * edge);
        }
        ctx.restore();
      }

      // Foreground typing pane (top-right, beside the heading), types generic lines forever
      typeTimer += dt * speedScale;
      const current = SNIPPETS[typeLine % SNIPPETS.length];
      while (typeTimer > 0.035) {
        typeTimer -= 0.035;
        typeChar++;
        if (typeChar > current.length + 18) {
          typed.push(current);
          if (typed.length > 6) typed.shift();
          typeLine++;
          typeChar = 0;
          break;
        }
      }
      if (width < 768) return; // cards cover the whole area on phones
      const fs = 13;
      const lh = fs * 1.75;
      setFont(`${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`);
      const panelW = Math.min(620, width * 0.42);
      const panelX = width - panelW - Math.max(24, width * 0.05);
      const panelY = height * 0.06;
      const panelH = lh * 8 + 44;
      const px = panelX + 20;
      const baseY = panelY + 36 + lh * 6;

      // terminal window
      ctx.fillStyle = "rgba(14,11,8,0.85)";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 14);
      ctx.fill();
      ctx.stroke();
      ["rgba(255,95,86,0.8)", "rgba(255,189,46,0.8)", "rgba(39,201,63,0.8)"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(panelX + 18 + i * 16, panelY + 16, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(panelX + 1, panelY + 30, panelW - 2, panelH - 31);
      ctx.clip();
      typed.forEach((ln, i) => {
        const a = 0.3 + ((i + 1) / typed.length) * 0.4;
        drawLine(tokenize(ln), px, baseY - (typed.length - i) * lh, a);
      });
      const partial = current.slice(0, Math.min(typeChar, current.length));
      const endX = drawLine(tokenize(partial), px, baseY, 0.95);
      if (Math.floor(now / 500) % 2 === 0) {
        ctx.fillStyle = "rgba(252,196,108,0.95)";
        ctx.fillRect(endX + 2, baseY, fs * 0.55, fs * 1.15);
      }
      ctx.restore();
    };

    build();
    raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting && !document.hidden));
    io.observe(canvas);
    const onVis = () => (visible = !document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* subtle scanlines + vignette for a screen-like depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,0.18) 3px)",
          mixBlendMode: "multiply",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(12,10,8,0.75) 100%)",
        }}
      />
    </div>
  );
};
