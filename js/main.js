const megaMenu = document.querySelector("#mega-menu");
const reservationForm = document.querySelector("[data-reservation-form]");

const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const formatRupiah = (amount) => `Rp${rupiahFormatter.format(amount)}`;
const productLabel = (product) => product.variant ? `${product.name} (${product.variant})` : product.name;
const MIN_RESERVATION_PRODUCTS = 1;
const meetsReservationMinimum = (order) => (order?.count ?? 0) >= MIN_RESERVATION_PRODUCTS;

if (reservationForm) {
  const nameInput = reservationForm.elements.namedItem("name");
  const dateInput = reservationForm.elements.namedItem("date");
  const timeInput = reservationForm.elements.namedItem("time");
  const guestsInput = reservationForm.elements.namedItem("guests");
  const status = reservationForm.querySelector("[data-reservation-status]");
  const fallback = reservationForm.querySelector("[data-reservation-fallback]");
  const submitButton = reservationForm.querySelector('[type="submit"]');

  const WIB_FORMATTER = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });

  function nowInWib() {
    const parts = {};
    for (const part of WIB_FORMATTER.formatToParts(new Date())) {
      parts[part.type] = part.value;
    }
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  }

  function validateReservation() {
    const [today, nowTime] = nowInWib().split("T");
    dateInput.min = today;
    nameInput.setCustomValidity(nameInput.value && !nameInput.value.trim() ? "Isi nama pemesan." : "");
    const isPast = dateInput.value < today ||
      (dateInput.value === today && timeInput.value && timeInput.value <= nowTime);
    dateInput.setCustomValidity(dateInput.value && dateInput.value < today ? "Pilih hari ini atau tanggal setelahnya (waktu kedai, WIB)." : "");
    timeInput.setCustomValidity(dateInput.value && timeInput.value && isPast ? "Pilih jam kunjungan yang belum lewat (waktu kedai, WIB)." : "");
    const guests = Number(guestsInput.value);
    guestsInput.setCustomValidity(guestsInput.value && (!Number.isSafeInteger(guests) || guests < 1) ? "Isi jumlah orang dengan bilangan bulat minimal 1." : "");
  }

  validateReservation();
  function resetReservationMessage() {
    fallback.hidden = true;
    fallback.removeAttribute("href");
    status.textContent = "";
  }

  reservationForm.addEventListener("input", () => {
    validateReservation();
    resetReservationMessage();
  });
  document.addEventListener("cartchange", resetReservationMessage);
  reservationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const order = window.nawasenaCart?.getOrder();
    if (!meetsReservationMinimum(order)) {
      resetReservationMessage();
      submitButton.disabled = true;
      status.textContent = `Pilih minimal ${MIN_RESERVATION_PRODUCTS} produk sebelum melanjutkan ke WhatsApp.`;
      return;
    }
    validateReservation();
    if (!reservationForm.reportValidity()) return;

    submitButton.disabled = true;
    status.textContent = "Menyiapkan pesan WhatsApp...";
    try {
      const date = new Date(`${dateInput.value}T12:00:00`);
      const formattedDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(date);
      const notes = reservationForm.elements.namedItem("notes").value.trim();
      const message = [
        "Halo NAWASENA, saya ingin mengajukan reservasi meja.",
        "",
        `Nama: ${nameInput.value.trim()}`,
        `Tanggal: ${formattedDate}`,
        `Jam: ${timeInput.value} WIB`,
        `Jumlah: ${guestsInput.value} orang`,
        "",
        "Pesanan:",
        ...order.items.map((item) => `- ${productLabel(item)} × ${item.quantity} @ ${formatRupiah(item.price)} = ${formatRupiah(item.subtotal)}`),
        `Total pesanan: ${formatRupiah(order.total)}`,
        `Catatan: ${notes || "-"}`,
        "",
        "Mohon konfirmasi ketersediaan meja dan pesanan melalui WhatsApp. Terima kasih."
      ].join("\n");
      const url = `https://wa.me/6289530535389?text=${encodeURIComponent(message)}`;
      fallback.href = url;
      fallback.hidden = false;
      window.open(url, "_blank", "noopener,noreferrer");
      status.textContent = "Kirim pesan di WhatsApp, lalu tunggu konfirmasi kedai. Gunakan tautan di bawah jika WhatsApp belum terbuka.";
    } catch {
      status.textContent = "Pesan belum bisa disiapkan. Coba lagi atau hubungi WhatsApp kedai melalui tautan di samping formulir.";
    } finally {
      submitButton.disabled = !meetsReservationMinimum(window.nawasenaCart?.getOrder());
    }
  });
}

document.querySelectorAll("[data-reservation-link]").forEach((link) => {
  link.addEventListener("click", () => {
    setMegaOpen(false);
    document.querySelector("#reservation-name")?.focus({ preventScroll: true });
  });
});
const megaToggles = document.querySelectorAll("[data-mega-toggle]");
const megaClose = document.querySelector("[data-mega-close]");
const siteHeader = document.querySelector("[data-header]");
const headerInner = document.querySelector(".header-inner");
const menuButton = document.querySelector(".nav-link--menu");
const mobileToggle = document.querySelector(".nav-toggle");
const pageMain = document.querySelector("main");
const pageFooter = document.querySelector(".site-footer");
const menuVideos = Array.from(megaMenu?.querySelectorAll(".mega-media__video") || []);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let pointerPress = null;
const clickPressTimers = new WeakMap();
const clickPressDuration = 120;
const menuNavigationDelay = 240;
let pendingMenuNavigation;
let pendingMegaToggle;

function clearPointerPress() {
  pointerPress?.control.classList.remove("is-pointer-pressed");
  pointerPress = null;
}

document.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0 || reduceMotion.matches) return;
  clearPointerPress();

  const control = event.target.closest("a[href], button, .menu-card");
  if (!control || control.matches(":disabled")) return;

  pointerPress = { control, pointerId: event.pointerId, started: performance.now() };
  control.classList.add("is-pointer-pressed");
}, { passive: true });

document.addEventListener("pointerup", (event) => {
  const press = pointerPress;
  if (press?.pointerId !== event.pointerId) return;

  // Tap singkat tetap mendapat waktu untuk menampilkan feedback tekan.
  window.setTimeout(() => {
    if (pointerPress === press) clearPointerPress();
  }, Math.max(0, 100 - (performance.now() - press.started)));
}, { passive: true });

document.addEventListener("pointercancel", (event) => {
  if (pointerPress?.pointerId === event.pointerId) clearPointerPress();
}, { passive: true });

window.addEventListener("blur", clearPointerPress);

function showClickPress(control) {
  window.clearTimeout(clickPressTimers.get(control));
  control.classList.add("is-click-pressed");
  clickPressTimers.set(control, window.setTimeout(() => {
    control.classList.remove("is-click-pressed");
    clickPressTimers.delete(control);
  }, clickPressDuration));
}

document.addEventListener("click", (event) => {
  window.clearTimeout(pendingMenuNavigation);
  if (!event.target.closest("[data-mega-toggle]")) window.clearTimeout(pendingMegaToggle);
  if (reduceMotion.matches || event.detail === 0 || event.button !== 0) return;

  const control = event.target.closest("a[href], button, .menu-card");
  if (!control || control.matches(":disabled")) return;

  showClickPress(control);
  const card = control.closest(".menu-card");
  if (card && card !== control) showClickPress(card);

  // Beri umpan balik pada tautan kategori sebelum browser mengganti halaman.
  // Klik dengan modifier, unduhan dan tab baru tetap mengikuti perilaku browser.
  if (!control.matches("a[href]") || event.defaultPrevented ||
    event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
    control.hasAttribute("download") || (control.target && control.target !== "_self")) return;
  const destination = new URL(control.href);
  if (destination.origin !== window.location.origin ||
    !/^\/menu\/(?:makanan\/|minuman\/)?$/.test(destination.pathname)) return;

  event.preventDefault();
  pendingMenuNavigation = window.setTimeout(() => {
    window.location.assign(destination.href);
  }, menuNavigationDelay);
});

const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

function syncMenuVideo() {
  if (!megaMenu) return;

  menuVideos.forEach((video) => {
    if (!megaMenu.hidden && !reduceMotion.matches && !document.hidden) {
      if (video.ended) video.currentTime = 0;
      video.play()?.catch((error) => {
        // Browser bisa menolak autoplay atau membatalkan play() saat menu ditutup.
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          console.warn("Video menu tidak dapat diputar.", error);
        }
      });
    } else {
      video.pause();
    }
  });
}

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

let megaOpenedByPointer = false;

function setMegaOpen(open, animate = false) {
  if (!megaMenu) return;
  window.clearTimeout(pendingMegaToggle);

  if (!open) megaOpenedByPointer = false;
  megaMenu.hidden = !open;
  megaMenu.classList.toggle("has-entry-motion", open && animate);
  document.body.classList.toggle("no-scroll", open);

  megaToggles.forEach((toggle) => {
    toggle.setAttribute("aria-expanded", String(open));
  });

  mobileToggle?.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");

  syncMenuVideo();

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

reduceMotion.addEventListener?.("change", syncMenuVideo);
document.addEventListener("visibilitychange", syncMenuVideo);

megaToggles.forEach((toggle) => {
  toggle.addEventListener("click", (event) => {
    if (isMobile() && megaMenu.hidden && event.detail > 0 && !reduceMotion.matches) {
      // Panel mobile menutupi tombol pemicu; tampilkan scale-up dahulu.
      window.clearTimeout(pendingMegaToggle);
      pendingMegaToggle = window.setTimeout(() => {
        setMegaOpen(true, true);
      }, 180);
      return;
    }
    window.clearTimeout(pendingMegaToggle);
    if (!megaMenu.hidden && megaOpenedByPointer) {
      megaOpenedByPointer = false;
    } else {
      setMegaOpen(megaMenu.hidden, event.detail > 0);
    }
    if (event.detail === 0 && !isMobile() && !megaMenu.hidden) {
      megaMenu.querySelector(".mega-link")?.focus();
    }
  });
});

megaClose?.addEventListener("click", () => {
  setMegaOpen(false);
  focusMenuTrigger();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    window.clearTimeout(pendingMegaToggle);
    window.clearTimeout(pendingMenuNavigation);
  }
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

let wasMobile = isMobile();

window.addEventListener("resize", () => {
  const nowMobile = isMobile();
  if (nowMobile === wasMobile) return;
  wasMobile = nowMobile;

  if (megaMenu && !megaMenu.hidden) {
    const restoreFocus = megaMenu.contains(document.activeElement);
    setMegaOpen(false);
    if (restoreFocus) focusMenuTrigger();
  }
});

document.addEventListener("click", (event) => {
  if (!megaMenu || megaMenu.hidden) return;
  if (event.target.closest("#mega-menu")) return;
  if (event.target.closest("[data-mega-toggle]")) return;
  setMegaOpen(false);
});

const canHover = () =>
  window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 801px)").matches;

if (menuButton && siteHeader && megaMenu) {
  let closeTimer;

  menuButton.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !canHover()) return;
    window.clearTimeout(closeTimer);
    setMegaOpen(true, true);
    megaOpenedByPointer = true;
  });

  megaMenu.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !canHover()) return;
    window.clearTimeout(closeTimer);
  });
  siteHeader.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse" || !canHover()) return;
    closeTimer = window.setTimeout(() => {
      // Jangan menutup saat fokus keyboard masih berada di dalam panel.
      // Jeda 220 ms memberi ruang bagi pointer yang melintasi celah
      // tombol-panel tanpa memicu siklus tutup-buka (flicker).
      if (megaMenu.contains(document.activeElement)) return;
      setMegaOpen(false);
    }, 220);
  });

  megaMenu.addEventListener("focusout", (event) => {
    if (!megaOpenedByPointer) return;
    const next = event.relatedTarget;
    if (!next) return;
    if (megaMenu.contains(next) || next.closest?.("[data-mega-toggle]")) return;
    window.clearTimeout(closeTimer);
    setMegaOpen(false);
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
  const slides = Array.from(slider.querySelectorAll(".hero-slide"));
  const dots = Array.from(slider.querySelectorAll("[data-slide-to]"));
  const delay = 5000;

  let index = 0;
  let timer = null;
  let focused = false;
  let swipe = null;

  function update() {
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
  }

  function scheduleSlide() {
    window.clearTimeout(timer);
    timer = document.hidden || reduceMotion.matches || focused
      ? null
      : window.setTimeout(() => goTo(index + 1), delay);
  }

  function goTo(next, fromKeyboard = false) {
    slider.classList.toggle("is-keyboard-navigation", fromKeyboard);
    index = (next + slides.length) % slides.length;
    update();
    scheduleSlide();
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", (event) => goTo(Number(dot.dataset.slideTo), event.detail === 0));
  });

  slider.addEventListener("focusin", (event) => {
    focused = event.target.matches(":focus-visible");
    scheduleSlide();
  });

  slider.addEventListener("focusout", (event) => {
    if (!slider.contains(event.relatedTarget)) {
      focused = false;
      scheduleSlide();
    }
  });

  slider.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    if (event.target.closest("a, button")) return;
    swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });

  slider.addEventListener("pointerup", (event) => {
    if (!swipe || event.pointerId !== swipe.id) return;

    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      goTo(index + (dx < 0 ? 1 : -1));
    }
  });

  slider.addEventListener("pointercancel", () => {
    swipe = null;
  });

  document.addEventListener("visibilitychange", scheduleSlide);
  reduceMotion.addEventListener?.("change", scheduleSlide);
  update();
  scheduleSlide();
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
