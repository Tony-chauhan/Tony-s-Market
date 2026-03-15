let products = [];

const state = {
  activeCategory: "All",
  searchTerm: "",
  cart: []
};

const productGrid = document.querySelector("#product-grid");
const filterGroup = document.querySelector("#filter-group");
const template = document.querySelector("#product-card-template");
const searchInput = document.querySelector("#search-input");
const searchFocusButton = document.querySelector("#search-focus");
const cartToggle = document.querySelector("#cart-toggle");
const cartClose = document.querySelector("#cart-close");
const cartPanel = document.querySelector("#cart-panel");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartDelivery = document.querySelector("#cart-delivery");
const cartTotal = document.querySelector("#cart-total");
const cartNotice = document.querySelector("#cart-notice");
const newsletterForm = document.querySelector("#newsletter-form");
const newsletterMessage = document.querySelector("#newsletter-message");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("#nav-links");
const scrollFeatured = document.querySelector("#scroll-featured");
const checkoutTrigger = document.querySelector("#checkout-trigger");

function getCategories() {
  return ["All", ...new Set(products.map((product) => product.category))];
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function getVisibleProducts() {
  return products.filter((product) => {
    const matchesCategory = state.activeCategory === "All" || product.category === state.activeCategory;
    const query = state.searchTerm.trim().toLowerCase();
    const matchesSearch =
      query.length === 0 ||
      [product.name, product.category, product.description, product.tag]
        .join(" ")
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesSearch;
  });
}

function renderFilters() {
  filterGroup.innerHTML = "";

  getCategories().forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-chip${category === state.activeCategory ? " active" : ""}`;
    button.textContent = category;
    button.addEventListener("click", () => {
      state.activeCategory = category;
      renderFilters();
      renderProducts();
    });
    filterGroup.append(button);
  });
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  productGrid.innerHTML = "";

  if (visibleProducts.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-cart";
    emptyState.textContent = "No products match your filter. Try a broader search or another category.";
    productGrid.append(emptyState);
    return;
  }

  visibleProducts.forEach((product, index) => {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".product-card");
    const visual = fragment.querySelector(".product-visual");
    const image = fragment.querySelector(".product-image");
    const category = fragment.querySelector(".product-category");
    const price = fragment.querySelector(".product-price");
    const title = fragment.querySelector(".product-title");
    const description = fragment.querySelector(".product-description");
    const stock = fragment.querySelector(".product-stock");
    const rating = fragment.querySelector(".product-rating");
    const tag = fragment.querySelector(".product-tag");
    const button = fragment.querySelector(".mini-action");

    card.classList.add("reveal");
    card.style.transitionDelay = `${index * 60}ms`;
  visual.style.background = product.accent;
  image.src = product.image;
  image.alt = product.name;
    category.textContent = product.category;
    price.textContent = formatCurrency(product.price);
    title.textContent = product.name;
    description.textContent = product.description;
    stock.textContent = `${product.inventory} in stock`;
    rating.textContent = product.rating.toFixed(1);
    tag.textContent = product.tag;
    button.dataset.productId = product.id;

    productGrid.append(fragment);
  });

  observeReveals();
}

function addToCart(productId) {
  const existingItem = state.cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    const product = products.find((item) => item.id === productId);

    if (!product) {
      return;
    }

    state.cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      accent: product.accent,
      image: product.image,
      quantity: 1
    });
  }

  renderCart();
  setCartOpen(true);
}

function updateQuantity(productId, delta) {
  const item = state.cart.find((entry) => entry.id === productId);

  if (!item) {
    return;
  }

  item.quantity += delta;

  if (item.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.id !== productId);
  }

  renderCart();
}

function renderCart() {
  cartItems.innerHTML = "";
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal === 0 ? 0 : subtotal >= 60 ? 0 : 6.5;
  const total = subtotal + delivery;

  cartCount.textContent = String(itemCount);
  cartSubtotal.textContent = formatCurrency(subtotal);
  cartDelivery.textContent = delivery === 0 ? "Free" : formatCurrency(delivery);
  cartTotal.textContent = formatCurrency(total);
  cartNotice.textContent = "";

  if (state.cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your basket is empty. Add a few premium essentials to begin.";
    cartItems.append(empty);
    return;
  }

  state.cart.forEach((item) => {
    const wrapper = document.createElement("article");
    wrapper.className = "cart-item";

    const visual = document.createElement("div");
    visual.className = "cart-item-visual";
    visual.style.backgroundImage = `linear-gradient(135deg, rgba(20, 38, 28, 0.06), rgba(20, 38, 28, 0.06)), url('${item.image}')`;

    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const category = document.createElement("p");
    category.textContent = item.category;

    const controls = document.createElement("div");
    controls.className = "quantity-controls";

    const decrement = document.createElement("button");
    decrement.type = "button";
    decrement.textContent = "−";
    decrement.addEventListener("click", () => updateQuantity(item.id, -1));

    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);

    const increment = document.createElement("button");
    increment.type = "button";
    increment.textContent = "+";
    increment.addEventListener("click", () => updateQuantity(item.id, 1));

    controls.append(decrement, quantity, increment);
    content.append(title, category, controls);

    const amount = document.createElement("strong");
    amount.textContent = formatCurrency(item.price * item.quantity);

    wrapper.append(visual, content, amount);
    cartItems.append(wrapper);
  });
}

function setCartOpen(isOpen) {
  cartPanel.classList.toggle("is-open", isOpen);
  cartPanel.setAttribute("aria-hidden", String(!isOpen));
  cartToggle.setAttribute("aria-expanded", String(isOpen));
}

function getCheckoutPayload() {
  const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal === 0 ? 0 : subtotal >= 60 ? 0 : 6.5;
  const total = subtotal + delivery;

  return {
    items: state.cart,
    subtotal,
    delivery,
    total,
    generatedAt: new Date().toISOString()
  };
}

function observeReveals() {
  const revealElements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.2
    }
  );

  revealElements.forEach((element) => observer.observe(element));
}

async function loadProducts() {
  productGrid.innerHTML = '<p class="empty-cart">Loading premium inventory...</p>';

  try {
    const response = await fetch("data/products.json");

    if (!response.ok) {
      throw new Error("Inventory request failed.");
    }

    products = await response.json();
    renderFilters();
    renderProducts();
  } catch (error) {
    products = Array.isArray(window.tonysMarketProducts) ? window.tonysMarketProducts : [];

    if (products.length > 0) {
      renderFilters();
      renderProducts();
      return;
    }

    productGrid.innerHTML = '<p class="empty-cart">Inventory could not be loaded.</p>';
  }
}

searchInput.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderProducts();
});

searchFocusButton.addEventListener("click", () => {
  searchInput.focus();
  searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
});

scrollFeatured.addEventListener("click", () => {
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
});

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks.classList.toggle("is-open", !isOpen);
});

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-product-id]");

  if (addButton) {
    addToCart(addButton.dataset.productId);
  }
});

cartToggle.addEventListener("click", () => {
  const isOpen = cartPanel.classList.contains("is-open");
  setCartOpen(!isOpen);
});

cartClose.addEventListener("click", () => setCartOpen(false));

checkoutTrigger.addEventListener("click", () => {
  if (state.cart.length === 0) {
    cartNotice.textContent = "Add at least one product before checkout.";
    setCartOpen(true);
    return;
  }

  localStorage.setItem("tonysMarketCheckout", JSON.stringify(getCheckoutPayload()));
  window.location.href = "checkout.html";
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setCartOpen(false);
  }
});

newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const emailValue = document.querySelector("#newsletter-email").value.trim();

  if (!emailValue) {
    newsletterMessage.textContent = "Enter an email address to receive member updates.";
    return;
  }

  newsletterMessage.textContent = `Thanks, ${emailValue}. You're on the list for weekly drops.`;
  newsletterForm.reset();
});

renderCart();
loadProducts();