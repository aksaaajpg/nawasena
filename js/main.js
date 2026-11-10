const megaMenu = document.querySelector("#mega-menu");
const megaToggles = document.querySelectorAll("[data-mega-toggle]");
const megaClose = document.querySelector("[data-mega-close]");
const siteHeader = document.querySelector("[data-header]");
const menuButton = document.querySelector(".nav-link--menu");
const mobileToggle = document.querySelector(".nav-toggle");
const pageMain = document.querySelector("main");
const pageFooter = document.querySelector(".site-footer");

const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

function focusMenuTrigger() {
  (isMobile() ? mobileToggle : menuButton)?.focus();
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
    megaClose?.focus();
  } else {
    pageMain?.removeAttribute("inert");
    pageFooter?.removeAttribute("inert");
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
  if (event.key === "Escape" && megaMenu && !megaMenu.hidden) {
    setMegaOpen(false);
    focusMenuTrigger();
  }
});

window.addEventListener("resize", () => {
  if (!isMobile() && megaMenu && !megaMenu.hidden) setMegaOpen(false);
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

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
