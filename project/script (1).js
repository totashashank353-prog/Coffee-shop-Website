/* ===== Helpers ===== */
const $ = (id) => document.getElementById(id);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;   // needs "@" and a domain like .com

function setError(input, errEl, msg) {
  errEl.textContent = msg;
  input.classList.toggle("invalid", !!msg);
  return !msg;
}
const store = {
  get() { try { return localStorage.getItem("cafeUser"); } catch { return null; } },
  set(v) { try { localStorage.setItem("cafeUser", v); } catch {} },
  clear() { try { localStorage.removeItem("cafeUser"); } catch {} },
};
function showApp(show) {
  $("loginPage").classList.toggle("hidden", show);
  $("app").classList.toggle("hidden", !show);
  window.scrollTo(0, 0);
}

/* ===== Login ===== */
$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("email").value.trim();
  const pass = $("password").value;

  let emailMsg = "";
  if (!email) emailMsg = "Email is required";
  else if (!email.includes("@")) emailMsg = "Email must contain '@'";
  else if (!emailRegex.test(email)) emailMsg = "Enter a valid email, e.g. name@mail.com";

  let passMsg = "";
  if (!pass) passMsg = "Password is required";
  else if (pass.length < 6) passMsg = "Password must be at least 6 characters";

  const ok1 = setError($("email"), $("emailErr"), emailMsg);
  const ok2 = setError($("password"), $("passErr"), passMsg);
  if (ok1 && ok2) { store.set(email); showApp(true); }
});

$("logout").addEventListener("click", (e) => {
  e.preventDefault();
  store.clear();
  cart = {}; updateCart();
  $("loginForm").reset();
  showApp(false);
});

/* ===== Menu ===== */
const menu = [
  { name: "Espresso",          cat: "Hot",     price: 120, desc: "A strong, concentrated shot with a golden crema." },
  { name: "Americano",         cat: "Hot",     price: 140, desc: "Espresso with hot water for a smooth, clean cup." },
  { name: "Cappuccino",        cat: "Hot",     price: 170, desc: "Espresso with steamed milk and a light layer of foam." },
  { name: "Café Latte",        cat: "Hot",     price: 180, desc: "Silky steamed milk poured over a rich espresso shot." },
  { name: "Mocha",             cat: "Hot",     price: 200, desc: "Espresso, chocolate and steamed milk." },
  { name: "Caramel Macchiato", cat: "Hot",     price: 220, desc: "Vanilla milk, espresso and a drizzle of caramel." },
  { name: "Iced Coffee",       cat: "Cold",    price: 160, desc: "Chilled brewed coffee served over ice." },
  { name: "Cold Brew",         cat: "Cold",    price: 190, desc: "Steeped for 18 hours, naturally smooth and sweet." },
  { name: "Iced Latte",        cat: "Cold",    price: 190, desc: "Espresso and cold milk over ice." },
  { name: "Frappé",            cat: "Cold",    price: 230, desc: "Blended iced coffee topped with whipped cream." },
  { name: "Affogato",          cat: "Special", price: 250, desc: "Vanilla ice cream with a hot espresso shot poured over." },
  { name: "Irish Coffee",      cat: "Special", price: 260, desc: "Hot coffee with cream and a hint of caramel syrup." },
];
const cats = ["All", "Hot", "Cold", "Special"];
let activeCat = "All";

function renderFilters() {
  $("filters").innerHTML = cats
    .map((c) => `<button class="${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
  $("filters").querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => { activeCat = b.dataset.cat; renderFilters(); renderMenu(); })
  );
}
function renderMenu() {
  const items = activeCat === "All" ? menu : menu.filter((m) => m.cat === activeCat);
  $("menuGrid").innerHTML = items.map((m) => `
    <article class="card">
      <span class="type">${m.cat}</span>
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <div class="row">
        <span class="price">₹${m.price}</span>
        <button class="btn" data-name="${m.name}">Add</button>
      </div>
    </article>`).join("");
  $("menuGrid").querySelectorAll(".btn").forEach((b) =>
    b.addEventListener("click", () => addToCart(b.dataset.name))
  );
}

/* ===== Cart ===== */
let cart = {};   // { "Mocha": 2 }

function addToCart(name) {
  cart[name] = (cart[name] || 0) + 1;
  $("orderMsg").textContent = "";
  updateCart();
}
function changeQty(name, d) {
  cart[name] = (cart[name] || 0) + d;
  if (cart[name] <= 0) delete cart[name];     // "−" at 1 removes the item
  updateCart();
}
function updateCart() {
  const names = Object.keys(cart);
  let total = 0, count = 0;

  $("cartItems").innerHTML = names.length
    ? names.map((n) => {
        const item = menu.find((m) => m.name === n), qty = cart[n], line = item.price * qty;
        total += line; count += qty;
        return `
          <div class="cart-item">
            <div class="ci-info"><b>${item.name}</b><span>₹${item.price} each</span></div>
            <div class="qty">
              <button data-n="${n}" data-d="-1" aria-label="Decrease">−</button>
              <span>${qty}</span>
              <button data-n="${n}" data-d="1" aria-label="Increase">+</button>
            </div>
            <div class="line">₹${line}</div>
            <button class="remove" data-n="${n}">Remove</button>
          </div>`;
      }).join("")
    : `<p class="empty">Your cart is empty. Add something from the menu.</p>`;

  $("cartCount").textContent = count;
  $("cartTotal").textContent = "₹" + total;
  $("checkout").disabled = !names.length;
}
$("cartItems").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.classList.contains("remove")) { delete cart[b.dataset.n]; updateCart(); }
  else changeQty(b.dataset.n, Number(b.dataset.d));
});
$("clearCart").addEventListener("click", () => { cart = {}; updateCart(); });
$("checkout").addEventListener("click", () => {
  const total = $("cartTotal").textContent;
  cart = {}; updateCart();
  $("orderMsg").textContent = "Thank you! Your order has been placed. Total: " + total;
});

/* ===== Contact form ===== */
$("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("cName").value.trim(), email = $("cEmail").value.trim(), msg = $("cMsg").value.trim();
  const a = setError($("cName"), $("cNameErr"), name.length < 2 ? "Please enter your name" : "");
  const b = setError($("cEmail"), $("cEmailErr"), !emailRegex.test(email) ? "Enter a valid email with '@'" : "");
  const c = setError($("cMsg"), $("cMsgErr"), msg.length < 10 ? "Message must be at least 10 characters" : "");
  if (a && b && c) { e.target.reset(); $("contactMsg").textContent = "Thanks " + name + ", we'll get back to you soon."; }
});

/* ===== Start ===== */
renderFilters();
renderMenu();
updateCart();
if (store.get()) showApp(true);
