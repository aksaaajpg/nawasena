const megaMenu = document.querySelector("#mega-menu");
const megaToggles = document.querySelectorAll("[data-mega-toggle]");
const megaClose = document.querySelector("[data-mega-close]");
const siteHeader = document.querySelector("[data-header]");
const headerInner = document.querySelector(".header-inner");
const menuButton = document.querySelector(".nav-link--menu");
const mobileToggle = document.querySelector(".nav-toggle");
const pageMain = document.querySelector("main");
const pageFooter = document.querySelector(".site-footer");

const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

function focusMenuTrigger() {
  (isMobile() ? mobileToggle : menuButton)?.focus();
}

function getFocusable(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((element) => element.getClientRects().length > 0);
}

function setMegaOpen(open) {
  if (!megaMenu) return;

  megaMenu.hidden = !open;
  megaMenu.classList.toggle("is-open", open);
  document.body.classList.toggle("no-scroll", open);

  megaToggles.forEach((toggle) => {
    toggle.setAttribute("aria-expanded", String(open));
  });

  mobileToggle?.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");

  if (isMobile() && open) {
    pageMain?.setAttribute("inert", "");
    pageFooter?.setAttribute("inert", "");
    headerInner?.setAttribute("inert", "");
    megaMenu.setAttribute("role", "dialog");
    megaMenu.setAttribute("aria-modal", "true");
    megaMenu.setAttribute("aria-label", "Menu navigasi");
    megaClose?.focus();
  } else {
    pageMain?.removeAttribute("inert");
    pageFooter?.removeAttribute("inert");
    headerInner?.removeAttribute("inert");
    megaMenu.removeAttribute("role");
    megaMenu.removeAttribute("aria-modal");
    megaMenu.removeAttribute("aria-label");
  }
}

megaToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    setMegaOpen(megaMenu.hidden);
  });
});

megaClose?.addEventListener("click", () => {
  setMegaOpen(false);
  focusMenuTrigger();
});

document.addEventListener("keydown", (event) => {
  if (!megaMenu || megaMenu.hidden) return;

  if (event.key === "Escape") {
    setMegaOpen(false);
    focusMenuTrigger();
    return;
  }

  if (event.key !== "Tab" || !isMobile()) return;

  const focusable = getFocusable(megaMenu);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (!megaMenu.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener("resize", () => {
  if (!isMobile() && megaMenu && !megaMenu.hidden) {
    const restoreFocus = megaMenu.contains(document.activeElement);
    setMegaOpen(false);
    if (restoreFocus) menuButton?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!megaMenu || megaMenu.hidden) return;
  if (event.target.closest("#mega-menu")) return;
  if (event.target.closest("[data-mega-toggle]")) return;
  setMegaOpen(false);
});

const canHover = window.matchMedia("(hover: hover) and (min-width: 801px)").matches;

if (canHover && menuButton && siteHeader && megaMenu) {
  let closeTimer;

  menuButton.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer);
    setMegaOpen(true);
  });

  megaMenu.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer);
  });

  siteHeader.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    closeTimer = window.setTimeout(() => setMegaOpen(false), 140);
  });
}

if (document.body.dataset.page === "beranda" && siteHeader) {
  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

const slider = document.querySelector("[data-slider]");

if (slider) {
  const track = slider.querySelector("[data-slider-track]");
  const slides = Array.from(slider.querySelectorAll(".hero-slide"));
  const dots = Array.from(slider.querySelectorAll("[data-slide-to]"));
  const currentLabel = slider.querySelector("[data-slider-current]");
  const prevButton = slider.querySelector("[data-slider-prev]");
  const nextButton = slider.querySelector("[data-slider-next]");
  const pauseButton = slider.querySelector("[data-slider-pause]");
  const videos = Array.from(slider.querySelectorAll("video"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const delay = 6000;

  let index = 0;
  let timer = null;
  let userPaused = false;
  let focused = false;
  let startX = 0;
  let startY = 0;

  function playActiveVideo() {
    if (reduceMotion.matches) {
      videos.forEach((video) => video.pause());
      return;
    }

    videos.forEach((video, i) => {
      if (i === index && !userPaused) {
        const playback = video.play();
        if (playback) playback.catch(() => {});
      } else {
        video.pause();
      }
    });
  }

  function update() {
    if (track) track.style.transform = `translateX(-${index * 100}%)`;

    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.toggleAttribute("inert", !active);
    });

    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    if (currentLabel) currentLabel.textContent = String(index + 1);
    playActiveVideo();
  }

  function stopTimer() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startTimer(force = false) {
    stopTimer();
    if (userPaused || document.hidden || reduceMotion.matches) return;
    if (!force && focused) return;

    timer = window.setInterval(() => {
      index = (index + 1) % slides.length;
      update();
    }, delay);
  }

  function goTo(next, { user = false } = {}) {
    index = (next + slides.length) % slides.length;
    update();
    if (user) startTimer(true);
  }

  function setPaused(paused) {
    userPaused = paused;
    pauseButton?.classList.toggle("is-paused", userPaused);
    pauseButton?.setAttribute("aria-pressed", String(userPaused));
    pauseButton?.setAttribute("aria-label", userPaused ? "Putar slideshow" : "Jeda slideshow");

    if (userPaused) {
      stopTimer();
      videos.forEach((video) => video.pause());
    } else {
      update();
      startTimer(true);
    }
  }

  prevButton?.addEventListener("click", () => goTo(index - 1, { user: true }));
  nextButton?.addEventListener("click", () => goTo(index + 1, { user: true }));
  dots.forEach((dot) => {
    dot.addEventListener("click", () => goTo(Number(dot.dataset.slideTo), { user: true }));
  });

  pauseButton?.addEventListener("click", () => {
    setPaused(!userPaused);
  });

  slider.addEventListener("focusin", () => {
    focused = true;
    stopTimer();
  });

  slider.addEventListener("focusout", (event) => {
    if (!slider.contains(event.relatedTarget)) {
      focused = false;
      startTimer();
    }
  });

  slider.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    if (event.target.closest("a, button")) return;
    startX = event.clientX;
    startY = event.clientY;
  });

  slider.addEventListener("pointerup", (event) => {
    if (event.pointerType === "mouse") return;
    if (event.target.closest("a, button")) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      goTo(index + (dx < 0 ? 1 : -1), { user: true });
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopTimer();
      videos.forEach((video) => video.pause());
    } else {
      update();
      startTimer();
    }
  });

  reduceMotion.addEventListener?.("change", () => {
    if (reduceMotion.matches) {
      stopTimer();
      videos.forEach((video) => video.pause());
      pauseButton?.setAttribute("hidden", "");
    } else {
      pauseButton?.removeAttribute("hidden");
      update();
      startTimer();
    }
  });

  update();

  if (reduceMotion.matches) {
    pauseButton?.setAttribute("hidden", "");
  } else {
    startTimer();
  }
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
