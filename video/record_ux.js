// Records viz/index.html being used (play, slider, hover, keyboard, data table) as frame-perfect clips.
// Time in the page is virtual: timers, requestAnimationFrame and CSS transitions only move
// when we step them, so every frame is captured without dropped animation.
//   CHROME=/path/to/chrome-headless-shell node record_ux.js   ->  public/ux/<clip>.mp4
const { chromium } = require("playwright-core");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const PAGE = "file://" + path.resolve(__dirname, "../viz/index.html");
const OUT = path.join(__dirname, "public", "ux");
const FPS = 30, DT = 1000 / FPS;
const VIEW = { width: 1280, height: 1000 }, DPR = 2;

const CLOCK = `(() => {
  let now = 0, id = 1, rafs = [];
  const timers = new Map(), seen = new WeakMap();
  performance.now = () => now;
  window.requestAnimationFrame = cb => { rafs.push(cb); return rafs.length; };
  window.setTimeout = (cb, ms = 0) => { timers.set(id, { at: now + ms, cb }); return id++; };
  window.setInterval = (cb, ms = 0) => { timers.set(id, { at: now + ms, every: ms, cb }); return id++; };
  window.clearTimeout = window.clearInterval = i => timers.delete(i);
  window.__advance = ms => {
    const end = now + ms;
    for (;;) {
      let next = null;
      for (const e of timers) if (e[1].at <= end && (!next || e[1].at < next[1].at)) next = e;
      if (!next) break;
      now = next[1].at;
      if (next[1].every) next[1].at += next[1].every; else timers.delete(next[0]);
      next[1].cb();
    }
    now = end;
    const cbs = rafs; rafs = []; cbs.forEach(cb => cb(now));
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) { seen.set(a, now - ms); a.pause(); }
      const t = now - seen.get(a);
      if (t >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = t;
    }
  };
})();`;

const CURSOR = `(() => {
  const c = document.createElement("div");
  c.id = "__cur";
  c.style.cssText = "position:fixed;left:0;top:0;z-index:99;pointer-events:none;width:26px;height:34px;transform-origin:3px 3px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.25))";
  c.innerHTML = '<svg width="26" height="34" viewBox="0 0 26 34"><path d="M3 3 L3 27 L9 21.5 L13.5 31 L17.5 29.2 L13.2 20 L21 20 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  document.body.appendChild(c);
  window.__cursor = (x, y, s) => { c.style.transform = "translate(" + (x - 3) + "px," + (y - 3) + "px) scale(" + s + ")"; c.style.display = x < 0 ? "none" : "block"; };
})();`;

const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

async function clip(browser, name, startYear, steps) {
  const dir = path.join(OUT, name + "_frames");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: DPR });
  await page.addInitScript(CLOCK);
  await page.goto(PAGE);
  await page.evaluate(CURSOR);
  await page.evaluate(y => { slider.value = y; slider.dispatchEvent(new Event("input")); }, startYear);
  await page.evaluate(() => __advance(3000));        // settle the first render
  // the figure sits below the brief's header: start each clip with the story steps at the top of the frame
  let scrolled = await page.evaluate(() => {
    const y = Math.round(document.getElementById("steps").getBoundingClientRect().top - 16);
    document.querySelector("main").style.transform = `translateY(${-y}px)`;
    return y;
  });

  let cur = { x: -50, y: -50 }, scale = 1, n = 0;
  const frame = async () => {
    await page.evaluate(([x, y, s]) => { __cursor(x, y, s); __advance(1000 / 30); }, [cur.x, cur.y, scale]);
    await page.screenshot({ path: path.join(dir, String(n++).padStart(5, "0") + ".jpg"), type: "jpeg", quality: 92 });
  };
  const ctx = {
    page,
    at: p => { cur = p; },
    wait: async s => { for (let i = 0; i < s * FPS; i++) await frame(); },
    move: async (to, s) => {
      const from = { ...cur }, k = Math.max(1, Math.round(s * FPS));
      for (let i = 1; i <= k; i++) {
        const e = ease(i / k);
        cur = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
        await page.mouse.move(cur.x, cur.y);
        await frame();
      }
    },
    click: async () => {
      scale = 0.85; await page.mouse.down(); await frame(); await frame();
      scale = 1; await page.mouse.up(); await frame();
    },
    down: async () => { scale = 0.85; await page.mouse.down(); await frame(); },
    up: async () => { scale = 1; await page.mouse.up(); await frame(); },
    key: async k => { await page.keyboard.press(k); await frame(); },
    // moves the page up like a scroll; real scrolling gave half-painted frames in headless Chrome
    scroll: async (dy, s) => {
      const k = Math.round(s * FPS), y0 = scrolled;
      for (let i = 1; i <= k; i++) {
        scrolled = y0 + dy * ease(i / k);
        await page.evaluate(y => { document.querySelector("main").style.transform = `translateY(${-y}px)`; }, scrolled);
        await frame();
      }
    },
    // scroll so an element's top sits 20px below the top of the frame
    scrollTo: async (sel, s) => ctx.scroll(await page.evaluate(sel => document.querySelector(sel).getBoundingClientRect().top - 20, sel), s),
    // centre of an element, or of a sector row's permit bar
    box: async sel => page.evaluate(sel => {
      const b = document.querySelector(sel).getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }, sel),
    row: async name => page.evaluate(name => {
      const g = [...document.querySelectorAll(".row")].find(r => r.querySelector(".name").textContent === name);
      const b = g.querySelector(".bar.p").getBoundingClientRect(), r = g.getBoundingClientRect();
      return { x: b.left + Math.max(40, b.width * 0.55), y: r.top + r.height / 2 + 4 };
    }, name),
    thumb: async yr => page.evaluate(yr => {
      const b = slider.getBoundingClientRect();
      return { x: b.left + 8 + (b.width - 16) * (yr - slider.min) / (slider.max - slider.min), y: b.top + b.height / 2 };
    }, yr),
  };
  await steps(ctx);
  await page.close();
  const mp4 = path.join(OUT, name + ".mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "%05d.jpg"),
    "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(name, n, "frames ->", path.relative(process.cwd(), mp4));
}

const CLIPS = {
  // press play: jumps to 2020 and steps through to 2026
  play: ["2026", async c => {   // start at the end so play restarts from 2020
    c.at({ x: 760, y: 190 });   // start above the rows so the path to the button does not trigger hovers
    await c.wait(0.8);
    await c.move(await c.box("#play"), 1.1);
    await c.wait(0.4);
    await c.click();
    await c.wait(10.4);
    await c.move({ x: 1000, y: 230 }, 1.0);
    await c.wait(1.5);
  }],
  // the four story steps above the chart
  story: ["2023", async c => {
    c.at({ x: 900, y: 120 });
    await c.wait(0.5);
    for (const i of [0, 1, 2, 3]) {
      await c.move(await c.box(`#steps button[data-i="${i}"]`), 0.8);
      await c.click();
      await c.move({ x: 1000 + i * 40, y: 140 }, 0.5);   // off the rows so the story highlight shows, not a hover
      await c.wait(2.3);
    }
    await c.wait(0.4);
  }],
  // hover rows in 2022 to read the tooltip
  hover: ["2022", async c => {
    c.at({ x: 1000, y: 150 });
    await c.wait(0.5);
    for (const [name, s, hold] of [["ICT", 1.2, 3.2], ["Health & social care", 0.8, 2.8], ["Agriculture & fishing", 0.8, 2.6], ["Industry", 1.0, 2.6]]) {
      await c.move(await c.row(name), s);
      await c.wait(hold);
    }
    await c.move({ x: 1220, y: 980 }, 1.0);
    await c.wait(0.8);
  }],
  // keyboard only: arrows on the slider, Tab into the chart, up/down between rows, left/right through the years
  keys: ["2023", async c => {
    await c.page.evaluate(() => slider.focus());
    await c.wait(0.8);
    for (let i = 0; i < 3; i++) { await c.key("ArrowLeft"); await c.wait(1.0); }
    await c.key("Tab"); await c.wait(1.6);
    for (let i = 0; i < 2; i++) { await c.key("ArrowDown"); await c.wait(1.3); }
    for (let i = 0; i < 3; i++) { await c.key("ArrowRight"); await c.wait(1.6); }
    await c.wait(0.6);
  }],
  // the plain data table: open it, switch views (615 frames, same length as before)
  table: ["2023", async c => {
    c.at({ x: 1250, y: 600 });   // right of the chart, so scrolling under it opens no tooltip
    await c.wait(0.5);
    await c.scrollTo("#numbers", 1.8);
    await c.wait(1.0);
    await c.move(await c.box("#numbers summary"), 1.0);
    await c.click();
    await c.wait(4.5);
    await c.move(await c.box('button[data-v="permits"]'), 1.0);
    await c.wait(0.3);
    await c.click();
    await c.wait(2.2);
    await c.move(await c.box('button[data-v="graduates"]'), 0.6);
    await c.click();
    await c.wait(2.2);
    await c.move(await c.box('button[data-v="ratio"]'), 0.7);
    await c.click();
    await c.wait(4.3);
  }],
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--disable-gpu", "--disable-partial-raster", "--disable-features=PaintHolding"],   // stale tiles otherwise
  });
  const only = process.argv.slice(2);
  for (const [name, [year, steps]] of Object.entries(CLIPS)) {
    if (!only.length || only.includes(name)) await clip(browser, name, year, steps);
  }
  await browser.close();
})();
