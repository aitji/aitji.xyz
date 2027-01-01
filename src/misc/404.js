const TAU = Math.PI * 2;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (id) => document.getElementById(id);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const wait = (ms) => reduced.matches ? Promise.resolve() : new Promise((done) => setTimeout(done, ms));
const KNOWN = ["r", "me", "egg", "ping", "cdn", "alive"];
const make = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== void 0) node.textContent = text;
  return node;
};
const edits = (a, b) => {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next[j + 1] = Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j]));
    row = next;
  }
  return row[b.length];
};
const nearest = (sub) => {
  const word = sub.split(".").at(-1);
  let best = null;
  for (const name of KNOWN) {
    const score = edits(word, name);
    if (score <= (name.length <= 3 ? 1 : 2) && (!best || score < best.score)) best = { name, score };
  }
  return best;
};
const clockFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit"
});
const moodOf = (hour) => {
  if (hour >= 21 || hour < 5) return "eepy";
  if (hour < 6) return "awake, allegedly";
  return "probably coding";
};
const startClock = () => {
  const clock = $("clock"), mood = $("mood");
  if (!clock) return;
  const tick = () => {
    const time = clockFmt.format(new Date());
    clock.textContent = `bkk ${time}`;
    mood.textContent = moodOf(Number(time.slice(0, 2)));
  };
  tick();
  setInterval(tick, 1e3);
};
const sleepy = () => moodOf(Number(clockFmt.format(new Date()).slice(0, 2))) === "eepy";
const cat = { eyes: null, shock() {
}, base: "o.o" };
const buildCat = () => {
  const wrap = make("span", "nf-cat");
  cat.eyes = make("span", "", cat.base);
  wrap.append("//\\_/\\\\", make("br"), "( ", cat.eyes, " )", make("br"), "\xA0> ^ <");
  cat.base = sleepy() ? "-.-" : "o.o";
  cat.eyes.textContent = cat.base;
  let hold = 0;
  const face = (value, ms) => {
    cat.eyes.textContent = value;
    clearTimeout(hold);
    hold = setTimeout(() => cat.eyes.textContent = cat.base, ms);
  };
  cat.shock = () => face("O.O", 700);
  const blink = () => {
    if (!reduced.matches && cat.base === "o.o") face("-.-", 150);
    setTimeout(blink, 3500 + Math.random() * 4500);
  };
  setTimeout(blink, 4e3);
  return wrap;
};
const typeInto = async (typed, ghost, text) => {
  for (let i = 1; i <= text.length; i++) {
    if (reduced.matches) {
      typed.textContent = text;
      ghost.textContent = "";
      return;
    }
    typed.textContent = text.slice(0, i);
    ghost.textContent = text.slice(i);
    await wait(22 + Math.random() * 26);
  }
};
const runTerminal = async (sub) => {
  const body = $("term-body");
  if (!body) return;
  const path = location.pathname === "/" ? "" : location.pathname + location.search;
  const clip = path.length > 48 ? path.slice(0, 47) + "\u2026" : path;
  const target = `${sub}.aitji.xyz${clip}`;
  const row = (...parts) => {
    const line = make("p", "row");
    line.append(...parts);
    body.append(line);
    return line;
  };
  const key = (name) => make("span", "nf-key", name);
  const typed = make("span"), ghost = make("span", "ghost", target);
  const code = make("code");
  code.append(typed, ghost);
  const cmd = row(make("span", "nf-prompt", "$"), " resolve ", code);
  const near = nearest(sub);
  const nearNode = make("span");
  if (near) {
    const link = make("a", "", `${near.name}.aitji.xyz`);
    link.href = `https://${near.name}.aitji.xyz`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.referrerPolicy = "no-referrer";
    nearNode.append(link, make("span", "dim", `  ${near.score} edit${near.score > 1 ? "s" : ""} away`));
  } else nearNode.textContent = "nothing close. just you and this cat";
  const rows = [
    row(key("status"), "void_not_found", make("span", "dim", "  0 routes matched")),
    row(key("nearest"), nearNode),
    row(key("mewo"), buildCat()),
    row(make("span", "nf-prompt", "$"), " ", make("span", "caret"))
  ];
  await wait(900);
  cmd.classList.add("in");
  await typeInto(typed, ghost, target);
  for (const line of rows) {
    await wait(170);
    line.classList.add("in");
  }
};
const COLORS = ["200,73,106", "224,96,126", "240,160,184"];
const startField = (anchorOf, tracked) => {
  const canvas = $("field"), hole = $("hole");
  if (!canvas || !hole) return { feed() {
  } };
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, cx = 0, cy = 0, horizon = 60, reach = 800;
  let pull = 1, ox = 0, oy = 0, tx = 0, ty = 0;
  let dust = [], last = performance.now(), running = false;
  const spawn = (d, scatter) => {
    d.a = Math.random() * TAU;
    d.r = scatter ? horizon * 1.4 + Math.random() * (reach - horizon) : reach * (0.85 + Math.random() * 0.2);
    d.v = 0.6 + Math.random() * 0.9;
    d.s = 0.5 + Math.random() * 1.3;
    d.c = COLORS[Math.random() * COLORS.length | 0];
    return d;
  };
  const measure = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box = anchorOf().getBoundingClientRect();
    cx = box.left + box.width / 2;
    cy = box.top + box.height / 2;
    hole.style.setProperty("--hx", `${cx}px`);
    hole.style.setProperty("--hy", `${cy}px`);
    horizon = hole.offsetWidth * 0.11;
    reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.05;
    const want = clamp(Math.round(w * h / 5500), 90, 260);
    while (dust.length < want) dust.push(spawn({}, true));
    dust.length = want;
    if (!running) draw(0);
  };
  const draw = (dt) => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    const px = cx + ox, py = cy + oy;
    for (const d of dust) {
      const omega = d.v * 90 / (d.r + 40);
      const fall = (10 + d.r * 0.07 + 1800 / (d.r + 30)) * d.v * pull;
      d.a += omega * dt;
      d.r -= fall * dt;
      if (d.r < horizon * 0.9) spawn(d, false);
      const ta = d.a - omega * 0.17 * pull, tr = d.r + fall * 0.17;
      const x = px + Math.cos(d.a) * d.r, y = py + Math.sin(d.a) * d.r * 0.78;
      const x0 = px + Math.cos(ta) * tr, y0 = py + Math.sin(ta) * tr * 0.78;
      const out = 1 - d.r / reach;
      const edge = clamp((d.r - horizon) / (horizon * 0.9), 0, 1);
      const alpha = clamp(0.1 + out * 0.8, 0, 0.85) * edge;
      ctx.strokeStyle = `rgba(${d.c},${alpha.toFixed(3)})`;
      ctx.lineWidth = d.s;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };
  const frame = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1e3);
    last = now;
    pull += (1 - pull) * Math.min(1, dt * 2.2);
    ox += (tx - ox) * Math.min(1, dt * 4);
    oy += (ty - oy) * Math.min(1, dt * 4);
    hole.style.setProperty("--ox", `${ox.toFixed(2)}px`);
    hole.style.setProperty("--oy", `${oy.toFixed(2)}px`);
    draw(dt);
    id = requestAnimationFrame(frame);
  };
  let id;
  const sync = () => {
    if (document.hidden || reduced.matches) {
      running = false;
      cancelAnimationFrame(id);
      $("particles")?.replaceChildren();
      return;
    }
    if (running) return;
    running = true;
    last = performance.now();
    id = requestAnimationFrame(frame);
  };
  addEventListener("pointermove", (e) => {
    if (reduced.matches) return;
    tx = clamp((e.clientX - cx) / w, -1, 1) * 22;
    ty = clamp((e.clientY - cy) / h, -1, 1) * 22;
  }, { passive: true });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  new ResizeObserver(measure).observe(tracked);
  addEventListener("resize", measure);
  document.fonts?.ready.then(measure);
  setTimeout(measure, 1200);
  measure();
  sync();
  return {
    feed(x, y, count = 12) {
      if (reduced.matches) return;
      const layer = $("particles");
      if (!layer) return;
      const dx = cx + ox - x, dy = cy + oy - y;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * TAU;
        const spread = 20 + Math.random() * 46;
        const sx = x + Math.cos(angle) * spread, sy = y + Math.sin(angle) * spread;
        const size = 3 + Math.random() * 5;
        const dot = make("div", "particle");
        dot.style.cssText = `left:${sx}px;top:${sy}px;width:${size}px;height:${size}px;background:rgb(${COLORS[Math.random() * COLORS.length | 0]})`;
        layer.append(dot);
        dot.animate([
          { transform: "translate(-50%,-50%) translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(-50%,-50%) translate(${dx + (x - sx)}px,${dy + (y - sy)}px) scale(.15)`, opacity: 0.15 }
        ], {
          duration: 520 + Math.random() * 420,
          delay: Math.random() * 90,
          easing: "cubic-bezier(.55,0,.9,.45)",
          fill: "forwards"
        }).onfinish = () => dot.remove();
      }
    }
  };
};
const mountVoid = ({ sub, base }) => {
  const mode = document.body.dataset.mode;
  const isVoid = mode === "void";
  const word = $("word"), kicker = $("kicker");
  if (isVoid) {
    word.textContent = sub;
    word.style.setProperty("--len", Math.max(sub.length, 3));
    document.title = `the-void /${sub} `;
  } else kicker.textContent = `${sub}.${base}`;
  startClock();
  $("go-back")?.addEventListener("click", () => {
    if (history.length > 1) history.back();
    else location.href = `https://${base}`;
  });
  const anchor = () => isVoid ? word : $("copy");
  const field = startField(anchor, $("copy"));
  let hold = 0, at = { x: 0, y: 0 };
  const stop = () => {
    clearInterval(hold);
    hold = 0;
  };
  document.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || reduced.matches) return;
    at = { x: e.clientX, y: e.clientY };
    field.feed(at.x, at.y);
    cat.shock();
    stop();
    hold = setInterval(() => {
      field.feed(at.x, at.y, 3);
      cat.shock();
    }, 20);
  });
  addEventListener("pointermove", (e) => {
    if (hold) at = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  for (const type of ["pointerup", "pointercancel"]) addEventListener(type, stop);
  addEventListener("blur", stop);
  reduced.addEventListener("change", stop);
  document.addEventListener("visibilitychange", stop);
  if (isVoid) runTerminal(sub);
};
mountVoid({ sub: "404", base: "aitji.xyz" });
