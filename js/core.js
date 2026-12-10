(function () {
  'use strict';

  /**
   * Noyau commun des pages statiques : coquille du site, thème, modale produit,
   * modales d'administration et aiguillage des événements vers le JS de la page.
   */

  const ZH = window.ZH;
  const { updateBodyLock } = ZH;
  const { getProductById } = ZH.store;
  const {
    setActivePath,
    headerHtml,
    footerHtml,
    floatingWhatsAppHtml,
    productModalHtml,
  } = ZH.components;

  const pages = {};
  let currentPage = null;
  let currentPath = '/';
  let revealObserver = null;
  let toastTimer = null;

  const PATHS = {
    home: '/',
    collection: '/collection',
    about: '/a-propos',
    admin: '/admin',
  };

  /** Chaque page enregistre ses handlers avant le DOMContentLoaded. */
  ZH.registerPage = function registerPage(config) {
    pages[document.body.dataset.page] = config;
  };

  ZH.rerender = function rerender() {
    renderPage();
  };

  ZH.openOverlay = function openOverlay(html) {
    document.getElementById('overlay-root').innerHTML = html;
    updateBodyLock();
  };

  ZH.closeOverlay = function closeOverlay() {
    if (currentPage && typeof currentPage.closeOverlay === 'function') {
      currentPage.closeOverlay();
      return;
    }
    document.getElementById('overlay-root').innerHTML = '';
    updateBodyLock();
  };

  ZH.showToast = function showToast(message, type = 'success') {
    const root = document.getElementById('toast-root');
    if (!root) return;

    window.clearTimeout(toastTimer);
    root.innerHTML = `<div class="admin-toast${type === 'success' ? ' success' : ''}" role="status">${ZH.escapeHtml(message)}</div>`;
    toastTimer = window.setTimeout(() => { root.innerHTML = '' }, 3500);
  };

  /* --------------------------------------------------------------------------
     Modale de détail produit (hash #detail-<id>)
     -------------------------------------------------------------------------- */

  function syncProductModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;

    const match = /^#detail-(\d+)$/.exec(window.location.hash || '');
    const product = match ? getProductById(match[1]) : null;

    root.innerHTML = product ? productModalHtml(product) : '';
    updateBodyLock();
  }

  function closeProductModal() {
    if (!document.getElementById('modal-root')?.children.length) return;
    window.location.hash = '';
    syncProductModal();
  }

  /* --------------------------------------------------------------------------
     Rendu et animations
     -------------------------------------------------------------------------- */

  function setupReveal() {
    revealObserver?.disconnect();

    const elements = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('revealed'));
      return;
    }

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    elements.forEach((element) => revealObserver.observe(element));
  }

  function updateHeaderScroll() {
    document.getElementById('site-header')?.classList.toggle('header-scrolled', window.scrollY > 50);
  }

  function closeMobileMenu() {
    document.querySelector('.mobile-nav')?.classList.remove('active');
    document.querySelector('.nav-overlay')?.classList.remove('active');
    const button = document.querySelector('.burger-menu-btn');
    button?.classList.remove('is-open');
    button?.setAttribute('aria-expanded', 'false');
    button?.setAttribute('aria-label', 'Ouvrir le menu mobile');
  }

  function toggleMobileMenu(button) {
    const nav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.nav-overlay');
    if (!nav || !overlay) return;

    const open = !nav.classList.contains('active');
    nav.classList.toggle('active', open);
    overlay.classList.toggle('active', open);
    button.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fermer le menu mobile' : 'Ouvrir le menu mobile');
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      ZH.store.setTheme(next);
    } catch {
      // Le thème reste actif pour la session en cours.
    }
  }

  function renderPage() {
    if (!currentPage) return;

    currentPage.render();
    currentPage.mount?.();
    setupReveal();
    syncProductModal();
    updateHeaderScroll();
  }

  /* --------------------------------------------------------------------------
     Événements globaux
     -------------------------------------------------------------------------- */

  function handleGlobalClick(event) {
    const target = event.target.closest?.('[data-action]');
    if (!target) return;

    switch (target.dataset.action) {
      case 'theme-toggle':
        toggleTheme();
        return;
      case 'mobile-menu':
        toggleMobileMenu(target);
        return;
      case 'close-menu':
        closeMobileMenu();
        return;
      case 'close-modal':
        // Un clic à l'intérieur de la modale ne doit pas la fermer.
        if (target.classList.contains('modal-overlay') && event.target !== target) return;
        closeProductModal();
        return;
      case 'close-overlay':
        if (target.classList.contains('admin-modal-overlay') && event.target !== target) return;
        ZH.closeOverlay();
        return;
      default:
        break;
    }

    if (currentPage && typeof currentPage.handleClick === 'function') {
      currentPage.handleClick(target);
    }
  }

  function handleGlobalInput(event) {
    currentPage?.handleInput?.(event.target);
  }

  function handleGlobalChange(event) {
    currentPage?.handleChange?.(event.target);
  }

  function handleGlobalSubmit(event) {
    event.preventDefault();
    currentPage?.handleSubmit?.(event.target);
  }

  function handleGlobalKeydown(event) {
    if (event.key !== 'Escape') return;

    if (document.getElementById('overlay-root')?.children.length) {
      ZH.closeOverlay();
      return;
    }
    if (document.getElementById('modal-root')?.children.length) {
      closeProductModal();
      return;
    }
    closeMobileMenu();
  }

  /* --------------------------------------------------------------------------
     Initialisation
     -------------------------------------------------------------------------- */

  function boot() {
    const pageName = document.body.dataset.page || 'home';
    currentPage = pages[pageName];
    currentPath = PATHS[pageName] || '/';

    if (!currentPage) {
      console.error(`Aucun script pour la page « ${pageName} ».`);
      return;
    }

    setActivePath(currentPath);
    document.getElementById('header-root').innerHTML = headerHtml();
    document.getElementById('footer-root').innerHTML = footerHtml();
    document.getElementById('fab-root').innerHTML = pageName === 'admin' ? '' : floatingWhatsAppHtml();
    document.getElementById('app-main').classList.toggle('page-padded', pageName !== 'home');

    renderPage();
    closeMobileMenu();

    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('input', handleGlobalInput);
    document.addEventListener('change', handleGlobalChange);
    document.addEventListener('submit', handleGlobalSubmit);
    document.addEventListener('keydown', handleGlobalKeydown);
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    window.addEventListener('hashchange', syncProductModal);
  }

  if (document.readyState === 'complete') {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }
})();
