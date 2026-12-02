/* Pramish Sharma — portfolio interactions.
   Content lives in the HTML; this file only adds motion, depth and helpers. */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ */
  /* Year                                                               */
  /* ------------------------------------------------------------------ */
  const year = document.querySelector("#current-year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------ */
  /* Theme                                                              */
  /* ------------------------------------------------------------------ */
  const themeButton = document.querySelector(".theme-toggle");

  try {
    const savedTheme = localStorage.getItem("pramish-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      root.dataset.theme = savedTheme;
    }
  } catch {
    root.dataset.theme = "dark";
  }

  function updateThemeButton() {
    const isLight = root.dataset.theme === "light";
    themeButton?.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
    themeButton?.setAttribute("title", `Switch to ${isLight ? "dark" : "light"} theme`);
  }

  updateThemeButton();

  themeButton?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = nextTheme;
    updateThemeButton();
    try {
      localStorage.setItem("pramish-theme", nextTheme);
    } catch {
      // The theme still works when browser storage is unavailable.
    }
  });

  /* ------------------------------------------------------------------ */
  /* Mobile menu                                                        */
  /* ------------------------------------------------------------------ */
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#site-menu");

  function closeMenu() {
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation menu");
    menu?.classList.remove("is-open");
  }

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    menu?.classList.toggle("is-open", !isOpen);
  });

  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  /* ------------------------------------------------------------------ */
  /* Scroll reveal (staggered)                                          */
  /* ------------------------------------------------------------------ */
  const revealTargets = Array.from(document.querySelectorAll("[data-reveal]"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* 3D tilt + pointer spotlight                                       */
  /* ------------------------------------------------------------------ */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      let frame = 0;
      let targetX = 0;
      let targetY = 0;
      let posX = 50;
      let posY = 50;

      const applyTilt = () => {
        frame = 0;
        card.style.transform =
          `perspective(900px) rotateX(${targetY.toFixed(2)}deg) rotateY(${targetX.toFixed(2)}deg)`;
        card.style.setProperty("--mx", `${posX.toFixed(2)}%`);
        card.style.setProperty("--my", `${posY.toFixed(2)}%`);
      };

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const max = 6;

        targetX = (px - 0.5) * 2 * max;
        targetY = (0.5 - py) * 2 * max;
        posX = px * 100;
        posY = py * 100;

        card.classList.add("is-tilting");
        if (!frame) {
          frame = window.requestAnimationFrame(applyTilt);
        }
      });

      card.addEventListener("pointerleave", () => {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        card.classList.remove("is-tilting");
        card.style.transform = "";
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
      });
    });

    /* Cursor spotlight */
    const cursorGlow = document.querySelector(".cursor-glow");
    if (cursorGlow) {
      let pointerX = 0;
      let pointerY = 0;
      let glowX = 0;
      let glowY = 0;
      let hasPointer = false;

      const glowLoop = () => {
        glowX += (pointerX - glowX) * 0.18;
        glowY += (pointerY - glowY) * 0.18;
        cursorGlow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
        window.requestAnimationFrame(glowLoop);
      };

      window.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!hasPointer) {
          hasPointer = true;
          glowX = pointerX;
          glowY = pointerY;
          cursorGlow.classList.add("is-on");
        }
      }, { passive: true });

      document.addEventListener("mouseleave", () => cursorGlow.classList.remove("is-on"));
      document.addEventListener("mouseenter", () => {
        if (hasPointer) cursorGlow.classList.add("is-on");
      });

      window.requestAnimationFrame(glowLoop);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Scroll-driven UI: progress, header state, nav, back-to-top          */
  /* ------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress span");
  const toTop = document.querySelector(".to-top");

  const navLinks = Array.from(document.querySelectorAll(".nav-menu > a[href^='#']"));
  const navSections = navLinks
    .map((link) => ({ link, section: document.getElementById(link.getAttribute("href").slice(1)) }))
    .filter((item) => item.section);

  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));

  let ticking = false;

  function updateActiveNav() {
    if (!navSections.length) return;
    const probe = window.innerHeight * 0.32;
    let active = null;

    navSections.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= probe) {
        active = item.link;
      }
    });

    if (active && !active.classList.contains("is-active")) {
      navLinks.forEach((link) => link.classList.remove("is-active"));
      active.classList.add("is-active");
    }
  }

  function updateParallax(y) {
    if (reduceMotion) return;
    parallaxEls.forEach((el) => {
      const factor = parseFloat(el.getAttribute("data-parallax")) || 0;
      el.style.setProperty("--py", `${(y * factor).toFixed(2)}px`);
    });
  }

  function onScroll() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", y > 16);
    }
    if (toTop) {
      toTop.classList.toggle("is-visible", y > 620);
    }

    updateActiveNav();
    updateParallax(y);
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  onScroll();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
})();
