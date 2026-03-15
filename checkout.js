const storageKey = "tonysMarketCheckout";

const checkoutItems = document.querySelector("#checkout-items");
const summarySubtotal = document.querySelector("#summary-subtotal");
const summaryDelivery = document.querySelector("#summary-delivery");
const summaryTotal = document.querySelector("#summary-total");
const checkoutForm = document.querySelector("#checkout-form");
const formMessage = document.querySelector("#form-message");
const cardFields = document.querySelector("#card-fields");
const confirmationCard = document.querySelector("#confirmation-card");
const confirmationMessage = document.querySelector("#confirmation-message");

const paymentInputs = Array.from(document.querySelectorAll('input[name="payment"]'));

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function loadCheckoutData() {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function renderEmptyState() {
  checkoutItems.innerHTML = '<p class="empty-state">Your checkout basket is empty. Add products from the market page first.</p>';
  summarySubtotal.textContent = formatCurrency(0);
  summaryDelivery.textContent = formatCurrency(0);
  summaryTotal.textContent = formatCurrency(0);
  checkoutForm.querySelector(".place-order").disabled = true;
  formMessage.textContent = "No cart data found.";
}

function renderItems(payload) {
  checkoutItems.innerHTML = "";

  payload.items.forEach((item) => {
    const article = document.createElement("article");
    article.className = "checkout-item";

    const visual = document.createElement("div");
    visual.className = "checkout-item-visual";
    visual.style.backgroundImage = `url('${item.image}')`;

    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const quantity = document.createElement("p");
    quantity.textContent = `${item.quantity} × ${formatCurrency(item.price)}`;
    content.append(title, quantity);

    const lineTotal = document.createElement("strong");
    lineTotal.textContent = formatCurrency(item.price * item.quantity);

    article.append(visual, content, lineTotal);
    checkoutItems.append(article);
  });

  summarySubtotal.textContent = formatCurrency(payload.subtotal);
  summaryDelivery.textContent = payload.delivery === 0 ? "Free" : formatCurrency(payload.delivery);
  summaryTotal.textContent = formatCurrency(payload.total);
}

function applyPaymentMode() {
  const selected = paymentInputs.find((input) => input.checked)?.value;
  const cardInputs = cardFields.querySelectorAll("input");
  const cardMode = selected === "card";

  cardFields.style.display = cardMode ? "grid" : "none";
  cardInputs.forEach((input) => {
    input.required = cardMode;
  });
}

function getOrderId() {
  return `TM-${Date.now().toString().slice(-8)}`;
}

function handleSubmit(event, payload) {
  event.preventDefault();

  if (!checkoutForm.checkValidity()) {
    formMessage.textContent = "Please complete all required fields before placing your order.";
    checkoutForm.reportValidity();
    return;
  }

  const formData = new FormData(checkoutForm);
  const customerName = formData.get("fullName");
  const orderId = getOrderId();

  formMessage.textContent = "Order placed successfully.";
  confirmationMessage.textContent = `${customerName}, your order ${orderId} is confirmed for delivery. You'll receive tracking updates on phone and email shortly.`;
  confirmationCard.classList.remove("hidden");

  localStorage.removeItem(storageKey);
  checkoutForm.reset();
  applyPaymentMode();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

const checkoutPayload = loadCheckoutData();

if (!checkoutPayload || !Array.isArray(checkoutPayload.items) || checkoutPayload.items.length === 0) {
  renderEmptyState();
} else {
  renderItems(checkoutPayload);
}

paymentInputs.forEach((input) => {
  input.addEventListener("change", applyPaymentMode);
});

applyPaymentMode();
checkoutForm.addEventListener("submit", (event) => handleSubmit(event, checkoutPayload));
