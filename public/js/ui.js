// UI Utilities: Toast Notifications & Modal Helpers

const UI = {
  showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'ri-information-fill';
    if (type === 'success') iconClass = 'ri-checkbox-circle-fill';
    if (type === 'error') iconClass = 'ri-error-warning-fill';

    toast.innerHTML = `
      <i class="${iconClass}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  },

  closeAllModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }
};

// Global escape key listener to close modals & drawer
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    UI.closeAllModals();
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (drawer && drawer.classList.contains('open')) {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }
});

// Click outside modal container to close
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-backdrop')) {
    UI.closeModal(e.target.id);
  }
});

window.UI = UI;
