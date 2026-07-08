const products = [
  {
    id: "self-watering-planter",
    name: "Self-Watering Ceramic Planter",
    category: "Planters",
    level: "Beginner",
    price: 64,
    rating: 4.9,
    badge: "Best seller",
    crop: "48% 70%",
    description: "Matte ceramic with a hidden reservoir for even weekly hydration.",
  },
  {
    id: "amber-nutrients",
    name: "Amber Leaf Nutrient Drops",
    category: "Care",
    level: "Daily",
    price: 28,
    rating: 4.8,
    badge: "New",
    crop: "58% 56%",
    description: "Balanced monthly feed in a glass bottle with a precise dropper.",
  },
  {
    id: "brass-mister",
    name: "Brass Fine-Mist Sprayer",
    category: "Tools",
    level: "Daily",
    price: 42,
    rating: 4.7,
    badge: "Giftable",
    crop: "69% 58%",
    description: "A warm metal mister tuned for ferns, calatheas, and moss poles.",
  },
  {
    id: "pruning-shears",
    name: "Japanese Steel Pruning Shears",
    category: "Tools",
    level: "Expert",
    price: 76,
    rating: 4.9,
    badge: "Pro pick",
    crop: "42% 64%",
    description: "Clean cuts, balanced grip, and a lockable blade for shelf pruning.",
  },
  {
    id: "soil-blend",
    name: "Aroid Potting Blend",
    category: "Soil",
    level: "Beginner",
    price: 34,
    rating: 4.6,
    badge: "Airy mix",
    crop: "62% 75%",
    description: "Chunky bark, pumice, coir, and charcoal for roots that breathe.",
  },
  {
    id: "seed-library",
    name: "Windowsill Herb Seed Library",
    category: "Seeds",
    level: "Beginner",
    price: 18,
    rating: 4.5,
    badge: "Starter",
    crop: "35% 72%",
    description: "Six compact culinary herbs selected for bright kitchen ledges.",
  },
];

const state = {
  cart: [],
  discountApplied: false,
};

const grid = document.querySelector("#productGrid");
const resultCount = document.querySelector("#resultCount");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const priceFilter = document.querySelector("#priceFilter");
const priceValue = document.querySelector("#priceValue");
const sortSelect = document.querySelector("#sortSelect");
const cartButton = document.querySelector("#cartButton");
const cartDrawer = document.querySelector("#cartDrawer");
const closeCart = document.querySelector("#closeCart");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const promoInput = document.querySelector("#promoInput");
const promoButton = document.querySelector("#promoButton");
const checkoutButton = document.querySelector("#checkoutButton");
const checkoutModal = document.querySelector("#checkoutModal");
const paymentForm = document.querySelector("#paymentForm");
const payButton = document.querySelector("#payButton");
const toast = document.querySelector("#toast");

const money = (value) => `$${value.toFixed(2).replace(".00", "")}`;

function getActiveLevels() {
  return [...document.querySelectorAll("fieldset input:checked")].map((input) => input.value);
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const maxPrice = Number(priceFilter.value);
  const levels = getActiveLevels();

  let visible = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
    const matchesCategory = category === "all" || product.category === category;
    const matchesPrice = product.price <= maxPrice;
    const matchesLevel = levels.includes(product.level);
    return matchesSearch && matchesCategory && matchesPrice && matchesLevel;
  });

  if (sortSelect.value === "low") visible.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "high") visible.sort((a, b) => b.price - a.price);
  if (sortSelect.value === "rating") visible.sort((a, b) => b.rating - a.rating);

  resultCount.textContent = `${visible.length} product${visible.length === 1 ? "" : "s"}`;

  grid.innerHTML = visible.length
    ? visible
        .map(
          (product) => `
            <article class="product-card">
              <div class="product-media">
                <img src="./assets/verdant-hero.png" alt="${product.name}" style="object-position:${product.crop}" />
                <span class="badge">${product.badge}</span>
              </div>
              <div class="product-info">
                <div class="product-meta"><span>${product.category}</span><span>${product.rating} ★</span></div>
                <h3>${product.name}</h3>
                <p class="product-copy">${product.description}</p>
                <div class="card-bottom">
                  <span class="price">${money(product.price)}</span>
                  <button class="add-button" type="button" data-add="${product.id}">Add</button>
                </div>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="empty">No products match those filters.</div>`;
}

function totals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 75 ? 0 : 8;
  const discount = state.discountApplied ? subtotal * 0.15 : 0;
  const total = Math.max(0, subtotal + shipping - discount);
  return { subtotal, shipping, discount, total };
}

function renderCart() {
  const { subtotal, shipping, discount, total } = totals();
  cartCount.textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelector("#subtotal").textContent = money(subtotal);
  document.querySelector("#shipping").textContent = shipping ? money(shipping) : "Free";
  document.querySelector("#discount").textContent = discount ? `-${money(discount)}` : "$0";
  document.querySelector("#grandTotal").textContent = money(total);
  const payTotal = document.querySelector("#payTotal");
  if (payTotal) payTotal.textContent = money(total);
  checkoutButton.disabled = state.cart.length === 0;

  cartItems.innerHTML = state.cart.length
    ? state.cart
        .map(
          (item) => `
            <div class="cart-item">
              <img class="cart-thumb" src="./assets/verdant-hero.png" alt="${item.name}" style="object-position:${item.crop}" />
              <div>
                <h3>${item.name}</h3>
                <div class="qty">
                  <button type="button" data-dec="${item.id}" aria-label="Decrease ${item.name}">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-inc="${item.id}" aria-label="Increase ${item.name}">+</button>
                </div>
              </div>
              <strong>${money(item.price * item.qty)}</strong>
            </div>
          `
        )
        .join("")
    : `<div class="empty">Your cart is ready when something leafy catches your eye.</div>`;
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ ...product, qty: 1 });
  renderCart();
  showToast(`${product.name} added to cart`);
}

function updateQty(id, delta) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  state.cart = state.cart.filter((entry) => entry.qty > 0);
  renderCart();
}

function openCart() {
  overlay.hidden = false;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCartDrawer() {
  overlay.hidden = true;
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function resetFilters() {
  searchInput.value = "";
  categoryFilter.value = "all";
  priceFilter.value = 96;
  priceValue.textContent = "$96";
  document.querySelectorAll("fieldset input").forEach((input) => {
    input.checked = true;
  });
  sortSelect.value = "featured";
  renderProducts();
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(button.dataset.add);
  openCart();
});

cartItems.addEventListener("click", (event) => {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  if (inc) updateQty(inc.dataset.inc, 1);
  if (dec) updateQty(dec.dataset.dec, -1);
});

[searchInput, categoryFilter, sortSelect, ...document.querySelectorAll("fieldset input")].forEach((control) => {
  control.addEventListener("input", renderProducts);
});

priceFilter.addEventListener("input", () => {
  priceValue.textContent = money(Number(priceFilter.value));
  renderProducts();
});

document.querySelector("#clearFilters").addEventListener("click", resetFilters);
cartButton.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);
overlay.addEventListener("click", closeCartDrawer);

promoButton.addEventListener("click", () => {
  if (promoInput.value.trim().toUpperCase() === "BLOOM15") {
    state.discountApplied = true;
    renderCart();
    showToast("BLOOM15 applied for 15% off");
  } else {
    showToast("Try BLOOM15 for the demo discount");
  }
});

checkoutButton.addEventListener("click", () => {
  if (!state.cart.length) return;
  checkoutModal.showModal();
});

paymentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  payButton.disabled = true;
  payButton.textContent = "Authorizing...";
  setTimeout(() => {
    checkoutModal.close();
    state.cart = [];
    state.discountApplied = false;
    promoInput.value = "";
    renderCart();
    closeCartDrawer();
    payButton.disabled = false;
    payButton.innerHTML = `Pay <span id="payTotal">${money(totals().total)}</span>`;
    showToast("Payment approved. Order confirmation sent.");
    paymentForm.reset();
  }, 1200);
});

renderProducts();
renderCart();
