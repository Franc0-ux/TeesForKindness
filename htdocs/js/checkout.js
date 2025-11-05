
// --- Checkout ---
(function(){
  const CART_KEY = "tfk_cart_v1";
  const SHIP_KEY = "tfk_checkout_shipping_v1";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const money = n => `$${(Number(n)||0).toFixed(2)}`;

  // --- Cart storage ---
  function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
  function setCart(arr){ localStorage.setItem(CART_KEY, JSON.stringify(arr||[])); }
  function subtotal(){ return getCart().reduce((n,x)=> n + (Number(x.price)||0) * (Number(x.qty)||0), 0); }

  function setQty(id, qty){
    const cart = getCart();
    const it = cart.find(x => String(x.id) === String(id));
    if (!it) return;
    it.qty = Math.max(1, parseInt(qty, 10) || 1);
    setCart(cart);
  }
  function removeItem(id){
    const cart = getCart().filter(x => String(x.id) !== String(id));
    setCart(cart);
  }

  // --- Shipping state ---
  function getShip(){ try { return JSON.parse(localStorage.getItem(SHIP_KEY)) || {}; } catch { return {}; } }
  function setShip(obj){ localStorage.setItem(SHIP_KEY, JSON.stringify(obj||{})); }

  // --- Summary renderer ---
  function fillSummary(container){
    if (!container) return;
    let box = container.querySelector(".summary-box");
    if (!box){
      box = document.createElement("div");
      box.className = "summary-box";
      container.prepend(box);
    }
    const ship = getShip();
    const shipCost = Number(ship.rate_amount || 0);
    const tax = 0;
    const tot = subtotal() + shipCost + tax;
    box.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>${money(subtotal())}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${ship.rate_label ? ship.rate_label : "-"} ${ship.rate_label ? money(shipCost) : ""}</span></div>
      <div class="summary-row"><span>Tax</span><span>${money(tax)}</span></div>
      <hr class="summary-sep"/>
      <div class="summary-row total"><span>Total</span><span>${money(tot)}</span></div>
      <div class="summary-note">* Shipping & taxes may update after address changes.</div>
    `;
  }

  // --- Expose minimal API ---
  window.TFKCheckout = { $, $$, money, getCart, setCart, subtotal, setQty, removeItem, getShip, setShip, fillSummary };
})();
