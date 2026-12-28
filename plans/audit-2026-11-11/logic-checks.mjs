import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');

function element(extra = {}) {
  const classes = new Set();
  return {
    hidden: false, attrs: {}, handlers: {}, style: {},
    classList: {
      contains(k) { return classes.has(k); },
      toggle(k, value) { value ? classes.add(k) : classes.delete(k); },
    },
    addEventListener(k, fn) { (this.handlers[k] ||= []).push(fn); },
    setAttribute(k, v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; },
    toggleAttribute(k, on) { on ? this.attrs[k] = '' : delete this.attrs[k]; },
    getClientRects() { return [{}]; },
    focus() {}, contains() { return false; }, matches() { return false; },
    ...extra,
  };
}

function setup({ mobile = false, form = null, withSlider = false } = {}) {
  const document = element({ hidden: false, body: element({ dataset: { page: 'audit' } }) });
  const media = { matches: false, addEventListener() {} };
  const timers = new Map(); let timerID = 0;
  const videos = Array.from({ length: 3 }, () => element({
    paused: true, ended: false, controls: true,
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; },
  }));
  let focusableSelector = '';
  const focusables = [element(), element(), element()];
  const menu = element({ hidden: true, querySelectorAll(selector) {
    if (selector === '.mega-media__video') return videos;
    focusableSelector = selector; return focusables;
  } });
  let focusInside = false;
  menu.contains = () => focusInside;
  const button = element(); const mobileButton = element(); const header = element();
  const slides = Array.from({ length: 3 }, () => element());
  const dots = Array.from({ length: 3 }, (_, i) => element({ dataset: { slideTo: String(i) } }));
  const slider = element({
    querySelectorAll(s) { return s === '.hero-slide' ? slides : s === '[data-slide-to]' ? dots : []; },
  });
  const selectors = {
    '#mega-menu': menu, '[data-header]': header, '.header-inner': element(),
    '.nav-link--menu': button, '.nav-toggle': mobileButton,
    main: element(), '.site-footer': element(), '[data-mega-close]': element(),
    '[data-reservation-form]': form, '[data-slider]': withSlider ? slider : null,
  };
  document.querySelector = s => selectors[s] ?? null;
  document.querySelectorAll = s => s === '[data-mega-toggle]' ? [button, mobileButton] : [];
  const opened = [];
  const window = element({
    matchMedia(query) {
      return query.includes('prefers-reduced-motion') ? media : { matches: query.includes('max-width') ? mobile : !mobile };
    },
    setTimeout(fn) { timers.set(++timerID, fn); return timerID; },
    clearTimeout(id) { timers.delete(id); },
    open(url) { opened.push(url); return null; },
  });
  const context = vm.createContext({ document, window, Date, Intl, Number, String, Array, encodeURIComponent });
  vm.runInContext(source, context);
  function fire(target, type, event = {}) { target.handlers[type]?.forEach(fn => fn(event)); }
  return { context, window, document, menu, button, header, videos, media, timers, fire, focusables,
    selector: () => focusableSelector, opened, slider, dots, slides,
    setFocusInside(value) { focusInside = value; } };
}

const desktop = setup();
desktop.fire(desktop.button, 'pointerenter', { pointerType: 'mouse' });
assert.equal(desktop.menu.hidden, false);
assert(desktop.menu.classList.contains('has-entry-motion'));
assert(desktop.videos.every(v => !v.paused));
desktop.fire(desktop.button, 'click');
assert.equal(desktop.menu.hidden, false, 'click setelah hover tidak boleh menutup menu');
desktop.fire(desktop.button, 'click');
assert.equal(desktop.menu.hidden, true, 'klik kedua setelah hover menutup menu');
const clickOpen = setup();
clickOpen.fire(clickOpen.button, 'click');
assert.equal(clickOpen.menu.hidden, false, 'klik saat tertutup tetap membuka menu');
assert(!clickOpen.menu.classList.contains('has-entry-motion'));
console.log('PASS logic: klik setelah hover tidak menutup Menu; klik kedua menutup; klik saat tertutup membuka. Feel hover belum diuji di browser.');

const playback = setup();
vm.runInContext('setMegaOpen(true)', playback.context);
assert(playback.videos.every(v => !v.paused));
playback.document.hidden = true;
playback.fire(playback.document, 'visibilitychange');
assert(playback.videos.every(v => v.paused));
playback.document.hidden = false;
playback.media.matches = true;
vm.runInContext('syncMenuVideo()', playback.context);
assert(playback.videos.every(v => v.paused));
console.log('PASS logic: all videos play on open, pause on hidden tab, respect reduced motion. Native looping NOT tested.');

const keyboard = setup({ mobile: true });
vm.runInContext('setMegaOpen(true)', keyboard.context);
keyboard.document.activeElement = keyboard.focusables.at(-1);
let prevented = false;
keyboard.fire(keyboard.document, 'keydown', { key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } });
assert(prevented);
const appSource = source;
assert(!appSource.includes('video.controls'), 'JS tidak boleh menambahkan controls ke video');
assert(!appSource.includes('video[controls]'), 'selector focusable tidak perlu mencakup video tanpa controls');
const homeHtml = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
assert(!/mega-media__video[^>]*\scontrols/.test(homeHtml), 'video mega menu harus polos tanpa controls');
console.log('PASS logic: Tab menu HP tetap membungkus; video polos tanpa controls (keputusan pemilik), tidak ada media focusable yang tertinggal.');

const mouseFocus = setup();
vm.runInContext('setMegaOpen(true)', mouseFocus.context);
mouseFocus.document.activeElement = mouseFocus.focusables[0];
mouseFocus.setFocusInside(true);
mouseFocus.fire(mouseFocus.header, 'pointerleave', { pointerType: 'mouse' });
[...mouseFocus.timers.values()].forEach(fn => fn());
assert.equal(mouseFocus.menu.hidden, false, 'menu tetap terbuka saat fokus keyboard masih di dalam panel');
mouseFocus.setFocusInside(false);
[...mouseFocus.timers.values()].forEach(fn => fn());
assert.equal(mouseFocus.menu.hidden, true, 'menu tertutup setelah fokus dan mouse keluar');

const focusOut = setup();
vm.runInContext('setMegaOpen(true)', focusOut.context);
focusOut.fire(focusOut.button, 'pointerenter', { pointerType: 'mouse' });
const outside = element();
focusOut.fire(focusOut.menu, 'focusout', { relatedTarget: outside });
assert.equal(focusOut.menu.hidden, true, 'focusout ke luar header menutup menu yang dibuka hover');
const clickPinned = setup();
clickPinned.fire(clickPinned.button, 'click');
clickPinned.fire(clickPinned.menu, 'focusout', { relatedTarget: outside });
assert.equal(clickPinned.menu.hidden, false, 'menu yang dibuka lewat klik tidak ditutup focusout');
console.log('PASS logic: pointerleave menghormati fokus di dalam panel; focusout konsisten dengan hover, tidak mengganggu menu yang dibuka klik.');

function field(value = '') {
  return { value, message: '', setCustomValidity(value) { this.message = value; } };
}
const inputs = { name: field(), date: field(), time: field(), guests: field(), notes: field() };
const status = { textContent: '' }; const fallback = element(); const submit = element({ disabled: false });
const form = element({
  elements: { namedItem(name) { return inputs[name]; } },
  querySelector(s) { return s === '[data-reservation-status]' ? status : s === '[data-reservation-fallback]' ? fallback : submit; },
  reportValidity() { return ['name','date','time','guests'].every(k => inputs[k].value && !inputs[k].message); },
});
const reservation = setup({ form });
function input() { reservation.fire(form, 'input'); }
inputs.name.value = '   '; input(); assert(inputs.name.message);
inputs.name.value = 'Tes & Keluarga';
inputs.date.value = '2000-01-01'; inputs.time.value = '18:30'; input(); assert(inputs.date.message);
inputs.date.value = '2030-12-01';
for (const value of ['0', '-1', '1.5', '9007199254740992']) {
  inputs.guests.value = value; input(); assert(inputs.guests.message);
}
inputs.guests.value = '4'; inputs.notes.value = 'Kursi roda & dekat pintu'; input();
let order = { items: [], count: 0, total: 0 };
reservation.window.nawasenaCart = { getOrder: () => order };
reservation.fire(form, 'submit', { preventDefault() {} });
assert.equal(reservation.opened.length, 0);
assert.equal(submit.disabled, true);
assert(status.textContent.includes('minimal 1 produk'));
assert.equal(fallback.hidden, true);
order = {
  items: [{ name: 'Matcha Latte', price: 18000, quantity: 1, subtotal: 18000 }],
  count: 1,
  total: 18000,
};
reservation.fire(form, 'submit', { preventDefault() {} });
assert.equal(reservation.opened.length, 1);
const url = new URL(reservation.opened[0]);
assert.equal(url.pathname, '/6289530535389');
const message = url.searchParams.get('text');
assert(message.includes('Tes & Keluarga'));
assert(message.includes('4 orang'));
assert(message.includes('18:30'));
assert(message.includes('Kursi roda & dekat pintu'));
assert(message.includes('Matcha Latte × 1'));
assert(message.includes('Total pesanan: Rp18.000'));
assert.equal(fallback.hidden, false);
assert.equal(submit.disabled, false);
input(); assert.equal(fallback.hidden, true);
order = { items: [], count: 0, total: 0 };
reservation.fire(form, 'submit', { preventDefault() {} });
assert.equal(reservation.opened.length, 1);
assert.equal(submit.disabled, true);
assert.equal(fallback.hidden, true);
console.log('PASS logic: blank name, past date, invalid guest counts; minimum one product; WhatsApp encoding/number/fields; fallback reset. No browser or WhatsApp request.');

const carousel = setup({ withSlider: true });
carousel.fire(carousel.dots[2], 'click');
assert(carousel.slides[2].classList.contains('is-active'));
assert.equal(carousel.slides[2].attrs['aria-hidden'], 'false');
assert.equal(carousel.slides[0].attrs['aria-hidden'], 'true');
assert.equal(carousel.dots[2].attrs['aria-current'], 'true');
[...carousel.timers.values()][0]();
assert(carousel.slides[0].classList.contains('is-active'));
assert(!carousel.slides[2].classList.contains('is-active'));
carousel.fire(carousel.dots[1], 'click', { detail: 0 });
assert(carousel.slider.classList.contains('is-keyboard-navigation'));
carousel.fire(carousel.dots[2], 'click', { detail: 1 });
assert(!carousel.slider.classList.contains('is-keyboard-navigation'));
console.log('PASS logic: carousel dot 3 selects slide 3; automatic advance wraps to slide 1. No rendered motion test.');
