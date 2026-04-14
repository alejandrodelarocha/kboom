// kboom.js — drop-in canvas particle effects. Zero deps, ~6KB.
// Usage: kboom.fire({ x, y, preset: "explosion" })
//        kboom.fire({ x, y, preset: "confetti", count: 120 })
//        element.addEventListener("click", (e) => kboom.fire({ x: e.clientX, y: e.clientY, preset: "explosion" }))
//
// Presets: "explosion" | "spark" | "confetti" | "smoke"
// Palette: RochaStudios brand (navy/teal/yellow).

(function (global) {
  "use strict";

  const PALETTE = {
    navy: "#0A1628",
    teal: "#00687A",
    tealLight: "#1FA3B8",
    yellow: "#FFD54F",
    white: "#FFFFFF",
  };

  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;
  let lastT = 0;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "kboom-canvas";
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  const PRESETS = {
    explosion(x, y, count) {
      const n = count || 70;
      const colors = [PALETTE.yellow, PALETTE.yellow, PALETTE.teal, PALETTE.tealLight, PALETTE.white];
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = rand(180, 620);
        out.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          g: 520, drag: 0.92,
          size: rand(3, 8),
          life: rand(0.55, 1.1),
          age: 0,
          color: pick(colors),
          shape: Math.random() < 0.25 ? "line" : "dot",
          trail: rand(0.3, 0.8),
        });
      }
      // Central flash
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = rand(60, 160);
        out.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          g: 0, drag: 0.86, size: rand(10, 18),
          life: rand(0.2, 0.35), age: 0,
          color: PALETTE.yellow, shape: "glow", trail: 0,
        });
      }
      return out;
    },
    spark(x, y, count) {
      const n = count || 24;
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = rand(260, 520);
        out.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          g: 340, drag: 0.9, size: rand(2, 4),
          life: rand(0.35, 0.7), age: 0,
          color: pick([PALETTE.yellow, PALETTE.white]),
          shape: "line", trail: 0.6,
        });
      }
      return out;
    },
    confetti(x, y, count) {
      const n = count || 110;
      const colors = [PALETTE.yellow, PALETTE.teal, PALETTE.tealLight, PALETTE.white, PALETTE.navy];
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + rand(-1.1, 1.1);
        const s = rand(260, 620);
        out.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          g: 700, drag: 0.985, size: rand(6, 11),
          life: rand(1.6, 3.2), age: 0,
          color: pick(colors), shape: "rect",
          rot: Math.random() * Math.PI * 2,
          vr: rand(-8, 8),
          trail: 0,
        });
      }
      return out;
    },
    smoke(x, y, count) {
      const n = count || 18;
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + rand(-0.9, 0.9);
        const s = rand(40, 140);
        out.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          g: -40, drag: 0.96, size: rand(22, 38),
          life: rand(0.9, 1.6), age: 0,
          color: pick([PALETTE.teal, PALETTE.tealLight, PALETTE.navy]),
          shape: "puff", trail: 0, grow: rand(30, 70),
        });
      }
      return out;
    },
  };

  function fire(opts) {
    opts = opts || {};
    ensureCanvas();
    const preset = PRESETS[opts.preset] || PRESETS.explosion;
    const x = opts.x != null ? opts.x : window.innerWidth / 2;
    const y = opts.y != null ? opts.y : window.innerHeight / 2;
    const newParts = preset(x, y, opts.count);
    particles = particles.concat(newParts);
    if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(tick); }
  }

  function tick(now) {
    const dt = Math.min(0.04, (now - lastT) / 1000);
    lastT = now;
    const w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.vr != null) p.rot += p.vr * dt;
      if (p.grow) p.size += p.grow * dt;

      const t = p.age / p.life;
      const alpha = 1 - t;
      ctx.globalAlpha = Math.max(0, alpha);

      if (p.shape === "rect") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      } else if (p.shape === "line") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * p.trail * dt * 8, p.y - p.vy * p.trail * dt * 8);
        ctx.stroke();
      } else if (p.shape === "puff") {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "rgba(10,22,40,0)");
        ctx.fillStyle = grad;
        ctx.globalAlpha = Math.max(0, alpha * 0.55);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "glow") {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, "rgba(255,255,255," + alpha + ")");
        grad.addColorStop(0.4, p.color);
        grad.addColorStop(1, "rgba(255,213,79,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, w, h);
    }
  }

  const kboom = {
    fire,
    presets: Object.keys(PRESETS),
    clear() { particles.length = 0; if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };

  global.kboom = kboom;
  if (typeof module !== "undefined" && module.exports) module.exports = kboom;
})(typeof window !== "undefined" ? window : globalThis);
