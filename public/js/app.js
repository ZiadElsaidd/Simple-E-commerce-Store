// App Main Orchestrator

document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Initializing NOVA E-Commerce Experience...');

  // Initialize UI & Components
  Auth.init();
  Cart.init();
  Checkout.init();
  await ProductsApp.init();

  // Smooth scroll for nav brand / catalog links
  document.getElementById('logo-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  console.log('✨ NOVA Store initialized successfully!');
});
