// Checkout & Order Processing Module

const Checkout = {
  init() {
    this.bindEvents();
  },

  openCheckout() {
    if (Cart.items.length === 0) {
      UI.showToast('Your cart is empty', 'error');
      return;
    }

    this.renderCheckoutSummary();

    // Auto-fill if user logged in
    if (Auth.currentUser) {
      const nameInput = document.getElementById('cust-name');
      const emailInput = document.getElementById('cust-email');
      if (nameInput && !nameInput.value) nameInput.value = Auth.currentUser.name;
      if (emailInput && !emailInput.value) emailInput.value = Auth.currentUser.email;
    }

    UI.openModal('checkout-modal');
  },

  renderCheckoutSummary() {
    const totals = Cart.getTotals();
    const miniItemsContainer = document.getElementById('checkout-mini-items');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const discountRow = document.getElementById('checkout-discount-row');
    const discountEl = document.getElementById('checkout-discount');
    const shippingEl = document.getElementById('checkout-shipping');
    const taxEl = document.getElementById('checkout-tax');
    const grandTotalEl = document.getElementById('checkout-grand-total');

    if (miniItemsContainer) {
      miniItemsContainer.innerHTML = Cart.items.map(item => `
        <div class="mini-item">
          <div class="mini-item-left">
            <img src="${item.image}" alt="${item.name}" class="mini-item-img">
            <div>
              <strong>${item.name}</strong>
              <div style="font-size:0.75rem;color:var(--text-muted);">Qty: ${item.quantity} × $${item.price.toFixed(2)}</div>
            </div>
          </div>
          <span style="font-weight:700;">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');
    }

    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (totals.discount > 0) {
      if (discountRow) discountRow.style.display = 'flex';
      if (discountEl) discountEl.textContent = `-$${totals.discount.toFixed(2)}`;
    } else {
      if (discountRow) discountRow.style.display = 'none';
    }

    if (shippingEl) shippingEl.textContent = totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${totals.tax.toFixed(2)}`;
    if (grandTotalEl) grandTotalEl.textContent = `$${totals.grandTotal.toFixed(2)}`;
  },

  async handleSubmitOrder(e) {
    e.preventDefault();

    if (Cart.items.length === 0) {
      UI.showToast('Your cart is empty', 'error');
      return;
    }

    const name = document.getElementById('cust-name').value.trim();
    const email = document.getElementById('cust-email').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const city = document.getElementById('cust-city').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    
    const paymentRadio = document.querySelector('input[name="payment_method"]:checked');
    const paymentMethod = paymentRadio ? paymentRadio.value : 'Credit Card';

    const submitBtn = document.getElementById('submit-order-btn');
    const btnText = document.getElementById('order-btn-text');
    const btnSpinner = document.getElementById('order-btn-spinner');

    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.style.display = 'none';
    if (btnSpinner) btnSpinner.style.display = 'inline-block';

    const totals = Cart.getTotals();

    const payload = {
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      city: city,
      shippingAddress: address,
      paymentMethod: paymentMethod,
      discount: totals.discount,
      items: Cart.items.map(i => ({ id: i.id, quantity: i.quantity }))
    };

    try {
      const res = await API.createOrder(payload);

      UI.closeModal('checkout-modal');
      Cart.clearCart();

      this.renderSuccessReceipt(res.order);
      UI.openModal('order-success-modal');
      UI.showToast('Order confirmed successfully!', 'success');
    } catch (err) {
      console.error('Order submit error:', err);
      UI.showToast(err.message || 'Failed to place order', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnText) btnText.style.display = 'inline';
      if (btnSpinner) btnSpinner.style.display = 'none';
    }
  },

  renderSuccessReceipt(order) {
    const receiptBox = document.getElementById('order-receipt-box');
    if (!receiptBox) return;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3);
    const estDateStr = deliveryDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

    const itemsSummary = order.items.map(item => `
      <div class="receipt-row">
        <span>${item.product_name} (×${item.quantity})</span>
        <span>$${item.total.toFixed(2)}</span>
      </div>
    `).join('');

    receiptBox.innerHTML = `
      <div class="receipt-row bold">
        <span>Order Number:</span>
        <span style="color:var(--primary);">${order.orderNumber}</span>
      </div>
      <div class="receipt-row">
        <span>Customer:</span>
        <span>${order.customerName} (${order.customerEmail})</span>
      </div>
      <div class="receipt-row">
        <span>Deliver to:</span>
        <span>${order.shippingAddress}, ${order.city}</span>
      </div>
      <div class="receipt-row">
        <span>Est. Delivery:</span>
        <span style="color:var(--success);font-weight:600;"><i class="ri-truck-line"></i> ${estDateStr}</span>
      </div>
      <div class="receipt-row">
        <span>Payment:</span>
        <span>${order.paymentMethod}</span>
      </div>
      <div class="summary-divider"></div>
      ${itemsSummary}
      <div class="summary-divider"></div>
      <div class="receipt-row bold">
        <span>Total Paid:</span>
        <span class="gradient-text" style="font-size:1.1rem;">$${order.total.toFixed(2)}</span>
      </div>
    `;
  },

  async openMyOrders() {
    if (!Auth.currentUser) {
      UI.openModal('auth-modal');
      return;
    }

    const container = document.getElementById('user-orders-list');
    if (container) {
      container.innerHTML = `
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Retrieving your order history...</p>
        </div>
      `;
    }

    UI.openModal('orders-modal');

    try {
      const data = await API.getMyOrders();
      if (!container) return;

      if (data.orders.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i class="ri-shopping-bag-line"></i></div>
            <h3>No Orders Yet</h3>
            <p>You haven't placed any orders with this account yet.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = data.orders.map(order => {
        const dateFormatted = new Date(order.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        const itemsChips = order.items.map(item => `
          <div class="order-item-chip">
            <img src="${item.product_image}" alt="${item.product_name}">
            <span>${item.product_name} (×${item.quantity})</span>
          </div>
        `).join('');

        return `
          <div class="order-card-item">
            <div class="order-head-row">
              <div>
                <span class="order-num-text">${order.order_number}</span>
                <div class="order-date-text"><i class="ri-time-line"></i> ${dateFormatted}</div>
              </div>
              <span class="order-status-badge">${order.status}</span>
            </div>

            <div class="order-items-strip">
              ${itemsChips}
            </div>

            <div class="order-head-row" style="border-top:1px solid var(--surface-border);padding-top:8px;">
              <span style="font-size:0.85rem;color:var(--text-secondary);">Paid with ${order.payment_method}</span>
              <span style="font-weight:800;font-size:1.05rem;color:#fff;">$${order.total.toFixed(2)}</span>
            </div>
          </div>
        `;
      }).join('');
    } catch (e) {
      console.error('My orders error:', e);
      if (container) {
        container.innerHTML = `<div class="empty-state"><p class="text-danger">Failed to load orders</p></div>`;
      }
    }
  },

  bindEvents() {
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutCloseBtn = document.getElementById('checkout-close-btn');
    const successDoneBtn = document.getElementById('success-done-btn');
    const myOrdersBtn = document.getElementById('my-orders-btn');
    const ordersCloseBtn = document.getElementById('orders-close-btn');

    checkoutForm?.addEventListener('submit', (e) => this.handleSubmitOrder(e));
    checkoutCloseBtn?.addEventListener('click', () => UI.closeModal('checkout-modal'));
    
    successDoneBtn?.addEventListener('click', () => {
      UI.closeModal('order-success-modal');
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });

    myOrdersBtn?.addEventListener('click', () => {
      const userDropdown = document.getElementById('user-dropdown');
      if (userDropdown) userDropdown.classList.remove('show');
      this.openMyOrders();
    });

    ordersCloseBtn?.addEventListener('click', () => UI.closeModal('orders-modal'));
  }
};

window.Checkout = Checkout;
