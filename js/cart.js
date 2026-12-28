(() => {
  const storageKey = "nawasena-cart-v1";
  const products = new Map(menuCatalog.filter((item) => item.available).map((item) => [item.id, item]));
  const rows = new Map();

  // Simpan ID dan jumlah saja. Harga, nama, dan foto selalu mengikuti katalog terbaru.
  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const result = new Map();
      let total = 0;
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return result;
      for (const [id, quantity] of Object.entries(saved)) {
        const product = products.get(id);
        if (!product || !Number.isSafeInteger(quantity) || quantity < 1) continue;
        const subtotal = product.price * quantity;
        if (!Number.isSafeInteger(total + subtotal)) continue;
        result.set(id, quantity);
        total += subtotal;
      }
      return result;
    } catch (error) {
      return error instanceof SyntaxError ? new Map() : null;
    }
  }

  let quantities = readCart() ?? new Map();

  function getOrder() {
    const items = Array.from(quantities, ([id, quantity]) => ({
      ...products.get(id),
      quantity,
      subtotal: products.get(id).price * quantity,
    }));
    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce((sum, item) => sum + item.subtotal, 0),
    };
  }

  window.nawasenaCart = { getOrder };

  const trigger = document.createElement("button");
  trigger.className = "cart-trigger";
  trigger.type = "button";
  trigger.setAttribute("data-cart-open", "");
  trigger.setAttribute("aria-controls", "cart-drawer");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg><span class="cart-trigger__count" aria-hidden="true">0</span>`;
  document.querySelector(".nav-toggle").before(trigger);
  const countBadge = trigger.querySelector(".cart-trigger__count");

  const dialog = document.createElement("dialog");
  dialog.id = "cart-drawer";
  dialog.className = "cart-drawer";
  dialog.setAttribute("aria-labelledby", "cart-heading");
  dialog.innerHTML = `
    <div class="cart-drawer__layout">
      <header class="cart-drawer__header">
        <div><h2 id="cart-heading">Keranjang pesanan</h2><p data-cart-count>0 produk</p></div>
        <button class="cart-icon-button" type="button" data-cart-close aria-label="Tutup keranjang" autofocus>&times;</button>
      </header>
      <div class="cart-drawer__body">
        <div class="cart-empty" data-cart-empty>
          <p>Keranjangmu masih kosong.</p>
          <p>Pilih minimal ${MIN_RESERVATION_PRODUCTS} produk makanan atau minuman untuk melanjutkan reservasi.</p>
          <a class="btn btn--ghost" href="/menu/">Lihat menu</a>
        </div>
        <ul class="cart-list" data-cart-items hidden></ul>
        <p class="cart-drawer__notice visually-hidden" data-cart-notice role="status"></p>
      </div>
      <footer class="cart-drawer__footer">
        <div class="cart-total"><span>Total pesanan</span><strong data-cart-total>Rp0</strong></div>
        <p>Kedai akan mengonfirmasi pesanan dan ketersediaan meja melalui WhatsApp.</p>
        <a class="btn btn--primary" role="link" aria-disabled="true" data-cart-reserve>Lanjut ke Reservasi</a>
      </footer>
    </div>`;
  document.body.append(dialog);

  const list = dialog.querySelector("[data-cart-items]");
  const empty = dialog.querySelector("[data-cart-empty]");
  const closeButton = dialog.querySelector("[data-cart-close]");
  const notice = dialog.querySelector("[data-cart-notice]");
  const summary = document.querySelector("[data-reservation-order]");
  const reserveLink = dialog.querySelector("[data-cart-reserve]");
  const reservationSubmit = reservationForm?.querySelector('[type="submit"]');
  const feedback = document.createElement("div");
  feedback.className = "cart-feedback";
  feedback.setAttribute("role", "status");
  document.body.append(feedback);
  let feedbackTimer;

  function showFeedback(message) {
    window.clearTimeout(feedbackTimer);
    feedback.textContent = message;
    feedback.classList.add("is-visible");
    feedbackTimer = window.setTimeout(() => feedback.classList.remove("is-visible"), 2600);
  }

  function createRow(item) {
    const row = document.createElement("li");
    row.className = "cart-row";
    row.innerHTML = `
      <div class="cart-row__photo"></div>
      <div class="cart-row__details">
        <h3></h3>
        <p class="cart-row__price"></p>
        <div class="cart-row__actions">
          <div class="cart-quantity" role="group">
            <button class="cart-icon-button" type="button" data-step="-1">&minus;</button>
            <span data-quantity></span>
            <button class="cart-icon-button" type="button" data-step="1">+</button>
          </div>
          <button class="cart-text-button" type="button" data-remove>Hapus</button>
        </div>
        <p class="cart-row__subtotal">Subtotal <strong></strong></p>
      </div>`;
    const label = productLabel(item);
    row.querySelector("h3").textContent = label;
    row.querySelector(".cart-row__price").textContent = formatRupiah(item.price) + " / produk";
    const photo = row.querySelector(".cart-row__photo");
    if (item.photo) {
      const image = document.createElement("img");
      image.src = item.photo;
      image.alt = "Foto " + item.name;
      image.decoding = "async";
      photo.append(image);
    } else {
      photo.textContent = "Foto menyusul";
    }
    row.querySelector(".cart-quantity").setAttribute("aria-label", "Jumlah " + label);
    row.querySelectorAll("[data-step]").forEach((button) => {
      const step = Number(button.dataset.step);
      button.setAttribute("aria-label", (step > 0 ? "Tambah jumlah " : "Kurangi jumlah ") + label);
      button.addEventListener("click", () => changeQuantity(item.id, (quantities.get(item.id) || 0) + step));
    });
    const remove = row.querySelector("[data-remove]");
    remove.setAttribute("aria-label", "Hapus " + label);
    remove.addEventListener("click", () => changeQuantity(item.id, 0));
    list.append(row);
    return row;
  }

  function render() {
    const order = getOrder();
    const { items, count, total } = order;
    const canReserve = meetsReservationMinimum(order);
    reserveLink.setAttribute("aria-disabled", String(!canReserve));
    if (canReserve) reserveLink.href = "/#reservasi";
    else reserveLink.removeAttribute("href");
    if (reservationSubmit) reservationSubmit.disabled = !canReserve;
    countBadge.textContent = count > 99 ? "99+" : String(count);
    trigger.setAttribute("aria-label", `Buka keranjang, ${count} produk`);
    dialog.querySelector("[data-cart-count]").textContent = `${count} produk`;
    dialog.querySelector("[data-cart-total]").textContent = formatRupiah(total);
    list.hidden = !items.length;
    empty.hidden = !!items.length;

    for (const [id, row] of rows) {
      if (quantities.has(id)) continue;
      const hadFocus = row.contains(document.activeElement);
      const nextRow = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      rows.delete(id);
      if (hadFocus) (nextRow?.querySelector("[data-step='1']") || closeButton).focus();
    }
    for (const item of items) {
      let row = rows.get(item.id);
      if (!row) {
        row = createRow(item);
        rows.set(item.id, row);
      }
      row.querySelector("[data-quantity]").textContent = String(item.quantity);
      row.querySelector(".cart-row__subtotal strong").textContent = formatRupiah(item.subtotal);
    }

    if (summary) {
      const orderList = summary.querySelector("[data-order-items]");
      summary.hidden = false;
      summary.querySelector("[data-order-empty]").hidden = !!items.length;
      summary.querySelector("[data-order-total]").textContent = formatRupiah(total);
      summary.querySelector("[data-cart-open]").textContent = items.length ? "Ubah pesanan" : "Lihat keranjang";
      orderList.hidden = !items.length;
      orderList.replaceChildren(...items.map((item) => {
        const line = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = `${productLabel(item)} × ${item.quantity}`;
        const subtotal = document.createElement("strong");
        subtotal.textContent = formatRupiah(item.subtotal);
        line.append(name, subtotal);
        return line;
      }));
    }
  }

  function changeQuantity(id, quantity) {
    const product = products.get(id);
    if (!product) return;
    const previous = quantities.get(id) || 0;
    const total = getOrder().total - product.price * previous + product.price * quantity;
    if (!Number.isSafeInteger(quantity) || quantity < 0 || !Number.isSafeInteger(total)) return;
    if (quantity === previous) return;
    if (quantity) quantities.set(id, quantity);
    else quantities.delete(id);

    let message = quantity
      ? `${productLabel(product)}${quantity > previous ? " ditambahkan." : "."} ${quantity} di keranjang`
      : `${productLabel(product)} dihapus dari keranjang`;
    let stored = true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(quantities)));
    } catch {
      stored = false;
      message += ". Keranjang tidak dapat disimpan di perangkat ini.";
    }
    render();
    document.dispatchEvent(new Event("cartchange"));
    if (dialog.open) {
      notice.classList.toggle("visually-hidden", stored);
      notice.textContent = message;
    } else showFeedback(message);
  }

  const openButtons = document.querySelectorAll("[data-cart-open]");
  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (dialog.open) return;
      setMegaOpen(false);
      feedback.classList.remove("is-visible");
      notice.textContent = "";
      notice.classList.add("visually-hidden");
      dialog.showModal();
      openButtons.forEach((control) => control.setAttribute("aria-expanded", "true"));
      document.body.classList.add("cart-open");
    });
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    openButtons.forEach((control) => control.setAttribute("aria-expanded", "false"));
    document.body.classList.remove("cart-open");
  });
  reserveLink.addEventListener("click", (event) => {
    if (!meetsReservationMinimum(getOrder())) {
      event.preventDefault();
      return;
    }
    dialog.close();
    document.querySelector("#reservation-name")?.focus({ preventScroll: true });
  });

  document.querySelectorAll("[data-cart-add]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => {
      const id = button.dataset.cartAdd;
      changeQuantity(id, (quantities.get(id) || 0) + 1);
    });
  });

  function syncStoredCart() {
    const saved = readCart();
    if (!saved || JSON.stringify([...saved]) === JSON.stringify([...quantities])) return;
    quantities = saved;
    render();
    document.dispatchEvent(new Event("cartchange"));
  }

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) syncStoredCart();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncStoredCart();
  });
  render();
})();
