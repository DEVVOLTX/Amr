"use strict";
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const EMAIL = "amrt6509@gmail.com";
const SITE = "https://amressam.is-a.dev/";

/* ---------- Theme (Crimson / Azure — the other themes are archived in themes-archive/) ---------- */
const themeBtn = $("#theme");
const themeMenu = $("#theme-menu");
const root = document.documentElement;
const THEME_ICO = {
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  layout: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
};
const THEMES = {
  crimson: { name: "Crimson", icon: "palette", color: "#F6F1EE" },
  azure: { name: "Azure", icon: "layout", color: "#8DB4EE" },
};
const setThemeMenu = (open) => {
  themeMenu.hidden = !open;
  themeBtn.setAttribute("aria-expanded", String(open));
};
const syncTheme = () => {
  const t = THEMES[root.dataset.theme] ? root.dataset.theme : "crimson";
  root.dataset.theme = t;
  themeBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${THEME_ICO[THEMES[t].icon]}</svg>`;
  themeBtn.setAttribute("aria-label", "Theme: " + THEMES[t].name);
  $$("[data-theme-opt]").forEach((b) =>
    b.setAttribute("aria-checked", String(b.dataset.themeOpt === t)),
  );
  /* theme colours card: print each swatch's hex (read from the theme's --tpc-N tokens) */
  const cs = getComputedStyle(root);
  $$("[data-tpc-name]").forEach((el) => {
    el.textContent = cs.getPropertyValue("--tpc-" + el.dataset.tpcName).trim().replace("#", "").toUpperCase();
  });
  $$('meta[name="theme-color"]').forEach((el) => {
    el.removeAttribute("media");
    el.setAttribute("content", THEMES[t].color);
  });
};
themeBtn.addEventListener("click", () => setThemeMenu(themeMenu.hidden));
themeMenu.addEventListener("click", (e) => {
  const opt = e.target.closest("[data-theme-opt]");
  if (!opt) return;
  const t = opt.dataset.themeOpt;
  root.classList.add("theme-fade");
  clearTimeout(root._fade);
  root._fade = setTimeout(() => root.classList.remove("theme-fade"), 700);
  root.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch (err) {}
  syncTheme();
  setThemeMenu(false);
  if (typeof say === "function")
    say(t, "message", { icon: THEMES[t].icon, duration: 1800 });
});
document.addEventListener("click", (e) => {
  if (!themeMenu.hidden && !e.target.closest(".theme-wrap")) setThemeMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !themeMenu.hidden) {
    setThemeMenu(false);
    themeBtn.focus();
  }
});
syncTheme();

/* Crimson: mark the nav link of the section that is on screen (styled only in the Crimson theme) */
(() => {
  const links = $$('.links a[href^="#"]');
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if (!byId.size || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.remove("on-sec"));
        const a = byId.get(e.target.id);
        if (a) a.classList.add("on-sec");
      }),
    { rootMargin: "-45% 0px -50% 0px" },
  );
  byId.forEach((_, id) => {
    const sec = document.getElementById(id);
    if (sec) io.observe(sec);
  });
})();

/* ---------- Language (EN / AR / IT / ES / KO / JA / ZH) ----------
   Text lives in assets/js/i18n.js. English is the markup itself; other languages override it by data-i18n key. */
const LANG_CODES = LANGS.map((l) => l.code);
let lang = LANG_CODES.includes(root.lang) ? root.lang : "en";
const TITLE_EN = document.title;
const i18nEls = $$("[data-i18n]");
i18nEls.forEach((el) => {
  el.dataset.en = el.innerHTML;
});
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let restartTyping = null; // set by the typing effect below
const langBtn = $("#lang"),
  langMenu = $("#lang-menu");
langMenu.innerHTML = LANGS.map(
  (l) => `
  <li role="presentation"><button class="lang-opt" type="button" role="option" data-lang="${l.code}" lang="${l.code}" aria-selected="false">${FLAGS[l.code]}<b>${l.label}</b><small>${l.name}</small></button></li>`,
).join("");
const langOpts = $$(".lang-opt", langMenu);

function setLang(next, persist = true) {
  lang = next;
  root.lang = next;
  root.dir = next === "ar" ? "rtl" : "ltr";
  i18nEls.forEach((el) => {
    el.innerHTML = (TR[next] && TR[next][el.dataset.i18n]) ?? el.dataset.en;
  });
  const meta = LANGS.find((l) => l.code === next);
  langBtn.innerHTML = `${FLAGS[next]}<span>${meta.label}</span>`;
  langOpts.forEach((o) =>
    o.setAttribute("aria-selected", String(o.dataset.lang === next)),
  );
  document.title = TITLES[next] || TITLE_EN;
  if (reduceMotion)
    $("#typed").textContent = ROLES[next][0]; // typing effect is off, keep the static role in sync
  else if (restartTyping) restartTyping(); // re-type the role in the new language right away
  if (persist) {
    try {
      localStorage.setItem("lang", next);
    } catch (e) {}
  }
}
const setLangMenu = (open) => {
  langMenu.hidden = !open;
  langBtn.setAttribute("aria-expanded", String(open));
};
langBtn.addEventListener("click", () => setLangMenu(langMenu.hidden));
langMenu.addEventListener("click", (e) => {
  const opt = e.target.closest("[data-lang]");
  if (!opt) return;
  setLangMenu(false);
  langBtn.focus();
  if (opt.dataset.lang === lang) return;
  setLang(opt.dataset.lang);
  say("lang", "message", { icon: "globe", duration: 1800 });
});
document.addEventListener("click", (e) => {
  if (!langMenu.hidden && !e.target.closest(".lang-wrap")) setLangMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (langMenu.hidden) return;
  if (e.key === "Escape") {
    setLangMenu(false);
    langBtn.focus();
    return;
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const i = langOpts.indexOf(document.activeElement);
    const n =
      e.key === "ArrowDown"
        ? (i + 1) % langOpts.length
        : i <= 0
          ? langOpts.length - 1
          : i - 1;
    langOpts[n].focus();
  }
});
setLang(lang, false);

/* ---------- Notification island ---------- */
const island = $("#island");
const islCard = $(".isl-card", island);
const ISL_ICONS = {
  shield: THEME_ICO.shield,
  zap: THEME_ICO.zap,
  star: THEME_ICO.star,
  drop: THEME_ICO.drop,
  flame: THEME_ICO.flame,
  /* 24x24 stroke icons (Lucide-style) */ check: '<path d="M20 6 9 17l-5-5"/>',
  up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  dollar:
    '<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>',
  alert:
    '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  external: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  gamepad:
    '<line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/>',
  sparkles:
    '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0L14.06 8.5a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/>',
};
const svgIcon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${ISL_ICONS[name]}</svg>`;
const ISL_TYPES = {
  success: { icon: "check", c1: "#34d399", c2: "#22c55e" },
  loading: { icon: "", c1: "#8b5cf6", c2: "#6366f1", spin: true },
  upload: { icon: "up", c1: "#3b82f6", c2: "#22d3ee" },
  download: { icon: "down", c1: "#3b82f6", c2: "#22d3ee" },
  message: { icon: "mail", c1: "#8b5cf6", c2: "#a78bfa" },
  payment: { icon: "dollar", c1: "#34d399", c2: "#22c55e" },
  error: { icon: "alert", c1: "#fb7185", c2: "#f43f5e" },
};
let islTimer,
  islDuration = 3200,
  islSeq = 0;

function paintIsland({
  type = "success",
  title = "",
  text = "",
  icon,
  progress = null,
}) {
  const t = ISL_TYPES[type] || ISL_TYPES.success;
  const ico = $(".isl-ico", island);
  ico.className = "isl-ico" + (t.spin ? " spin" : "");
  const name = icon || t.icon;
  ico.innerHTML = ISL_ICONS[name] ? svgIcon(name) : icon || "";
  ico.style.setProperty("--c1", t.c1);
  ico.style.setProperty("--c2", t.c2);
  island.style.setProperty("--isl-glow", t.c2 + "99");
  islCard.style.setProperty("--c1", t.c1);
  islCard.style.setProperty("--c2", t.c2);
  $(".isl-title", island).textContent = title;
  const sub = $(".isl-sub", island);
  sub.textContent = text;
  sub.hidden = !text;
  islCard.classList.toggle("has-bar", progress !== null);
  island.style.setProperty("--p", (progress ?? 0) + "%");
}
let islEnd = 0,
  islLeft = 0,
  islAction = null;
function armIsland(ms = islDuration) {
  clearTimeout(islTimer);
  islCard.classList.remove("timed", "paused");
  if (ms > 0) {
    islEnd = Date.now() + ms;
    islTimer = setTimeout(hideIsland, ms);
    // restart the countdown line
    islCard.style.setProperty("--dur", ms + "ms");
    void islCard.offsetWidth;
    islCard.classList.add("timed");
  }
}
function pauseIsland() {
  if (!islCard.classList.contains("timed")) return;
  clearTimeout(islTimer);
  islLeft = Math.max(400, islEnd - Date.now());
  islCard.classList.add("paused");
}
function resumeIsland() {
  if (!islCard.classList.contains("timed") || !islCard.classList.contains("paused")) return;
  clearTimeout(islTimer);
  islEnd = Date.now() + islLeft;
  islTimer = setTimeout(hideIsland, islLeft);
  islCard.classList.remove("paused");
}
function hideIsland() {
  clearTimeout(islTimer);
  islCard.classList.remove("timed", "paused", "clickable");
  islAction = null;
  island.classList.remove("show");
}

/* showIsland({ type, title, text, icon, progress, duration, action })  // action: fn run when the card is tapped  // icon: optional name from ISL_ICONS -> { update(patch), close() }
   progress: 0-100 shows the bar and keeps the island open until you update/close it. */
function showIsland(opts) {
  const id = ++islSeq;
  const state = { ...opts };
  islDuration = state.progress != null ? 0 : (state.duration ?? 3200);
  const wasOpen = island.classList.contains("show");
  paintIsland(state);
  if (wasOpen) {
    // morph: replay the content swap
    islCard.classList.remove("swap");
    void islCard.offsetWidth;
    islCard.classList.add("swap");
  }
  islAction = typeof state.action === "function" ? state.action : null;
  islCard.classList.toggle("clickable", !!islAction);
  const ic = $(".isl-ico", island);
  ic.classList.remove("pop");
  void ic.offsetWidth;
  ic.classList.add("pop");
  island.classList.add("show");
  armIsland();
  return {
    update(patch) {
      if (id !== islSeq) return;
      Object.assign(state, patch);
      islDuration = state.progress != null ? 0 : (state.duration ?? 3200);
      paintIsland(state);
      if (patch.action !== undefined) {
        islAction = typeof state.action === "function" ? state.action : null;
        islCard.classList.toggle("clickable", !!islAction);
      }
      if (patch.type || patch.title) {
        islCard.classList.remove("swap");
        void islCard.offsetWidth;
        islCard.classList.add("swap");
      }
      if (state.progress != null) {
        islCard.classList.remove("timed", "paused");
        clearTimeout(islTimer);
      } else armIsland();
    },
    close() {
      if (id === islSeq) hideIsland();
    },
  };
}
$(".isl-x", island).addEventListener("click", hideIsland);
island.addEventListener("mouseenter", pauseIsland);
island.addEventListener("mouseleave", resumeIsland);
island.addEventListener("focusin", pauseIsland);
island.addEventListener("focusout", resumeIsland);

/* tap the card to run its action (if any); drag up / sideways to dismiss */
(() => {
  let sx = 0,
    sy = 0,
    dragging = false,
    moved = false,
    pid = null;
  island.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".isl-x") || e.button > 0) return;
    sx = e.clientX;
    sy = e.clientY;
    dragging = true;
    moved = false;
    pid = e.pointerId;
    pauseIsland();
  });
  island.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) {
      moved = true;
      island.classList.add("drag");
      try {
        island.setPointerCapture(pid);
      } catch (_) {}
    }
    // rubber-band: free upwards/sideways, resisted downwards
    island.style.setProperty("--dx", dx * 0.9 + "px");
    island.style.setProperty("--dy", (dy < 0 ? dy : dy * 0.18) + "px");
  });
  const end = (e) => {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false;
    const dx = parseFloat(island.style.getPropertyValue("--dx")) || 0,
      dy = parseFloat(island.style.getPropertyValue("--dy")) || 0;
    island.classList.remove("drag");
    island.style.removeProperty("--dx");
    island.style.removeProperty("--dy");
    if (moved && (dy < -38 || Math.abs(dx) > 90)) {
      hideIsland();
    } else {
      resumeIsland();
      if (!moved && islAction) {
        const fn = islAction;
        hideIsland();
        fn();
      }
    }
  };
  island.addEventListener("pointerup", end);
  island.addEventListener("pointercancel", end);
})();
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    island.classList.contains("show") &&
    !(lightbox && lightbox.open)
  )
    hideIsland();
});

const say = (key, type, extra = {}) => {
  const [title, text] = MSG[lang][key];
  return showIsland({ type, title, text, ...extra });
};

/* ---------- Typing effect ---------- */
(function typing() {
  const el = $("#typed");
  if (reduceMotion) return; // keep the static role
  let role = 0,
    chars = ROLES.en[0].length,
    deleting = true,
    timer;
  function tick() {
    const roles = ROLES[lang];
    const word = roles[role];
    chars += deleting ? -1 : 1;
    el.textContent = word.slice(0, chars);
    let delay = deleting ? 45 : 100;
    if (!deleting && chars === word.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && chars === 0) {
      deleting = false;
      role = (role + 1) % roles.length;
      delay = 300;
    }
    timer = setTimeout(tick, delay);
  }
  restartTyping = () => {
    clearTimeout(timer);
    role = 0;
    chars = 0;
    deleting = false;
    el.textContent = "";
    tick();
  };
  tick();
})();

/* ---------- Ticker (duplicate items for a seamless loop) ---------- */
const ticker = $("#ticker");
ticker.innerHTML += ticker.innerHTML;

/* ---------- Galleries + lightbox ---------- */
const logos = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `assets/images/gallery/logos/logo${n}.webp`,
  alt: `Logo design ${n}`,
}));
const cars = [
  ["BMW M4 Competition"],
  ["Lamborghini Revuelto"],
  ["BMW M5"],
  ["Bugatti Tourbillon"],
  ["Porsche 911 GT3 RS", true],
  ["Pagani Huayra Roadster BC"],
  ["McLaren 750S"],
  ["Koenigsegg Jesko Attack", true],
].map(([name, wide], i) => ({
  src: `assets/images/gallery/cars/car${i + 1}.webp`,
  alt: name,
  caption: name,
  wide,
}));
const clients = [
  {
    src: "assets/images/gallery/clients/client1.webp",
    alt: "Hamo Samy artist poster",
    tag: "GRAPHIC DESIGN",
    caption: "HAMO SAMY — ARTIST",
    desc: "Personal branding poster with Photoshop & Illustrator",
  },
  {
    src: "assets/images/gallery/clients/client2.webp",
    alt: "Mohammed cinematic edit by Amr Essam",
    tag: "PHOTO EDITING",
    caption: "MOHAMMED — EDIT BY AMR",
    desc: "Cinematic character edit with neon lighting effects",
  },
];

const lightbox = $("#lightbox"),
  lbImg = $("#lb-img"),
  lbStage = $("#lb-stage"),
  lbFrame = $("#lb-frame"),
  lbThumbs = $("#lb-thumbs");
let current = [],
  index = 0;
const lbReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isRtl = () =>
  getComputedStyle(document.documentElement).direction === "rtl";
const pad2 = (n) => String(n).padStart(2, "0");

/* zoom + pan: scale and offset (px) from the centre of the stage */
const Z = { s: 1, x: 0, y: 0 };
const zoomed = () => Z.s > 1.01;
function clampPan() {
  const mx = Math.max(0, (lbImg.offsetWidth * Z.s - lbStage.clientWidth) / 2),
    my = Math.max(0, (lbImg.offsetHeight * Z.s - lbStage.clientHeight) / 2);
  Z.x = Math.min(mx, Math.max(-mx, Z.x));
  Z.y = Math.min(my, Math.max(-my, Z.y));
}
function paintZoom(animate) {
  lbImg.style.transition =
    animate && !lbReduce ? "transform .25s cubic-bezier(.2,.8,.2,1)" : "none";
  lbImg.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
  lightbox.classList.toggle("zoomed", zoomed());
  $("#lb-zoom").setAttribute("aria-label", zoomed() ? "Zoom out" : "Zoom in");
  $("#lb-zlevel").textContent = `${Math.round(Z.s * 100)}%`;
  if (lightbox.open) schedule(); // slideshow waits while zoomed in
}
function zoomAt(cx, cy, ns, animate = true) {
  // keeps the point under (cx, cy) fixed
  ns = Math.min(5, Math.max(1, ns));
  if (ns === 1) {
    Z.s = 1;
    Z.x = Z.y = 0;
    paintZoom(animate);
    return;
  }
  const r = lbStage.getBoundingClientRect(),
    px = cx - (r.left + r.width / 2),
    py = cy - (r.top + r.height / 2),
    k = ns / Z.s;
  Z.x = px - (px - Z.x) * k;
  Z.y = py - (py - Z.y) * k;
  Z.s = ns;
  clampPan();
  paintZoom(animate);
}
const zoomCentre = (ns) => {
  const r = lbStage.getBoundingClientRect();
  zoomAt(r.left + r.width / 2, r.top + r.height / 2, ns);
};

function showSlide(dir = 0) {
  // dir: -1 / +1 = slide direction on screen, 0 = no motion
  const it = current[index],
    n = current.length;
  Z.s = 1;
  Z.x = Z.y = 0;
  paintZoom(false);
  lightbox.classList.add("loading");
  lbImg.onload = lbImg.onerror = () => lightbox.classList.remove("loading");
  lbImg.src = it.src;
  lbImg.alt = it.alt || "";
  lightbox.style.setProperty("--lb-bg", `url("${it.src}")`);
  const dl = $("#lb-dl");
  dl.href = it.src;
  dl.setAttribute("download", it.src.split("/").pop());
  if (lbImg.complete && lbImg.naturalWidth)
    lightbox.classList.remove("loading");
  if (dir && !lbReduce)
    lbFrame.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 36}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  $("#lb-count").innerHTML =
    n > 1 ? `<b>${pad2(index + 1)}</b> / ${pad2(n)}` : "";
  const tag = $("#lb-tag"),
    desc = $("#lb-desc");
  tag.textContent = it.tag || "";
  tag.hidden = !it.tag;
  $("#lb-title").textContent = it.caption || it.alt || "";
  desc.textContent = it.desc || "";
  desc.hidden = !it.desc;
  $("#lb-prev").hidden = $("#lb-next").hidden = n < 2;
  $$(".lb-th", lbThumbs).forEach((b, i) => {
    const on = i === index;
    b.classList.toggle("on", on);
    b.setAttribute("aria-current", on);
    if (on)
      lbThumbs.scrollTo({
        left: b.offsetLeft - (lbThumbs.clientWidth - b.offsetWidth) / 2,
        behavior: lbReduce ? "auto" : "smooth",
      });
  });
  [1, -1].forEach((d) => {
    const nx = current[(index + d + n) % n];
    if (nx) new Image().src = nx.src;
  });
  $("#lb-play").hidden = n < 2;
  schedule();
}

/* slideshow: auto-advance every few seconds, waits while zoomed, stops on close */
const SLIDE_MS = 3500;
let playing = false,
  slideTimer = 0;
function schedule() {
  clearTimeout(slideTimer);
  lightbox.classList.toggle("playing", playing);
  if (!playing || !lightbox.open || zoomed() || current.length < 2) return;
  lightbox.style.setProperty("--lb-dur", `${SLIDE_MS}ms`);
  // restart the progress bar animation
  const bar = $("#lb-bar");
  bar.style.animation = "none";
  void bar.offsetWidth;
  bar.style.animation = "";
  slideTimer = setTimeout(() => step(1), SLIDE_MS);
}
const setPlaying = (on) => {
  playing = on && current.length > 1;
  $("#lb-play").setAttribute(
    "aria-label",
    playing ? "Pause slideshow" : "Start slideshow",
  );
  schedule();
};
const toggleFullscreen = () => {
  if (!document.fullscreenEnabled) return;
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
};
if (!document.fullscreenEnabled) $("#lb-fs").hidden = true;
$("#lb-play").addEventListener("click", () => setPlaying(!playing));
$("#lb-fs").addEventListener("click", toggleFullscreen);
function openLightbox(items, i) {
  current = items;
  index = i;
  lbThumbs.innerHTML =
    items.length > 1
      ? items
          .map(
            (it, k) =>
              `<button class="lb-th" type="button" data-i="${k}" aria-label="Show ${it.alt}"><img src="${it.src}" alt="" loading="lazy" decoding="async"></button>`,
          )
          .join("")
      : "";
  lbThumbs.hidden = items.length < 2;
  playing = false;
  showSlide();
  if (lightbox.showModal) {
    lightbox.showModal();
    document.body.classList.add("lb-open");
  } else window.open(items[i].src);
}
const goTo = (i) => {
  if (i === index || i < 0 || i >= current.length) return;
  const d = i > index ? 1 : -1;
  index = i;
  showSlide(d * (isRtl() ? -1 : 1));
};
const step = (dir) => {
  if (current.length > 1) goTo((index + dir + current.length) % current.length);
};

function renderGallery(id, items) {
  const box = $(id),
    n = items.length,
    isCar = box.classList.contains("cars");
  const tile = (it, i, dup) => `
    <button class="shot${it.wide ? " wide" : ""}" data-i="${i}"${dup ? ' data-dup aria-hidden="true" tabindex="-1"' : ""} aria-label="Open ${it.alt}">
      <img src="${it.src}" alt="${dup ? "" : it.alt}" loading="lazy" decoding="async">
      <span class="cap">${it.tag ? `<small>${it.tag}</small>` : ""}${it.caption || "⤢ VIEW"}${it.desc ? `<em>${it.desc}</em>` : ""}</span>
    </button>`;
  const all = items.map((it, i) => tile(it, i, false)).join("");
  // car carousel: the set is rendered twice so the CSS loop (-50%) is seamless
  box.innerHTML = isCar
    ? `<div class="track">${all}${items.map((it, i) => tile(it, i, true)).join("")}</div>`
    : all;
  if (isCar) box.style.setProperty("--dur", `${n * 5}s`);
  // skeleton shimmer on each tile until its image has loaded
  box.querySelectorAll(".shot").forEach((s) => {
    const img = s.querySelector("img"),
      ok = () => s.classList.add("ready");
    if (img.complete && img.naturalWidth) ok();
    else {
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", ok, { once: true });
    }
  });
  let raised = null,
    ptype = "mouse";
  const raise = (b) => {
    if (raised && raised !== b) raised.classList.remove("hv");
    raised = b;
    if (b) b.classList.add("hv");
    if (isCar) box.classList.toggle("paused", !!b);
  };
  const shotOf = (e) => e.target.closest(".shot");
  const reset = () => raise(null);
  box.addEventListener("pointerdown", (e) => (ptype = e.pointerType));
  // mouse: hover raises a card (and pauses the carousel); double-click opens the lightbox
  box.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const b = shotOf(e);
    if (b) raise(b);
  });
  box.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") reset();
  });
  box.addEventListener("dblclick", (e) => {
    const b = shotOf(e);
    if (b) openLightbox(items, +b.dataset.i);
  });
  // touch/pen: 1st tap raises a card (carousel pauses), tapping the raised card again opens the lightbox.
  // keyboard (Enter/Space, detail 0): opens straight away
  box.addEventListener("click", (e) => {
    const b = shotOf(e);
    if (!b) return;
    if (e.detail === 0) return openLightbox(items, +b.dataset.i);
    if (ptype === "mouse") return;
    if (b === raised) openLightbox(items, +b.dataset.i);
    else raise(b);
  });
  box.addEventListener("focusin", (e) => {
    const b = shotOf(e);
    if (b && e.target.matches(":focus-visible")) raise(b);
  });
  box.addEventListener("focusout", (e) => {
    if (!box.contains(e.relatedTarget)) reset();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!box.contains(e.target)) reset();
  });
}
renderGallery("#logos", logos);
renderGallery("#cars", cars);
renderGallery("#clients", clients);

/* pointer gestures on the stage: tap = zoom (or close on the backdrop), drag = pan when zoomed / swipe when not,
   pinch and wheel = zoom, swipe down = close */
const ptrs = new Map();
let drag = null,
  pinch = 0;
const resetFrame = (animate) => {
  lbFrame.style.transition = animate ? "transform .25s, opacity .25s" : "none";
  lbFrame.style.transform = "";
  lbFrame.style.opacity = "";
};
lbStage.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  lbStage.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1)
    drag = {
      x0: e.clientX,
      y0: e.clientY,
      ox: Z.x,
      oy: Z.y,
      moved: false,
      t: e.target,
    };
  else if (ptrs.size === 2) {
    drag = null;
    const [a, b] = [...ptrs.values()];
    pinch = Math.hypot(a.x - b.x, a.y - b.y);
    resetFrame(false);
  }
});
lbStage.addEventListener("pointermove", (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch)
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (Z.s * d) / pinch, false);
    pinch = d;
    return;
  }
  if (!drag) return;
  const dx = e.clientX - drag.x0,
    dy = e.clientY - drag.y0;
  if (!drag.moved && Math.hypot(dx, dy) > 6) {
    drag.moved = true;
    lightbox.classList.add("dragging");
  }
  if (!drag.moved) return;
  if (zoomed()) {
    Z.x = drag.ox + dx;
    Z.y = drag.oy + dy;
    clampPan();
    paintZoom(false);
  } else {
    lbFrame.style.transition = "none";
    lbFrame.style.transform = `translate(${dx}px, ${Math.max(0, dy) * 0.6}px)`;
    lbFrame.style.opacity =
      1 - Math.min(0.5, Math.abs(dx) / 600 + Math.max(0, dy) / 500);
  }
});
const endPointer = (e, cancelled) => {
  if (!ptrs.delete(e.pointerId)) return;
  lightbox.classList.remove("dragging");
  if (ptrs.size > 0) return; // still a finger down (end of a pinch)
  const d = drag;
  drag = null;
  if (!d) {
    pinch = 0;
    if (Z.s < 1.05) zoomAt(0, 0, 1);
    return;
  }
  if (cancelled) {
    resetFrame(true);
    return;
  }
  const dx = e.clientX - d.x0,
    dy = e.clientY - d.y0;
  if (!d.moved) {
    // a tap or click
    if (d.t === lbImg)
      zoomed() ? zoomAt(0, 0, 1) : zoomAt(e.clientX, e.clientY, 2.4);
    else lightbox.close();
    return;
  }
  if (zoomed()) return;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) {
    resetFrame(false);
    step((dx < 0 ? 1 : -1) * (isRtl() ? -1 : 1));
  } else if (dy > 110) lightbox.close();
  else resetFrame(true);
};
lbStage.addEventListener("pointerup", (e) => endPointer(e, false));
lbStage.addEventListener("pointercancel", (e) => endPointer(e, true));
lbStage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, Z.s * Math.exp(-e.deltaY * 0.002), false);
  },
  { passive: false },
);

lbThumbs.addEventListener("click", (e) => {
  const b = e.target.closest(".lb-th");
  if (b) goTo(+b.dataset.i);
});
$("#lb-prev").addEventListener("click", () => step(-1));
$("#lb-next").addEventListener("click", () => step(1));
$("#lb-zoom").addEventListener("click", () =>
  zoomed() ? zoomAt(0, 0, 1) : zoomCentre(2.4),
);
$("#lb-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => {
  setPlaying(false);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  document.body.classList.remove("lb-open");
  resetFrame(false);
  ptrs.clear();
  drag = null;
});
document.addEventListener("keydown", (e) => {
  if (!lightbox.open) return;
  const k = e.key,
    rtl = isRtl();
  if (k === "ArrowLeft" || k === "ArrowRight") {
    const sign = k === "ArrowRight" ? 1 : -1;
    if (zoomed()) {
      Z.x -= sign * 80;
      clampPan();
      paintZoom(true);
    } else step(sign * (rtl ? -1 : 1));
  } else if (k === "ArrowUp" || k === "ArrowDown") {
    if (zoomed()) {
      Z.y += (k === "ArrowUp" ? 1 : -1) * 80;
      clampPan();
      paintZoom(true);
    }
  } else if (k === "Home") goTo(0);
  else if (k === "End") goTo(current.length - 1);
  else if (k === "+" || k === "=") zoomCentre(Z.s * 1.5);
  else if (k === "-") zoomCentre(Z.s / 1.5);
  else if (k === "0") zoomAt(0, 0, 1);
  else if (k === "f" || k === "F") toggleFullscreen();
  else if (k === "s" || k === "S" || (k === " " && !e.target.closest("button, a"))) {
    e.preventDefault();
    setPlaying(!playing);
  } else if (k === "d" || k === "D") $("#lb-dl").click();
});

/* ---------- Certificate flip (front / back) ---------- */
const certFlip = $("#certFlip");
const certPages = [
  {
    src: "assets/images/certs/cisco-front.webp",
    alt: "Cisco Networking Basics certificate, front",
  },
  {
    src: "assets/images/certs/cisco-back.webp",
    alt: "Cisco Networking Basics certificate, back",
  },
];
const flipCert = () => certFlip.classList.toggle("flipped");
certFlip.addEventListener("click", flipCert);
$("#cert-flip-btn").addEventListener("click", flipCert);
$("#cert-full-btn").addEventListener("click", () =>
  openLightbox(certPages, certFlip.classList.contains("flipped") ? 1 : 0),
);

/* ---------- Certificate images (lightbox) ---------- */
$$("[data-cert-img]").forEach((btn) => {
  btn.addEventListener("click", () =>
    openLightbox([{ src: btn.dataset.certImg, alt: btn.dataset.certAlt }], 0),
  );
});

/* ---------- Scroll reveal + counters ---------- */
function countUp(el) {
  const target = +el.dataset.count,
    start = performance.now(),
    duration = 900;
  (function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * t);
    if (t < 1) requestAnimationFrame(frame);
  })(start);
}
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        if (target.dataset.count) countUp(target);
        else target.classList.add("in");
        io.unobserve(target);
      });
    },
    { threshold: 0.1 },
  );
  $$(".reveal, [data-count]").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("in"));
}

/* ---------- Actions ---------- */
$("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    say("copied", "success");
  } catch (e) {
    say("copyFail", "error");
  }
});
$("#share").addEventListener("click", async () => {
  try {
    if (navigator.share)
      await navigator.share({ title: "Amr Essam — Portfolio", url: SITE });
    else {
      await navigator.clipboard.writeText(SITE);
      say("linkCopied", "success");
    }
  } catch (e) {
    /* share cancelled */
  }
});

const topBtn = $("#top");
window.addEventListener(
  "scroll",
  () => topBtn.classList.toggle("show", scrollY > 500),
  { passive: true },
);
topBtn.addEventListener("click", () =>
  scrollTo({ top: 0, behavior: "smooth" }),
);

/* ---------- CV download with live progress ----------
   Streams the file with fetch() so the island shows the real bytes received.
   The bar is eased over at least ~0.9s so a very fast download is still visible.
   If fetch is unavailable (e.g. opened from file://) it falls back to a normal download. */
let cvBusy = false;
const fmtSize = (n, unit) =>
  unit === "MB" ? (n / 1048576).toFixed(1) : Math.max(1, Math.round(n / 1024));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function saveFile(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
}
async function downloadCV(href) {
  if (cvBusy) return;
  cvBusy = true;
  const name = href.split("/").pop();
  const note = showIsland({
    type: "download",
    title: MSG[lang].cv[0],
    text: name,
    progress: 0,
  });
  const t0 = performance.now(),
    MIN = 900;
  let loaded = 0,
    total = 0,
    shown = 0,
    finished = false,
    lastText = "";

  (function render() {
    const elapsed = performance.now() - t0;
    const real = total
      ? Math.min(loaded / total, 0.99)
      : Math.min(elapsed / 2500, 0.9);
    shown = Math.max(shown, Math.min(finished ? 1 : real, elapsed / MIN));
    const pct = Math.round(shown * 100);
    const unit = total >= 1048576 ? "MB" : "KB";
    const text = total
      ? `${pct}% · ${fmtSize(Math.min(loaded, total), unit)} / ${fmtSize(total, unit)} ${unit}`
      : `${pct}%`;
    if (text !== lastText) {
      lastText = text;
      note.update({ progress: pct, text });
    }
    if (!(finished && shown >= 1)) setTimeout(render, 50);
  })();

  let blob = null;
  try {
    const res = await fetch(href);
    if (!res.ok || !res.body) throw new Error("bad response");
    total = res.headers.get("content-encoding")
      ? 0
      : +res.headers.get("content-length") || 0;
    const reader = res.body.getReader(),
      chunks = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.length;
    }
    blob = new Blob(chunks, { type: "application/pdf" });
  } catch (e) {
    /* fall back to a plain download below */
  }

  finished = true;
  while (shown < 1) await sleep(30);
  await sleep(250); // let the full bar be seen

  if (blob) {
    const url = URL.createObjectURL(blob);
    saveFile(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    const [title, text] = MSG[lang].cvDone;
    note.update({ type: "success", title, text, progress: null });
  } else {
    saveFile(href, name);
    const [title, text] = MSG[lang].cvStarted;
    note.update({ type: "success", title, text, progress: null });
  }
  cvBusy = false;
}
/* skill cards open the tool's official site; the island says where */
$$("a.fan-card").forEach((a) =>
  a.addEventListener("click", () => {
    showIsland({
      type: "message",
      title: MSG[lang].site[0],
      text: a.hostname.replace(/^www\./, ""),
      icon: "external",
      duration: 2200,
    });
  }),
);

/* CV buttons open the chooser (ATS / designed). Without JS the link still downloads the ATS version. */
$$("a[download]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    a.hasAttribute("data-cv-choose")
      ? openCvModal(a)
      : downloadCV(a.getAttribute("href"));
  }),
);

/* welcome island, once per browser session, after the loader has faded */
try {
  if (!sessionStorage.getItem("welcomed")) {
    sessionStorage.setItem("welcomed", "1");
    setTimeout(
      () => say("welcome", "message", { icon: "sparkles", duration: 5000 }),
      1900,
    );
  }
} catch (e) {}

/* ---------- Mobile menu ---------- */
const menuBtn = $("#menu-btn"),
  menu = $("#menu");
const setMenu = (open) => {
  menu.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu");
};
menuBtn.addEventListener("click", () =>
  setMenu(!menu.classList.contains("open")),
);
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
addEventListener("resize", () => {
  if (innerWidth >= 800) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuBtn.focus();
  }
});
document.addEventListener("click", (e) => {
  if (menu.classList.contains("open") && !e.target.closest("nav"))
    setMenu(false);
});

/* ---------- Azure: one section at a time ----------
   Only in the Azure theme: every section is its own page, and the nav shows just the one you pick.
   Crimson keeps the normal long scrolling page. The gallery sections (logos / cars / clients)
   have no nav icon of their own, so they open together with PROJECTS. */
const AZ_GROUP = {
  "logo-projects": "projects",
  "car-projects": "projects",
  "client-projects": "projects",
};
let azView = "hero";
const azSecs = () => $$("main > section.wrap");
const azOf = (sec) => AZ_GROUP[sec.id] || sec.id;
const azFromHash = () => {
  let id = "";
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch (e) {}
  const el = id && document.getElementById(id);
  const sec = el && el.closest("main > section.wrap");
  return sec ? azOf(sec) : "hero";
};
/* the section the reader is looking at right now (used when switching INTO Azure from a long-scroll theme) */
const azFromScroll = () => {
  let cur = null;
  azSecs().forEach((sec) => {
    if (sec.getBoundingClientRect().top <= innerHeight * 0.4) cur = sec;
  });
  return cur ? azOf(cur) : "hero";
};
const azApply = () => {
  const on = root.dataset.theme === "azure";
  azSecs().forEach((sec) =>
    sec.classList.toggle("az-off", on && azOf(sec) !== azView),
  );
  root.classList.add("az-ready");
  /* carousels / the nav highlight measure layout, so let them re-measure now that a section is visible */
  requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
};
const azGo = (view, push) => {
  azView = view;
  if (push) history.pushState(null, "", "#" + view);
  azApply();
  scrollTo({ top: 0, behavior: "instant" });
};
document.addEventListener("click", (e) => {
  if (root.dataset.theme !== "azure") return;
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey)
    return;
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  const sec = id && document.getElementById(id);
  if (!sec || !sec.matches("main > section.wrap")) return;
  e.preventDefault();
  azGo(azOf(sec), true);
});
const azSync = () => {
  azView = azFromHash();
  azApply();
};
addEventListener("popstate", azSync);
addEventListener("hashchange", azSync);
{
  let was = root.dataset.theme;
  new MutationObserver(() => {
    const now = root.dataset.theme;
    if (now === was) return;
    const leaving = was === "azure";
    was = now;
    if (now === "azure") azView = azFromScroll();
    azApply();
    if (leaving) {
      /* back to the long page: land on the section that was open */
      const sec = document.getElementById(azView);
      if (sec) sec.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (now === "azure") scrollTo({ top: 0, behavior: "instant" });
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}
azSync();

/* ---------- Scroll progress + active section in the nav ---------- */
const bar = $("#progress");
const onScroll = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`;
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();
{
  const links = $$(".links > a");
  const secs = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  let ticking = false;
  const spy = () => {
    ticking = false;
    const atEnd =
      innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let cur = null;
    secs.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= innerHeight * 0.4) cur = sec;
    });
    if (atEnd) cur = secs[secs.length - 1];
    /* Azure shows one section at a time (the others are display:none), so the open view decides */
    if (root.dataset.theme === "azure")
      cur = secs.find((sec) => sec.id === azView) || null;
    links.forEach((a) => {
      const on = !!cur && a.getAttribute("href") === "#" + cur.id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(spy);
      }
    },
    { passive: true },
  );
  addEventListener("resize", spy);
  spy();
}

/* ---------- Playable game: HAND PLATFORMER ----------
   The game lives in play/hand-platformer/ (same origin) and opens in an overlay. It talks to this page with postMessage:
   level / over / win / saved / escape. Scores and the leaderboard are shared through localStorage (same origin),
   so the card above always shows the latest results, even from another tab. Nothing loads until the first click. */
const GAME_URL = "play/hand-platformer/index.html?embed=1";
const gm = $("#game-modal"),
  gmFrame = $("#gm-frame"),
  gmStage = $("#gm-stage"),
  gmLive = $("#gm-live");
const gmLoad = $("#gm-loading"),
  gmClose = $("#gm-close"),
  gmFull = $("#gm-full");
const gmBackground = () => $$("nav, main, footer, #top");
let gmOpener = null;

function readGame() {
  try {
    const lb = JSON.parse(localStorage.getItem("hcp_lb"));
    return {
      best: +localStorage.getItem("hcp_best") || 0,
      lb: Array.isArray(lb) ? lb : [],
    };
  } catch (e) {
    return { best: 0, lb: [] };
  }
}
function renderBoard() {
  const { best, lb } = readGame();
  $$("[data-game-best]").forEach((el) => {
    el.textContent = best;
  });
  $$("[data-game-chip]").forEach((el) => {
    el.hidden = !best;
  });
  const list = $("#gm-lb");
  list.replaceChildren(
    ...lb.slice(0, 5).map((r) => {
      const li = document.createElement("li"),
        name = document.createElement("span"),
        pts = document.createElement("b");
      name.textContent = String(r.n ?? "Player").slice(0, 12);
      pts.textContent = +r.s || 0;
      li.append(name, pts);
      return li;
    }),
  );
  $("#gm-none").hidden = lb.length > 0;
}

function openGame(from) {
  if (!gm.hidden) return;
  gmOpener = from || document.activeElement;
  gmLive.textContent = "";
  gmLoad.hidden = false;
  gm.hidden = false;
  document.body.classList.add("game-open");
  gmBackground().forEach((el) => {
    el.inert = true;
  });
  gmFull.hidden = !document.fullscreenEnabled;
  gmFrame.src = GAME_URL; // the game (and MediaPipe) only download now
  gmClose.focus();
}
function closeGame() {
  if (gm.hidden) return;
  if (document.fullscreenElement) document.exitFullscreen();
  gm.hidden = true;
  gmFrame.src = "about:blank"; // unloading the frame also switches the camera off
  document.body.classList.remove("game-open");
  gmBackground().forEach((el) => {
    el.inert = false;
  });
  if (gmOpener && gmOpener.focus) gmOpener.focus();
  renderBoard();
}
gmFrame.addEventListener("load", () => {
  if (gm.hidden || gmFrame.getAttribute("src") !== GAME_URL) return;
  gmLoad.hidden = true;
  gmFrame.focus();
  try {
    gmFrame.contentWindow.focus();
  } catch (e) {}
});
$$("[data-play]").forEach((b) =>
  b.addEventListener("click", () => openGame(b)),
);
gmClose.addEventListener("click", closeGame);
gmFull.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else gmStage.requestFullscreen?.();
});
gm.addEventListener("click", (e) => {
  if (e.target === gm) closeGame();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !gm.hidden && !document.fullscreenElement)
    closeGame();
});

addEventListener("message", (e) => {
  const m = e.data;
  if (
    e.origin !== location.origin ||
    e.source !== gmFrame.contentWindow ||
    !m ||
    m.src !== "hcp"
  )
    return;
  const t = MSG[lang];
  const toast = (key, type, score) =>
    showIsland({
      type,
      icon: "gamepad",
      title: t[key][0],
      text: `${t[key][1]}${score != null ? ": " + score : ""}`,
      duration: 4200,
    });
  switch (m.type) {
    case "ready":
      gmLoad.hidden = true;
      break;
    case "level":
      gmLive.textContent = `🎮 ${m.level}/${m.of}  ★ ${m.score}`;
      break;
    case "over":
      renderBoard();
      m.score > 0 && m.score >= m.best
        ? toast("gameBest", "success", m.score)
        : toast("gameOver", "error", m.score);
      break;
    case "win":
      renderBoard();
      m.score >= m.best
        ? toast("gameBest", "success", m.score)
        : toast("gameWin", "success", m.score);
      break;
    case "saved":
      renderBoard();
      toast("gameSaved", "success");
      break;
    case "best":
      renderBoard();
      break;
    case "escape":
      closeGame();
      break;
  }
});
addEventListener("storage", (e) => {
  if (e.key === "hcp_best" || e.key === "hcp_lb") renderBoard();
});
renderBoard();
/* share link: https://…/#play opens the game straight away */
if (location.hash === "#play") setTimeout(() => openGame(), 1500);

/* ---------- Arc-lightning hover button (.btn.arc) ----------
   Two jagged bolts leave the top corners and chase the pointer while it hovers the button.
   Touch: a short flash at the tap point. Keyboard focus: bolts aim at the centre. Reduced motion: border glow only. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".btn.arc").forEach((btn) => {
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    btn.prepend(cv);
    const ctx = cv.getContext("2d");
    let w = 0,
      h = 0,
      raf = 0,
      last = 0,
      tx = 0,
      ty = 0,
      on = false,
      color = "#00D4E8",
      core = "#E8FDFF";
    const size = () => {
      const r = btn.getBoundingClientRect(),
        d = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = w * d;
      cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const bolt = (x0, y0, x1, y1, amp) => {
      // midpoint displacement = a jagged line
      let p = [
        [x0, y0],
        [x1, y1],
      ];
      for (let i = 0; i < 5; i++) {
        const n = [p[0]];
        for (let k = 1; k < p.length; k++) {
          const [ax, ay] = p[k - 1],
            [bx, by] = p[k],
            dx = bx - ax,
            dy = by - ay,
            l = Math.hypot(dx, dy) || 1,
            o = (Math.random() - 0.5) * amp;
          n.push(
            [(ax + bx) / 2 - (dy / l) * o, (ay + by) / 2 + (dx / l) * o],
            p[k],
          );
        }
        p = n;
        amp *= 0.55;
      }
      return p;
    };
    const line = (p, lw, a, blur, c) => {
      ctx.beginPath();
      p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.lineJoin = "round";
      ctx.lineWidth = lw;
      ctx.globalAlpha = a;
      ctx.shadowBlur = blur;
      ctx.shadowColor = color;
      ctx.strokeStyle = c;
      ctx.stroke();
    };
    const tick = (t) => {
      if (!on) return;
      raf = requestAnimationFrame(tick);
      if (t - last < 70) return;
      last = t; // ~14 fps flicker reads as electricity
      ctx.clearRect(0, 0, w, h);
      const amp = Math.max(10, Math.min(w, h) * 0.55);
      [
        [3, 3],
        [w - 3, 3],
      ].forEach(([ox, oy]) => {
        const p = bolt(ox, oy, tx, ty, amp);
        line(p, 3, 0.35, 10, color);
        line(p, 1.2, 0.95, 4, core);
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };
    const start = (x, y) => {
      if (reduce) return;
      size();
      color =
        getComputedStyle(btn).getPropertyValue("--accent").trim() || color;
      core =
        document.documentElement.dataset.theme === "crimson"
          ? "#04323a"
          : "#E8FDFF";
      tx = x;
      ty = y;
      on = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      on = false;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    };
    const aim = (e) => {
      const r = btn.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
    };
    btn.addEventListener("pointerenter", (e) => {
      const r = btn.getBoundingClientRect();
      start(e.clientX - r.left, e.clientY - r.top);
    });
    btn.addEventListener("pointermove", aim);
    btn.addEventListener("pointerleave", stop);
    btn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") {
        const r = btn.getBoundingClientRect();
        start(e.clientX - r.left, e.clientY - r.top);
        setTimeout(stop, 380);
      }
    });
    btn.addEventListener("focus", () => {
      if (btn.matches(":focus-visible")) {
        const r = btn.getBoundingClientRect();
        start(r.width / 2, r.height / 2);
      }
    });
    btn.addEventListener("blur", stop);
    btn.addEventListener("click", stop);
  });
})();

/* ---------- CV chooser modal ---------- */
const cvModal = $("#cvModal");
let cvOpener = null;
const cvBackground = () => $$("nav, main, footer, #top");
function openCvModal(from) {
  if (!cvModal.hidden) return;
  cvOpener = from || document.activeElement;
  cvModal.hidden = false;
  document.body.classList.add("game-open"); // same scroll lock as the game overlay
  cvBackground().forEach((el) => {
    el.inert = true;
  });
  $(".cv-option", cvModal).focus();
}
function closeCvModal(restore = true) {
  if (cvModal.hidden) return;
  cvModal.hidden = true;
  document.body.classList.remove("game-open");
  cvBackground().forEach((el) => {
    el.inert = false;
  });
  if (restore && cvOpener && cvOpener.focus) cvOpener.focus();
}
$$(".cv-option", cvModal).forEach((b) =>
  b.addEventListener("click", () => {
    const file = b.dataset.cv;
    closeCvModal(false); // close first so the progress island is visible
    downloadCV(file);
  }),
);
$("#cvm-close").addEventListener("click", () => closeCvModal());
cvModal.addEventListener("click", (e) => {
  if (e.target === cvModal) closeCvModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !cvModal.hidden) closeCvModal();
});

/* skills boards: swipe / drag horizontally, snap to a card, fan reshapes as it scrolls */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".fan-stage").forEach((stage) => {
    const wrap = stage.parentElement;
    const cards = Array.from(stage.querySelectorAll(".fan-card"));
    if (!cards.length) return;

    const mk = (dir) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fan-nav " + dir;
      b.setAttribute("aria-label", dir === "prev" ? "Previous" : "Next");
      b.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
        (dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") +
        '"/></svg>';
      wrap.appendChild(b);
      return b;
    };
    const prev = mk("prev");
    const next = mk("next");

    const centerOf = (c) => c.offsetLeft + c.offsetWidth / 2;
    const target = (i) => centerOf(cards[i]) - stage.clientWidth / 2;
    const nearest = () => {
      const mid = stage.scrollLeft + stage.clientWidth / 2;
      let best = 0, bd = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(centerOf(c) - mid);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    const goTo = (i) =>
      stage.scrollTo({
        left: target(Math.max(0, Math.min(cards.length - 1, i))),
        behavior: reduce ? "auto" : "smooth",
      });

    /* scroll-linked fan: cards tilt, drop and dim with their distance from the centre */
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = stage.scrollLeft + stage.clientWidth / 2;
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
      cards.forEach((c) => {
        let d = (centerOf(c) - mid) / step;
        d = Math.max(-3, Math.min(3, d));
        const a = Math.abs(d);
        c.style.setProperty("--r", (d * 6).toFixed(2) + "deg");
        c.style.setProperty("--y", (0.6 * d * d).toFixed(2) + "em");
        c.style.setProperty("--s", (1.04 - a * 0.05).toFixed(3));
        c.style.setProperty("--o", (1 - a * 0.14).toFixed(3));
        c.style.setProperty("--z", String(30 - Math.round(a * 5)));
      });
      const max = stage.scrollWidth - stage.clientWidth;
      prev.hidden = stage.scrollLeft <= 4;
      next.hidden = stage.scrollLeft >= max - 4;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    stage.addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    prev.addEventListener("click", () => goTo(nearest() - 1));
    next.addEventListener("click", () => goTo(nearest() + 1));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(nearest() + (e.key === "ArrowRight" ? 1 : -1));
      }
    });

    /* mouse drag (touch / trackpad already scroll natively and snap) */
    let down = false, dragging = false, suppress = false;
    let startX = 0, startLeft = 0, startIdx = 0, lastX = 0, lastT = 0, vel = 0;
    stage.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; dragging = false;
      startX = lastX = e.clientX; startLeft = stage.scrollLeft;
      startIdx = nearest(); lastT = performance.now(); vel = 0;
    });
    stage.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 5) {
        dragging = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add("dragging");
      }
      if (!dragging) return;
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      stage.scrollLeft = startLeft - dx;
    });
    const end = () => {
      if (!down) return;
      down = false;
      if (!dragging) return;
      dragging = false;
      suppress = true;
      setTimeout(() => (suppress = false), 60);
      stage.classList.remove("dragging");
      let i = nearest();
      if (Math.abs(vel) > 0.5 && i === startIdx) i += vel < 0 ? 1 : -1;
      goTo(i);
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("click", (e) => {
      if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; }
    }, true);
    stage.addEventListener("dragstart", (e) => e.preventDefault());

    /* start with the middle card centred, so the fan looks balanced */
    stage.classList.add("live");
    stage.scrollLeft = target(Math.floor((cards.length - 1) / 2));
    update();
  });
})();

/* contact profile card: the button fans the social icons out in an arc */
(function () {
  const pc = $("#pc");
  if (!pc) return;
  const btn = $(".pc-toggle", pc);
  const set = (open) => {
    pc.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Hide social links" : "Show social links");
  };
  btn.addEventListener("click", () => set(!pc.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (pc.classList.contains("open") && !e.target.closest("#pc")) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pc.classList.contains("open")) {
      set(false);
      btn.focus();
    }
  });
})();


/* ---------- Planet launch intro: full intro once per session, instant fade on later loads / reduced motion ---------- */
(() => {
  const L = $("#loader");
  if (!L) return;
  const W = $("#li-word"), F = $("#li-fill"), P = $("#li-pct"), S = $("#li-status"),
    stars = $("#li-stars"), scene = $("#li-scene");
  let gone = false, raf = 0;
  const DUR = 2600;
  const hide = (quick) => {
    if (gone) return;
    gone = true;
    cancelAnimationFrame(raf);
    if (quick) L.classList.add("quick");
    L.classList.add("done");
    setTimeout(() => L.remove(), quick ? 50 : 1300);
  };
  let seen = false;
  try { seen = sessionStorage.getItem("intro-seen") === "1"; sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
  const noFx = document.documentElement.dataset.fx === "off";
  if (seen || noFx) {
    const quickGo = () => setTimeout(() => hide(true), Math.max(0, 350 - performance.now()));
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", quickGo, { once: true });
    else quickGo();
    return;
  }
  const letters = (t, cls) => {
    W.className = "li-word" + (cls ? " " + cls : "");
    W.innerHTML = "";
    [...t].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "li-letter";
      s.textContent = c;
      s.style.animationDelay = (cls ? i * 0.06 : i * 0.1) + "s";
      W.appendChild(s);
    });
  };
  for (let i = 0; i < 16; i++) {
    const d = document.createElement("div"), z = 3 + Math.random() * 6;
    d.className = "li-star";
    d.style.cssText = `left:${6 + Math.random() * 88}%;top:${8 + Math.random() * 70}%;width:${z}px;height:${z}px;animation-delay:${Math.random() * 3}s`;
    stars.appendChild(d);
  }
  L.addEventListener("mousemove", (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    scene.style.transform = `translate(${x * 14}px,${y * 10}px)`;
    stars.style.transform = `translate(${x * -26}px,${y * -18}px)`;
  });
  $("#li-skip").addEventListener("click", () => hide(false));
  const avatarReady = new Promise((res) => {
    const av = $(".avatar img");
    if (!av || av.complete) return res();
    av.addEventListener("load", res, { once: true });
    av.addEventListener("error", res, { once: true });
    setTimeout(res, 2000); // never wait forever on slow connections
  });
  const finish = () => {
    if (gone) return;
    F.style.width = "100%"; P.textContent = "100%"; S.textContent = "Ready";
    letters("WELCOME", "ready");
    setTimeout(() => hide(false), 1100);
  };
  letters("LAUNCHING");
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min((now - t0) / DUR, 1),
      e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
      v = Math.round(e * (p < 1 ? 99 : 100));
    F.style.width = v + "%";
    P.textContent = v + "%";
    S.textContent = v < 35 ? "Initializing" : v < 75 ? "Loading assets" : "Almost there";
    if (p < 1) raf = requestAnimationFrame(tick);
    else avatarReady.then(finish);
  };
  raf = requestAnimationFrame(tick);
})();

/* ---------- Featured projects carousel + "View all projects" ----------
   The four projects with previews sit in a scroll-snap carousel (a 2x2 grid on desktop).
   The other three stay hidden until the button is pressed, so nothing is ever shown twice. */
(() => {
  const track = $("#feat-track"),
    dotsBox = $("#feat-dots"),
    prev = $("#feat-prev"),
    next = $("#feat-next");
  if (track && dotsBox && prev && next) {
    const cards = $$(".feat-card", track);
    let cur = 0,
      ticking = false;
    const dots = cards.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "feat-dot";
      b.setAttribute("aria-label", `Project ${i + 1} of ${cards.length}`);
      b.addEventListener("click", () => go(i));
      return b;
    });
    dotsBox.replaceChildren(...dots);
    const paint = () => {
      dots.forEach((d, i) => d.setAttribute("aria-current", String(i === cur)));
      prev.disabled = cur === 0;
      next.disabled = cur === cards.length - 1;
    };
    // distance from a card's start edge to the track's start edge (works in LTR and RTL)
    const gap = (c) => {
      const t = track.getBoundingClientRect(),
        r = c.getBoundingClientRect();
      return root.dir === "rtl" ? r.right - t.right : r.left - t.left;
    };
    function go(i) {
      cur = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollBy({
        left: gap(cards[cur]),
        behavior: reduceMotion ? "auto" : "smooth",
      });
      paint();
    }
    track.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          let best = 0,
            bd = Infinity;
          cards.forEach((c, i) => {
            const d = Math.abs(gap(c));
            if (d < bd) {
              bd = d;
              best = i;
            }
          });
          if (best !== cur) {
            cur = best;
            paint();
          }
        });
      },
      { passive: true },
    );
    prev.addEventListener("click", () => go(cur - 1));
    next.addEventListener("click", () => go(cur + 1));
    paint();
  }

  const moreBtn = $("#more-btn"),
    more = $("#more-projects");
  if (moreBtn && more) {
    moreBtn.addEventListener("click", () => {
      const open = more.hidden; // currently hidden => this click opens it
      more.hidden = !open;
      moreBtn.setAttribute("aria-expanded", String(open));
      $(".t-all", moreBtn).hidden = open;
      $(".t-less", moreBtn).hidden = !open;
    });
  }
})();

/* ---------- Single-open projects, copy credential ID ---------- */
const projDetails = $$("#more-projects > details");
projDetails.forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open) projDetails.forEach((o) => o !== d && (o.open = false));
  }),
);
$$(".copy-id").forEach((b) => {
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
    } catch (e) {
      const t = document.createElement("textarea");
      t.value = b.dataset.copy;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); } catch (e2) {}
      t.remove();
    }
    const prev = b.innerHTML;
    b.classList.add("done");
    b.textContent = "✓";
    setTimeout(() => {
      b.classList.remove("done");
      b.innerHTML = prev;
    }, 1400);
  });
});


/* ---------- Project cards: cursor spotlight (fine pointers only; CSS reads --mx / --my) ---------- */
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  $$(".feat-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
})();

/* ---------- Animations switch (stored as "fx"; follows the system reduced-motion setting on the first visit) ---------- */
(() => {
  const input = document.getElementById("fx-toggle");
  if (!input) return;
  const root = document.documentElement;
  input.checked = root.dataset.fx !== "off";
  input.addEventListener("change", () => {
    root.dataset.fx = input.checked ? "on" : "off";
    try { localStorage.setItem("fx", root.dataset.fx); } catch (err) {}
  });
})();
