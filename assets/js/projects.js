/* Projects — editorial index (All / Web / Games / Tools & Apps) and the project overlay.
   • Hovering or tabbing a row swaps the sticky preview panel (desktop only).
   • Clicking a row opens that project in a full-screen <dialog>: the browser handles Esc,
     the focus trap and returning focus to the row, so nothing here re-implements them.
   • The filter hides non-matching rows; if the open preview gets filtered out, the first
     remaining row takes over so the panel is never empty. */
(() => {
  const root = document.getElementById("projects");
  if (!root) return;

  const rows = [...root.querySelectorAll(".idx-row")];
  const btns = [...root.querySelectorAll(".idx-btn")];
  const figs = [...root.querySelectorAll(".idx-fig")];
  const bar = document.getElementById("proj-filter");
  const dialogs = [...document.querySelectorAll("dialog.pj")];

  /* ---------- preview panel ---------- */
  const showFig = (key) => {
    figs.forEach((f) => f.classList.toggle("is-on", f.dataset.fig === key));
    rows.forEach((r) => r.classList.toggle("is-live", r.dataset.key === key));
  };
  btns.forEach((b) => {
    const key = b.dataset.proj;
    b.addEventListener("mouseenter", () => showFig(key));
    b.addEventListener("focus", () => showFig(key));
  });

  /* ---------- filter ---------- */
  let current = "all";
  function apply(f) {
    current = f;
    if (bar) bar.querySelectorAll(".pf").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
    let first = null;
    rows.forEach((r) => {
      const ok = f === "all" || (r.dataset.cat || "").split(" ").includes(f);
      r.classList.toggle("is-out", !ok);
      if (ok && !first) first = r;
      if (ok) {
        r.classList.remove("is-in");
        void r.offsetWidth; // restart the entrance animation
        r.classList.add("is-in");
      }
    });
    if (first) showFig(first.dataset.key);
  }
  if (bar) {
    bar.addEventListener("click", (e) => {
      const b = e.target.closest(".pf");
      if (b && b.dataset.f !== current) apply(b.dataset.f);
    });
  }

  /* ---------- overlay ---------- */
  let opener = null;

  btns.forEach((b) => {
    b.addEventListener("click", () => {
      const d = document.getElementById("pj-" + b.dataset.proj);
      if (!d) return;
      opener = b;
      document.documentElement.classList.add("pj-open");
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", ""); // very old browsers: still show it, Esc won't work
    });
  });

  dialogs.forEach((d) => {
    // click on the backdrop (the dialog element itself, outside the card) closes it
    d.addEventListener("click", (e) => {
      if (e.target === d) d.close();
    });
    const x = d.querySelector("[data-pj-close]");
    if (x) x.addEventListener("click", () => d.close());
    d.addEventListener("close", () => {
      document.documentElement.classList.remove("pj-open");
      if (opener && document.contains(opener)) opener.focus();
      opener = null;
    });
  });
})();

/* ════════ incoming-call gag ════════
   A small call card that slides in once per visit, about six seconds in. The decline button
   slips away from the pointer two or three times with a short Arabic label, then gives up and
   lets itself be clicked, so it can never trap anyone. On touch there is no cursor, so the first
   taps move it instead. Nothing here blocks the page: no scroll lock, no aria-modal, Escape or
   the X closes it, and the phone button bottom-left replays it any time. */
(() => {
  const card = document.getElementById("call");
  if (!card) return;
  const replay = document.querySelector("[data-call-replay]");
  const closeBtn = card.querySelector("[data-call-close]");
  const ansBtn = card.querySelector("[data-call-answer]");
  const decBtn = card.querySelector("[data-call-decline]");
  const label = card.querySelector("[data-call-label]");
  const go = card.querySelector("[data-call-go]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touchOnly = matchMedia("(hover: none)").matches;

  /* the joke lives in Arabic whatever the page language, so it reads the same to everyone */
  const DODGE_LABELS = ["مش دلوقتي", "متأكد؟", "طيب خلاص"];
  const MAX_DODGE = touchOnly ? 2 : 3;

  let dodges = 0;
  let baseLabel = "";
  let open = false;
  let hideTimer = 0;

  function show() {
    clearTimeout(hideTimer);
    clearTimeout(show._t);
    card.hidden = false;
    open = true;
    if (replay) replay.hidden = true;
    requestAnimationFrame(() => card.classList.add("is-on"));
  }

  function hide() {
    open = false;
    card.classList.remove("is-on");
    hideTimer = setTimeout(() => {
      card.hidden = true;
      card.classList.remove("is-answered", "is-tired");
      decBtn.style.transform = "";
      dodges = 0;
      if (label && baseLabel) label.textContent = baseLabel;
      if (replay) replay.hidden = false;
    }, reduce ? 0 : 340);
  }

  function reset() {
    card.classList.remove("is-answered", "is-tired");
    decBtn.style.transform = "";
    dodges = 0;
    if (label && baseLabel) label.textContent = baseLabel;
  }

  function dodge() {
    if (dodges >= MAX_DODGE) return;
    if (!baseLabel && label) baseLabel = label.textContent.trim();
    const r = decBtn.getBoundingClientRect();
    const pad = 8;
    const dx = -(52 + Math.random() * 74);
    const dy = -(8 + Math.random() * 54);
    const nx = Math.min(Math.max(r.left + dx, pad), innerWidth - r.width - pad) - r.left;
    const ny = Math.min(Math.max(r.top + dy, pad), innerHeight - r.height - pad) - r.top;
    decBtn.style.transform = `translate(${Math.round(nx)}px, ${Math.round(ny)}px)`;
    if (label) label.textContent = DODGE_LABELS[Math.min(dodges, DODGE_LABELS.length - 1)];
    card.classList.toggle("is-dodging", dodges > 0);
    dodges += 1;
    if (dodges >= MAX_DODGE) card.classList.add("is-tired");
  }

  /* mouse: the button leaves before the click lands */
  decBtn.addEventListener("pointerenter", (e) => {
    if (reduce || e.pointerType === "touch") return;
    dodge();
  });

  /* touch: a tap moves it, until it is out of moves */
  decBtn.addEventListener("pointerdown", (e) => {
    if (reduce || e.pointerType !== "touch") return;
    if (dodges < MAX_DODGE) {
      e.preventDefault();
      dodge();
    }
  });

  decBtn.addEventListener("click", () => hide());

  ansBtn.addEventListener("click", () => {
    const box = card.querySelector(".call-after");
    if (box) box.hidden = false;
    card.classList.add("is-answered");
    const cta = card.querySelector("[data-call-go]");
    if (cta) setTimeout(() => cta.focus({ preventScroll: true }), 60);
  });

  if (go) go.addEventListener("click", () => hide());
  if (closeBtn) closeBtn.addEventListener("click", () => hide());
  if (replay) {
    replay.addEventListener("click", () => {
      reset();
      show();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) hide();
  });

  /* once per visit, a few seconds in */
  let seen = false;
  try {
    seen = sessionStorage.getItem("call-seen") === "1";
  } catch (err) {}
  if (!seen) {
    show._t = setTimeout(() => {
      show();
      try {
        sessionStorage.setItem("call-seen", "1");
      } catch (err) {}
    }, 6000);
  }
})();
