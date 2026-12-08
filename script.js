const products = [
  { id: 1, name: "Studio Notebook", price: 249, category: "Desk", emoji: "📓", color: "#e8d7c5", tag: "BESTSELLER" },
  { id: 2, name: "Cloud Ceramic Mug", price: 399, category: "Home", emoji: "☕", color: "#dce3d6", tag: "NEW" },
  { id: 3, name: "Daily Tote", price: 549, category: "Carry", emoji: "👜", color: "#e9d9b9", tag: "EVERYDAY" },
  { id: 4, name: "Soft Desk Lamp", price: 899, category: "Desk", emoji: "💡", color: "#e8d6cf", tag: "DESIGN PICK" },
  { id: 5, name: "Little Plant Pot", price: 329, category: "Home", emoji: "🪴", color: "#d6e0d1", tag: "FRESH FIND" },
  { id: 6, name: "Pocket Journal", price: 179, category: "Desk", emoji: "📔", color: "#e4d9e7", tag: "UNDER ₹200" },
  { id: 7, name: "Weekend Bottle", price: 499, category: "Carry", emoji: "🧴", color: "#d6e3e7", tag: "ON THE GO" },
  { id: 8, name: "Scented Candle", price: 459, category: "Home", emoji: "🕯️", color: "#eadcc9", tag: "SLOW DOWN" }
];

const STORAGE_KEY = "forma-mini-shop-cart";
const DELIVERY_FEE = 40;
const FREE_DELIVERY_LIMIT = 500;
let cart = loadCart();
let activeCategory = "All";
let toastTimer;

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const checkoutDialog = document.getElementById("checkout-dialog");

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, qty]) =>
        products.some(product => product.id === Number(id)) &&
        Number.isInteger(qty) && qty > 0 && qty < 100
      )
    );
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function money(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

function getCartProducts() {
  return Object.entries(cart).map(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return product ? { ...product, quantity, lineTotal: product.price * quantity } : null;
  }).filter(Boolean);
}

function calculateTotals() {
  const subtotal = getCartProducts().reduce((sum, item) => sum + item.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_LIMIT ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery };
}

function renderProducts() {
  const visible = activeCategory === "All"
    ? products
    : products.filter(product => product.category === activeCategory);

  document.getElementById("product-count").textContent = `${visible.length} OBJECTS`;
  productGrid.replaceChildren();

  visible.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.style.backgroundColor = product.color;

    const tag = document.createElement("span");
    tag.className = "product-tag";
    tag.textContent = product.tag;

    const emoji = document.createElement("span");
    emoji.className = "product-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = product.emoji;
    visual.append(tag, emoji);

    const info = document.createElement("div");
    info.className = "product-info";
    const text = document.createElement("div");
    const name = document.createElement("p");
    name.className = "product-name";
    name.textContent = product.name;
    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;
    text.append(name, category);

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = money(product.price);
    info.append(text, price);

    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.textContent = cart[product.id] ? `ADD ANOTHER · ${cart[product.id]} IN BAG` : "ADD TO BAG +";
    addButton.addEventListener("click", () => addToCart(product.id));

    card.append(visual, info, addButton);
    productGrid.append(card);
  });
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderAll();
  showToast("Added to your bag");
}

function changeQuantity(id, delta) {
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  saveCart();
  renderAll();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderAll();
  showToast("Item removed");
}

function renderCart() {
  const items = getCartProducts();
  const totals = calculateTotals();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  document.getElementById("header-cart-count").textContent = count;
  document.getElementById("cart-item-label").textContent = `${count} ${count === 1 ? "ITEM" : "ITEMS"}`;
  document.getElementById("subtotal").textContent = money(totals.subtotal);
  document.getElementById("delivery").textContent = money(totals.delivery);
  document.getElementById("grand-total").textContent = money(totals.total);
  document.getElementById("checkout-button").disabled = count === 0;

  const hint = document.getElementById("delivery-hint");
  if (count === 0) hint.textContent = "Add items to see your delivery details.";
  else if (totals.subtotal >= FREE_DELIVERY_LIMIT) hint.textContent = "Lovely! You unlocked free delivery.";
  else hint.textContent = `Add ${money(FREE_DELIVERY_LIMIT - totals.subtotal)} more for free delivery.`;

  cartItems.replaceChildren();
  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-cart";
    const title = document.createElement("strong");
    title.textContent = "Your bag is taking a little break.";
    const message = document.createElement("span");
    message.textContent = "Add something lovely from the collection above.";
    empty.append(title, message);
    cartItems.append(empty);
    return;
  }

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-row";

    const thumb = document.createElement("div");
    thumb.className = "cart-thumb";
    thumb.style.backgroundColor = item.color;
    thumb.textContent = item.emoji;

    const details = document.createElement("div");
    const name = document.createElement("div");
    name.className = "cart-product-name";
    name.textContent = item.name;
    const price = document.createElement("div");
    price.className = "cart-product-price";
    price.textContent = `${money(item.price)} each`;
    details.append(name, price);

    const quantity = document.createElement("div");
    quantity.className = "quantity-control";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${item.name} quantity`);
    minus.addEventListener("click", () => changeQuantity(item.id, -1));
    const number = document.createElement("span");
    number.textContent = item.quantity;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${item.name} quantity`);
    plus.addEventListener("click", () => changeQuantity(item.id, 1));
    quantity.append(minus, number, plus);

    const total = document.createElement("strong");
    total.className = "row-total";
    total.textContent = money(item.lineTotal);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Remove ${item.name}`);
    remove.addEventListener("click", () => removeItem(item.id));

    row.append(thumb, details, quantity, total, remove);
    cartItems.append(row);
  });
}

function renderAll() {
  renderProducts();
  renderCart();
}

function showCheckoutPreview() {
  const items = getCartProducts();
  const totals = calculateTotals();
  const dialogItems = document.getElementById("dialog-items");
  dialogItems.replaceChildren();

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "dialog-item";
    const name = document.createElement("span");
    name.textContent = `${item.name} × ${item.quantity}`;
    const total = document.createElement("strong");
    total.textContent = money(item.lineTotal);
    row.append(name, total);
    dialogItems.append(row);
  });

  const deliveryRow = document.createElement("div");
  deliveryRow.className = "dialog-item";
  const deliveryName = document.createElement("span");
  deliveryName.textContent = "Delivery";
  const deliveryPrice = document.createElement("strong");
  deliveryPrice.textContent = totals.delivery === 0 ? "FREE" : money(totals.delivery);
  deliveryRow.append(deliveryName, deliveryPrice);
  dialogItems.append(deliveryRow);

  document.getElementById("dialog-total").textContent = money(totals.total);
  checkoutDialog.showModal();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-btn").forEach(item => item.classList.toggle("active", item === button));
    renderProducts();
  });
});

document.getElementById("checkout-button").addEventListener("click", showCheckoutPreview);
document.getElementById("close-dialog").addEventListener("click", () => checkoutDialog.close());
document.getElementById("continue-shopping").addEventListener("click", () => {
  checkoutDialog.close();
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});
checkoutDialog.addEventListener("click", event => {
  if (event.target === checkoutDialog) checkoutDialog.close();
});

renderAll();
