// Shopping Cart Module

const Cart = {
  items: [],
  promoCode: null,
  discountPercent: 0,
  FREE_SHIPPING_THRESHOLD: 150.0,
  SHIPPING_RATE: 15.0,
  TAX_RATE: 0.08,

  init() {
    this.loadCart();
    this.bindEvents();
    this.render();
  },

  loadCart() {
    try {
      const saved = localStorage.getItem('nova_cart');
      this.items = saved ? JSON.parse(saved) : [];
      const savedPromo = localStorage.getItem('nova_promo');
      if (savedPromo === 'DISCOUNT10') {
        this.promoCode = 'DISCOUNT10';
        this.discountPercent = 0.10;
      }
    } catch (e) {
      this.items = [];
    }
  },

  saveCart() {
    localStorage.setItem('nova_cart', JSON.stringify(this.items));
    if (this.promoCode) {
      localStorage.setItem('nova_promo', this.promoCode);
    } else {
      localStorage.removeItem('nova_promo');
    }
  },

  addItem(product, quantity = 1) {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity: quantity
      });
    }

    this.saveCart();
    this.render();
    this.openDrawer();
    this.triggerBadgeBump();
    UI.showToast(`Added "${product.name}" to cart!`, 'success');
  },

  updateQuantity(productId, newQty) {
    const item = this.items.find(i => i.id === productId);
    if (!item) return;

    if (newQty <= 0) {
      this.removeItem(productId);
    } else {
      item.quantity = newQty;
      this.saveCart();
      this.render();
    }
  },

  removeItem(productId) {
    const item = this.items.find(i => i.id === productId);
    this.items = this.items.filter(i => i.id !== productId);
    this.saveCart();
    this.render();
    if (item) {
      UI.showToast(`Removed "${item.name}" from cart`, 'info');
    }
  },

  clearCart() {
    this.items = [];
    this.promoCode = null;
    this.discountPercent = 0;
    this.saveCart();
    this.render();
  },

  applyPromo(code) {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'DISCOUNT10' || cleaned === 'NOVA10') {
      this.promoCode = cleaned;
      this.discountPercent = 0.10;
      this.saveCart();
      this.render();
      UI.showToast('10% discount promo applied!', 'success');
      return true;
    } else {
      UI.showToast('Invalid or expired promo code', 'error');
      return false;
    }
  },

  removePromo() {
    this.promoCode = null;
    this.discountPercent = 0;
    this.saveCart();
    this.render();
    UI.showToast('Promo code removed', 'info');
  },

  getTotals() {
    const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = subtotal * this.discountPercent;
    const shipping = subtotal === 0 || subtotal >= this.FREE_SHIPPING_THRESHOLD ? 0 : this.SHIPPING_RATE;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * this.TAX_RATE;
    const grandTotal = Math.max(0, subtotal - discount + shipping + tax);
    const totalCount = this.items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal,
      discount,
      shipping,
      tax,
      grandTotal,
      totalCount
    };
  },

  triggerBadgeBump() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.classList.remove('bump');
      void badge.offsetWidth; // trigger reflow
      badge.classList.add('bump');
    }
  },

  openDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (drawer && overlay) {
      drawer.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  },

  closeDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (drawer && overlay) {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  },

  render() {
    const totals = this.getTotals();

    // Update Badges & Counters
    const cartBadge = document.getElementById('cart-badge');
    const cartItemsCountBadge = document.getElementById('cart-items-count-badge');
    if (cartBadge) cartBadge.textContent = totals.totalCount;
    if (cartItemsCountBadge) cartItemsCountBadge.textContent = `${totals.totalCount} items`;

    // Free Shipping Progress
    const progressFill = document.getElementById('shipping-progress-fill');
    const progressText = document.getElementById('shipping-progress-text');
    if (progressFill && progressText) {
      if (totals.subtotal >= this.FREE_SHIPPING_THRESHOLD && totals.subtotal > 0) {
        progressFill.style.width = '100%';
        progressText.innerHTML = '<i class="ri-checkbox-circle-fill text-success"></i> You unlocked <strong>FREE Express Shipping!</strong>';
      } else {
        const remaining = (this.FREE_SHIPPING_THRESHOLD - totals.subtotal).toFixed(2);
        const percent = Math.min(100, Math.round((totals.subtotal / this.FREE_SHIPPING_THRESHOLD) * 100));
        progressFill.style.width = `${percent}%`;
        progressText.innerHTML = `<i class="ri-truck-fill"></i> Add <strong>$${remaining}</strong> for <strong>FREE Shipping</strong>`;
      }
    }

    // Toggle Empty vs Full View
    const container = document.getElementById('cart-items-container');
    const emptyView = document.getElementById('cart-empty-view');
    const footerView = document.getElementById('cart-footer');

    if (this.items.length === 0) {
      if (container) container.innerHTML = '';
      if (emptyView) emptyView.style.display = 'flex';
      if (footerView) footerView.style.display = 'none';
      return;
    } else {
      if (emptyView) emptyView.style.display = 'none';
      if (footerView) footerView.style.display = 'flex';
    }

    // Render Items
    if (container) {
      container.innerHTML = this.items.map(item => `
        <div class="cart-item-card">
          <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
          <div class="cart-item-info">
            <h4 class="cart-item-title">${item.name}</h4>
            <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
            <div class="qty-control-box">
              <button class="qty-btn" onclick="window.Cart.updateQuantity(${item.id}, ${item.quantity - 1})" aria-label="Decrease quantity">-</button>
              <span class="qty-val">${item.quantity}</span>
              <button class="qty-btn" onclick="window.Cart.updateQuantity(${item.id}, ${item.quantity + 1})" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="remove-item-btn" onclick="window.Cart.removeItem(${item.id})" title="Remove item">
            <i class="ri-delete-bin-6-line"></i>
          </button>
        </div>
      `).join('');
    }

    // Render Promo Status
    const promoInput = document.getElementById('promo-input');
    const promoAppliedTag = document.getElementById('promo-applied-tag');
    const discountRow = document.getElementById('discount-row');
    const cartDiscount = document.getElementById('cart-discount');

    if (this.promoCode) {
      if (promoAppliedTag) promoAppliedTag.style.display = 'flex';
      if (discountRow) discountRow.style.display = 'flex';
      if (cartDiscount) cartDiscount.textContent = `-$${totals.discount.toFixed(2)}`;
    } else {
      if (promoAppliedTag) promoAppliedTag.style.display = 'none';
      if (discountRow) discountRow.style.display = 'none';
    }

    // Render Summary Table
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartShipping = document.getElementById('cart-shipping');
    const cartTax = document.getElementById('cart-tax');
    const cartGrandTotal = document.getElementById('cart-grand-total');

    if (cartSubtotal) cartSubtotal.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (cartShipping) cartShipping.textContent = totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
    if (cartTax) cartTax.textContent = `$${totals.tax.toFixed(2)}`;
    if (cartGrandTotal) cartGrandTotal.textContent = `$${totals.grandTotal.toFixed(2)}`;
  },

  bindEvents() {
    const toggleBtn = document.getElementById('cart-toggle-btn');
    const closeBtn = document.getElementById('cart-close-btn');
    const overlay = document.getElementById('cart-drawer-overlay');
    const exploreBtn = document.getElementById('empty-cart-explore-btn');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const removePromoBtn = document.getElementById('remove-promo-btn');
    const promoInput = document.getElementById('promo-input');
    const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');

    toggleBtn?.addEventListener('click', () => this.openDrawer());
    closeBtn?.addEventListener('click', () => this.closeDrawer());
    overlay?.addEventListener('click', () => this.closeDrawer());
    
    exploreBtn?.addEventListener('click', () => {
      this.closeDrawer();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });

    applyPromoBtn?.addEventListener('click', () => {
      const code = promoInput.value;
      if (code) {
        this.applyPromo(code);
        promoInput.value = '';
      }
    });

    removePromoBtn?.addEventListener('click', () => this.removePromo());

    proceedCheckoutBtn?.addEventListener('click', () => {
      this.closeDrawer();
      window.Checkout.openCheckout();
    });
  }
};

window.Cart = Cart;
window.cart = Cart;

