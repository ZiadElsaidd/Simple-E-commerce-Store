// Product Catalog & Quick View Module

const ProductsApp = {
  allProducts: [],
  activeCategory: 'All',
  searchQuery: '',
  activeSort: 'newest',
  activeBadge: 'All',
  currentQuickViewProduct: null,
  quickViewQty: 1,

  async init() {
    this.bindEvents();
    await this.loadCategories();
    await this.loadProducts();
  },

  async loadCategories() {
    try {
      const data = await API.getCategories();
      const container = document.getElementById('category-chips');
      if (!container) return;

      const chipsHtml = data.categories.map(cat => `
        <button class="category-chip" data-category="${cat.category}">
          ${cat.category} <span style="opacity:0.6;font-size:0.75rem;">(${cat.count})</span>
        </button>
      `).join('');

      container.innerHTML = `
        <button class="category-chip active" data-category="All">
          <i class="ri-apps-2-line"></i> All Products
        </button>
        ${chipsHtml}
      `;

      // Re-bind category click events
      container.querySelectorAll('.category-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
          btn.classList.add('active');
          this.activeCategory = btn.dataset.category;
          this.loadProducts();
        });
      });
    } catch (e) {
      console.error('Failed to load categories:', e);
    }
  },

  async loadProducts() {
    const grid = document.getElementById('products-grid');
    const loading = document.getElementById('products-loading');
    const emptyState = document.getElementById('no-products-state');
    const countLabel = document.getElementById('products-count-label');

    if (loading) loading.style.display = 'block';
    if (emptyState) emptyState.style.display = 'none';
    if (grid) grid.innerHTML = '';

    try {
      const data = await API.getProducts({
        category: this.activeCategory,
        search: this.searchQuery,
        sort: this.activeSort,
        badge: this.activeBadge
      });

      this.allProducts = data.products;

      if (loading) loading.style.display = 'none';

      if (this.allProducts.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        if (countLabel) countLabel.textContent = 'No matching items found';
        return;
      }

      if (countLabel) {
        countLabel.textContent = `Showing ${this.allProducts.length} items in ${this.activeCategory === 'All' ? 'all categories' : this.activeCategory}`;
      }

      this.renderGrid(this.allProducts);
    } catch (e) {
      if (loading) loading.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      console.error('Load products error:', e);
      UI.showToast('Failed to load products', 'error');
    }
  },

  renderGrid(products) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = products.map(product => {
      let badgeHtml = '';
      if (product.badge) {
        const badgeClass = `badge-${product.badge.toLowerCase()}`;
        badgeHtml = `<span class="product-badge-tag ${badgeClass}">${product.badge}</span>`;
      }

      const stars = Array(5).fill(0).map((_, i) => {
        if (i < Math.floor(product.rating)) return '<i class="ri-star-fill"></i>';
        if (i < product.rating) return '<i class="ri-star-half-fill"></i>';
        return '<i class="ri-star-line"></i>';
      }).join('');

      return `
        <article class="product-card">
          <div class="card-image-box">
            ${badgeHtml}
            <img src="${product.image}" alt="${product.name}" class="product-thumb" loading="lazy">
            <button class="quick-view-overlay-btn" onclick="window.ProductsApp.openQuickView(${product.id})">
              <i class="ri-eye-line"></i> Quick View
            </button>
          </div>

          <div class="card-details">
            <span class="card-category">${product.category}</span>
            <h3 class="card-title" onclick="window.ProductsApp.openQuickView(${product.id})">${product.name}</h3>
            
            <div class="card-rating-row">
              <span class="stars-wrap">${stars}</span>
              <span class="rating-num">${product.rating}</span>
              <span class="reviews-cnt">(${product.reviews_count})</span>
            </div>

            <div class="card-footer-row">
              <div class="price-box">
                <span class="price-main">$${product.price.toFixed(2)}</span>
                ${product.original_price ? `<span class="price-old">$${product.original_price.toFixed(2)}</span>` : ''}
              </div>
              <button class="add-to-cart-btn" onclick="window.ProductsApp.directAddToCart(${product.id})" title="Add to cart">
                <i class="ri-shopping-cart-line"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  },

  directAddToCart(productId) {
    const product = this.allProducts.find(p => p.id === productId);
    if (product) {
      Cart.addItem(product, 1);
    }
  },

  async openQuickView(productId) {
    try {
      const data = await API.getProductById(productId);
      const product = data.product;
      this.currentQuickViewProduct = product;
      this.quickViewQty = 1;

      const modalBody = document.getElementById('quickview-body');
      if (!modalBody) return;

      const gallery = product.images_gallery || [product.image];
      const thumbnails = gallery.map((imgUrl, index) => `
        <img src="${imgUrl}" alt="Thumb" class="thumb-item ${index === 0 ? 'active' : ''}" onclick="window.ProductsApp.switchQuickViewImage('${imgUrl}', this)">
      `).join('');

      const featuresHtml = (product.features || []).map(f => `
        <li><i class="ri-check-line"></i> ${f}</li>
      `).join('');

      const stars = Array(5).fill(0).map((_, i) => {
        if (i < Math.floor(product.rating)) return '<i class="ri-star-fill"></i>';
        if (i < product.rating) return '<i class="ri-star-half-fill"></i>';
        return '<i class="ri-star-line"></i>';
      }).join('');

      modalBody.innerHTML = `
        <div class="quickview-gallery">
          <img id="qv-main-img" src="${gallery[0]}" alt="${product.name}" class="main-preview-img">
          <div class="thumb-strip">
            ${thumbnails}
          </div>
        </div>

        <div class="quickview-details">
          <span class="qv-category">${product.category}</span>
          <h2 class="qv-title">${product.name}</h2>
          
          <div class="card-rating-row">
            <span class="stars-wrap">${stars}</span>
            <span class="rating-num">${product.rating}</span>
            <span class="reviews-cnt">(${product.reviews_count} customer reviews)</span>
          </div>

          <div class="qv-price-box">
            <span class="qv-price">$${product.price.toFixed(2)}</span>
            ${product.original_price ? `<del style="color:var(--text-muted);font-size:1.1rem;">$${product.original_price.toFixed(2)}</del>` : ''}
            <span class="badge-pill" style="margin-left:auto;"><i class="ri-check-fill text-success"></i> ${product.stock} In Stock</span>
          </div>

          <p class="qv-desc">${product.description}</p>

          <ul class="qv-features-list">
            ${featuresHtml}
          </ul>

          <div class="qv-actions-row">
            <div class="qv-qty-picker">
              <button onclick="window.ProductsApp.changeQuickViewQty(-1)">-</button>
              <input type="text" id="qv-qty-input" value="1" readonly>
              <button onclick="window.ProductsApp.changeQuickViewQty(1)">+</button>
            </div>
            <button class="btn btn-primary btn-block btn-lg btn-glow" onclick="window.ProductsApp.addQuickViewToCart()">
              <i class="ri-shopping-cart-2-line"></i>
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      `;

      UI.openModal('quickview-modal');
    } catch (e) {
      console.error('Quick view error:', e);
      UI.showToast('Could not load product details', 'error');
    }
  },

  switchQuickViewImage(imgUrl, el) {
    const mainImg = document.getElementById('qv-main-img');
    if (mainImg) mainImg.src = imgUrl;
    document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
  },

  changeQuickViewQty(delta) {
    this.quickViewQty = Math.max(1, Math.min(this.currentQuickViewProduct?.stock || 20, this.quickViewQty + delta));
    const input = document.getElementById('qv-qty-input');
    if (input) input.value = this.quickViewQty;
  },

  addQuickViewToCart() {
    if (this.currentQuickViewProduct) {
      Cart.addItem(this.currentQuickViewProduct, this.quickViewQty);
      UI.closeModal('quickview-modal');
    }
  },

  bindEvents() {
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search');
    const sortSelect = document.getElementById('sort-select');
    const resetFiltersBtn = document.getElementById('reset-filters-btn');
    const heroDealsBtn = document.getElementById('hero-deals-btn');
    const qvCloseBtn = document.getElementById('quickview-close-btn');

    // Debounced search
    let searchTimeout;
    searchInput?.addEventListener('input', (e) => {
      const val = e.target.value;
      if (clearSearchBtn) clearSearchBtn.style.display = val ? 'block' : 'none';
      
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        this.searchQuery = val;
        this.loadProducts();
      }, 300);
    });

    clearSearchBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      this.searchQuery = '';
      this.loadProducts();
    });

    // Sorting
    sortSelect?.addEventListener('change', (e) => {
      this.activeSort = e.target.value;
      this.loadProducts();
    });

    // Reset button
    resetFiltersBtn?.addEventListener('click', () => {
      this.activeCategory = 'All';
      this.searchQuery = '';
      this.activeSort = 'newest';
      this.activeBadge = 'All';
      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      if (sortSelect) sortSelect.value = 'newest';
      
      document.querySelectorAll('.category-chip').forEach(c => {
        c.classList.toggle('active', c.dataset.category === 'All');
      });

      this.loadProducts();
    });

    // Trending Deals button in Hero
    heroDealsBtn?.addEventListener('click', () => {
      this.activeBadge = 'SALE';
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      this.loadProducts();
    });

    qvCloseBtn?.addEventListener('click', () => UI.closeModal('quickview-modal'));
  }
};

window.ProductsApp = ProductsApp;
window.productsApp = ProductsApp;

