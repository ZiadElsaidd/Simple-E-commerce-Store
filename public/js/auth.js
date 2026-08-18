// Authentication Module

const Auth = {
  currentUser: null,

  init() {
    this.checkSession();
    this.bindEvents();
  },

  async checkSession() {
    const token = localStorage.getItem('nova_token');
    if (!token) {
      this.updateUI(null);
      return;
    }

    try {
      const data = await API.getMe();
      this.currentUser = data.user;
      this.updateUI(this.currentUser);
    } catch (e) {
      console.warn('Session expired or invalid');
      this.logout(false);
    }
  },

  updateUI(user) {
    const authBtn = document.getElementById('auth-btn');
    const userNavText = document.getElementById('user-nav-text');
    const userDropdown = document.getElementById('user-dropdown');
    const dropdownName = document.getElementById('dropdown-user-name');
    const dropdownEmail = document.getElementById('dropdown-user-email');
    const dropdownAvatar = document.getElementById('dropdown-user-avatar');

    if (user) {
      userNavText.textContent = user.name.split(' ')[0];
      if (dropdownName) dropdownName.textContent = user.name;
      if (dropdownEmail) dropdownEmail.textContent = user.email;
      if (dropdownAvatar) dropdownAvatar.src = user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.name)}`;

      // Pre-fill checkout form if open
      const custName = document.getElementById('cust-name');
      const custEmail = document.getElementById('cust-email');
      if (custName && !custName.value) custName.value = user.name;
      if (custEmail && !custEmail.value) custEmail.value = user.email;
    } else {
      userNavText.textContent = 'Sign In';
      if (userDropdown) userDropdown.classList.remove('show');
    }
  },

  async handleLogin(email, password) {
    try {
      const res = await API.login({ email, password });
      localStorage.setItem('nova_token', res.token);
      this.currentUser = res.user;
      this.updateUI(this.currentUser);
      UI.closeModal('auth-modal');
      UI.showToast(`Welcome back, ${res.user.name}!`, 'success');
      return true;
    } catch (err) {
      UI.showToast(err.message, 'error');
      return false;
    }
  },

  async handleRegister(name, email, password) {
    try {
      const res = await API.register({ name, email, password });
      localStorage.setItem('nova_token', res.token);
      this.currentUser = res.user;
      this.updateUI(this.currentUser);
      UI.closeModal('auth-modal');
      UI.showToast('Account created successfully!', 'success');
      return true;
    } catch (err) {
      UI.showToast(err.message, 'error');
      return false;
    }
  },

  logout(showToastMsg = true) {
    localStorage.removeItem('nova_token');
    this.currentUser = null;
    this.updateUI(null);
    if (showToastMsg) {
      UI.showToast('Logged out successfully', 'info');
    }
  },

  bindEvents() {
    const authBtn = document.getElementById('auth-btn');
    const userDropdown = document.getElementById('user-dropdown');
    const authModal = document.getElementById('auth-modal');
    const authCloseBtn = document.getElementById('auth-close-btn');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const logoutBtn = document.getElementById('logout-btn');

    // Click on Auth Nav button
    authBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.currentUser) {
        // Toggle dropdown
        userDropdown?.classList.toggle('show');
      } else {
        UI.openModal('auth-modal');
      }
    });

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      if (userDropdown && !userDropdown.contains(e.target) && !authBtn?.contains(e.target)) {
        userDropdown.classList.remove('show');
      }
    });

    // Close modal
    authCloseBtn?.addEventListener('click', () => UI.closeModal('auth-modal'));

    // Switch Tabs
    tabLogin?.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      loginForm.classList.add('active');
      registerForm.classList.remove('active');
    });

    tabRegister?.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      registerForm.classList.add('active');
      loginForm.classList.remove('active');
    });

    // Handle Forms Submit
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      await this.handleLogin(email, password);
    });

    registerForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value;
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;
      await this.handleRegister(name, email, password);
    });

    // Logout
    logoutBtn?.addEventListener('click', () => this.logout(true));
  }
};

window.Auth = Auth;
