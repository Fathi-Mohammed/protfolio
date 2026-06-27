/* ============================================================
   Fathi Mohammed — Portfolio · interactions
   ============================================================ */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- build marquee chips ---------- */
  const skills = [
    "React.js", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS / Sass",
    "TailwindCSS", "Ant Design", "Redux", "React Query", "Git", "GitHub",
    "GitLab", "Bitbucket", "Figma", "Adobe XD", "Agile"
  ];
  function fillRow(row, idx) {
    const shift = (idx || 0) * 6;
    const rotated = skills.slice(shift).concat(skills.slice(0, shift));
    const set = rotated.concat(rotated); // duplicate for seamless loop
    row.innerHTML = set.map(s =>
      `<span class="chip"><span class="ci"></span>${s}</span>`
    ).join("");
  }
  $$("[data-row]").forEach((row, i) => fillRow(row, i));

  /* ============================================================
     PRELOADER
     ============================================================ */
  function startSite() {
    document.body.classList.add("loaded");
    // trigger hero name mask reveal + hero content reveal
    const hero = $(".hero");
    if (hero) {
      $$(".mask", hero).forEach((m, i) => {
        setTimeout(() => m.classList.add("in"), 80 + i * 120);
      });
      $$(".reveal", hero).forEach(el => el.classList.add("in"));
    }
    initLenis();
  }

  if (reduce) {
    const pl = $("#preloader");
    if (pl) pl.remove();
    document.body.classList.add("loaded");
    $$("#heroName .mask").forEach(m => m.classList.add("in"));
    initLenis();
  } else {
    const bar = $("#plBar");
    const pct = $("#plPct");
    const pl = $("#preloader");
    let p = 0;
    const tick = () => {
      p += Math.random() * 9 + 3;
      if (p >= 100) p = 100;
      bar.style.width = p + "%";
      pct.textContent = Math.round(p);
      if (p < 100) {
        setTimeout(tick, 90 + Math.random() * 110);
      } else {
        setTimeout(() => {
          pl.classList.add("done");
          startSite();
          setTimeout(() => pl && pl.remove(), 1200);
        }, 320);
      }
    };
    // small delay so the FM letters animate in first
    setTimeout(tick, 500);
  }

  /* ============================================================
     LENIS smooth scroll
     ============================================================ */
  let lenis = null;
  function initLenis() {
    if (reduce || typeof Lenis === "undefined") {
      setupAnchors(null);
      return;
    }
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      lerp: 0.1,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    lenis.on("scroll", onScrollUpdate);
    setupAnchors(lenis);
  }

  function setupAnchors(ln) {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id === "#" || !id) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (ln) ln.scrollTo(target, { offset: 0, duration: 1.3 });
        else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      });
    });
  }

  /* ============================================================
     NAV — scrolled state + active section + sliding pill
     ============================================================ */
  const nav = $("#nav");
  const navLinks = $$("#navLinks [data-nav]");
  const navPill = $("#navPill");
  const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  let activeLink = null;
  const timeline = $("#timeline");
  const tlProgress = $("#tlProgress");

  function movePill(link) {
    if (!link || !navPill) return;
    navPill.style.width = link.offsetWidth + "px";
    navPill.style.transform = `translateX(${link.offsetLeft - 6}px)`;
    navPill.style.opacity = "1";
  }
  function setActive(link) {
    if (link === activeLink) return;
    navLinks.forEach(a => a.classList.remove("active"));
    if (link) { link.classList.add("active"); movePill(link); }
    else if (navPill) navPill.style.opacity = "0";
    activeLink = link;
  }

  function onScrollUpdate() {
    const y = window.scrollY || window.pageYOffset;
    nav.classList.toggle("scrolled", y > 40);

    // active section
    const mid = y + window.innerHeight * 0.35;
    let current = null;
    sections.forEach((sec, i) => {
      if (sec.offsetTop <= mid) current = navLinks[i];
    });
    // hide pill while in hero (above first tracked section)
    if (y < (sections[0]?.offsetTop || 600) - window.innerHeight * 0.4) current = null;
    setActive(current);

    // timeline progress
    updateTimeline(y);
  }
  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  window.addEventListener("resize", () => activeLink && movePill(activeLink));
  onScrollUpdate();

  /* ---------- timeline progress fill ---------- */
  function updateTimeline() {
    if (!timeline || !tlProgress) return;
    const r = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.7;
    const total = r.height + start - vh * 0.3;
    const passed = start - r.top;
    const ratio = Math.max(0, Math.min(1, passed / total));
    tlProgress.style.height = (ratio * r.height) + "px";
  }

  /* ============================================================
     SCROLL REVEALS
     ============================================================ */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        if (en.target.hasAttribute("data-reveal-mask")) {
          en.target.classList.add("in");
        }
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  $$(".reveal, [data-reveal-mask]").forEach(el => io.observe(el));

  /* ============================================================
     COUNT-UP STATS
     ============================================================ */
  const counters = $$(".count");
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const to = parseInt(el.dataset.to, 10);
      const dur = 1500;
      const t0 = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      function step(now) {
        const t = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(ease(t) * to);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = to;
      }
      if (reduce) el.textContent = to;
      else requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  /* ============================================================
     CUSTOM CURSOR + MAGNETIC + TILT  (fine pointer only)
     ============================================================ */
  if (finePointer && !reduce) {
    const dot = $("#cursorDot");
    const ring = $("#cursorRing");
    document.body.classList.add("cursor-active");

    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    }, { passive: true });

    (function ringRaf() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(ringRaf);
    })();

    $$("[data-cursor]").forEach(el => {
      el.addEventListener("mouseenter", () => {
        document.body.classList.add("cursor-hover");
        const label = el.getAttribute("data-cursor-label");
        if (label) { ring.classList.add("label"); ring.setAttribute("data-label", label); }
      });
      el.addEventListener("mouseleave", () => {
        document.body.classList.remove("cursor-hover");
        ring.classList.remove("label");
      });
    });

    /* magnetic */
    $$(".mag").forEach(el => {
      const strength = 0.35;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    /* 3D tilt cards */
    $$("[data-tilt]").forEach(card => {
      const max = 7;
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(0)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
      });
    });
  }

})();
