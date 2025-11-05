(function () {
  const KEY = "tfk_cart_v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = n => `$${(n || 0).toFixed(2)}`;
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
  function save(cart) { localStorage.setItem(KEY, JSON.stringify(cart)); updateBadge(); }
  function clear() { save([]); }
  function idFrom(item) { return `${slug(item.name)}_${slug(item.image)}_${item.size || "NA"}`; }

  function add(item) {
    const cart = get();
    const id = idFrom(item);
    const found = cart.find(x => x.id === id);
    if (found) found.qty += item.qty;
    else cart.push({ ...item, id });
    save(cart);
  }
  function remove(id) { save(get().filter(x => x.id !== id)); }
  function setQty(id, qty) {
    const cart = get();
    const it = cart.find(x => x.id === id);
    if (it) { it.qty = Math.max(1, qty | 0); save(cart); }
  }
  function total() { return get().reduce((s, x) => s + x.price * x.qty, 0); }

  function buildCartButton() {
    if ($(".cart-btn")) return;
    const h = $(".header") || document.body;
    const btn = document.createElement("button");
    btn.className = "cart-btn";
    const icon = window.TFK_CART_ICON || "images/cart.png";
    btn.innerHTML = `<img src="${icon}" alt="Cart"><span class="cart-count">0</span>`;
    btn.addEventListener("click", openDrawer);
    h.appendChild(btn);
    updateBadge();
  }

  function ensureDrawer() {
    let d = $(".cart-drawer");
    if (!d) {
      d = document.createElement("aside");
      d.className = "cart-drawer";
      d.innerHTML = `
        <div class="cart-header">
          <strong>Your Cart</strong>
          <button class="cart-close" aria-label="Close">×</button>
        </div>
        <div class="cart-items"></div>
        <div class="cart-footer">
          <div class="cart-total"><span>Total</span><span class="cart-total-amount">$0.00</span></div>
          <div class="cart-actions">
            <button class="cart-checkout">Checkout</button>
            <button class="cart-clear">Clear</button>
          </div>
        </div>`;
      document.body.appendChild(d);
      $(".cart-close", d).addEventListener("click", closeDrawer);
      $(".cart-clear", d).addEventListener("click", () => { clear(); renderDrawer(); });
      $(".cart-checkout", d).addEventListener("click", () => { if (get().length) { window.location.href = "checkout.html"; } else { toast("Your cart is empty."); } });
    }
    let backdrop = $(".cart-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "cart-backdrop";
      backdrop.addEventListener("click", closeDrawer);
      document.body.appendChild(backdrop);
    }
    return d;
  }

  function openDrawer() { ensureDrawer(); $(".cart-drawer").classList.add("open"); $(".cart-backdrop").classList.add("show"); renderDrawer(); }
  function closeDrawer() { $(".cart-drawer")?.classList.remove("open"); $(".cart-backdrop")?.classList.remove("show"); }

  function renderDrawer() {
    const itemsEl = $(".cart-items"); const totalEl = $(".cart-total-amount");
    if (!itemsEl || !totalEl) return;
    const cart = get();
    itemsEl.innerHTML = cart.length ? "" : "<p>Your cart is empty.</p>";
    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${item.image || ""}" alt="">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.size ? "Size: " + item.size + " · " : ""}${money(item.price)}</div>
          <div class="qty">
            <button class="dec" aria-label="Decrease">−</button>
            <input type="number" min="1" value="${item.qty}"/>
            <button class="inc" aria-label="Increase">+</button>
          </div>
        </div>
        <div><button class="remove" aria-label="Remove">🗑️</button></div>`;
      $(".inc", row).addEventListener("click", () => { setQty(item.id, item.qty + 1); renderDrawer(); });
      $(".dec", row).addEventListener("click", () => { setQty(item.id, item.qty - 1); renderDrawer(); });
      $("input", row).addEventListener("change", e => { setQty(item.id, parseInt(e.target.value, 10) || 1); renderDrawer(); });
      $(".remove", row).addEventListener("click", () => { remove(item.id); renderDrawer(); });
      itemsEl.appendChild(row);
    });
    totalEl.textContent = money(total());
    updateBadge();
  }

  let toastTimer;
  function toast(msg) {
    let t = $(".cart-toast"); if (!t) { t = document.createElement("div"); t.className = "cart-toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1600);
  }

  function attachAddToCartOnSpro() {
    const box = $(".spro-det"); if (!box) return;
    const btn = $("button", box); if (!btn) return;
    const qty = $('input[type="number"]', box);
    const size = $("select", box);
    const nameEl = $("h3", box);
    const priceEl = $("h2", box);
    const imgEl = $(".spro-img-sec-col img, .spro-img img, .spro-img-sec img, .spro-img-col img, .spro-container img, .pro-1 img");

    btn.addEventListener("click", () => {
      const name = nameEl ? nameEl.textContent.trim() : "Product";
      const price = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, "")) : 0;
      const q = qty ? Math.max(1, parseInt(qty.value, 10) || 1) : 1;
      const selected = size && size.selectedIndex > 0 ? size.value : null;
      const image = imgEl ? imgEl.getAttribute("src") : "";
      if (size && (!selected || /select/i.test(selected))) { toast("Please choose a size."); return; }
      add({ name, price, qty: q, size: selected, image });
      toast("Added to cart");
      updateBadge();
      openDrawer();
    });
  }

  function updateBadge() {
    const count = get().reduce((n, x) => n + x.qty, 0);
    const badge = $(".cart-count");
    if (badge) badge.textContent = count;
  }

  window.Cart = { setQty, remove };

  document.addEventListener("DOMContentLoaded", () => {
    buildCartButton();
    ensureDrawer();
    attachAddToCartOnSpro();
  });
})();
