document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. MOBILE NAVIGATION MENU
  // ==========================================================================
  const burgerMenuBtn = document.querySelector('.burger-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  const navOverlay = document.querySelector('.nav-overlay');
  
  if (burgerMenuBtn && mobileNav && navOverlay) {
    const toggleMenu = () => {
      const isOpen = mobileNav.classList.contains('active');
      mobileNav.classList.toggle('active');
      navOverlay.classList.toggle('active');
      
      // Update ARIA attributes
      burgerMenuBtn.setAttribute('aria-expanded', !isOpen);
      
      // Toggle burger menu icon / close icon inside button
      const menuIcon = burgerMenuBtn.querySelector('.menu-icon');
      const closeIcon = burgerMenuBtn.querySelector('.close-icon');
      if (menuIcon && closeIcon) {
        if (isOpen) {
          menuIcon.style.display = 'block';
          closeIcon.style.display = 'none';
        } else {
          menuIcon.style.display = 'none';
          closeIcon.style.display = 'block';
        }
      }
    };

    burgerMenuBtn.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', toggleMenu);
    
    // Close mobile menu on clicking any links
    const mobileLinks = mobileNav.querySelectorAll('.nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (mobileNav.classList.contains('active')) {
          toggleMenu();
        }
      });
    });
  }

  // ==========================================================================
  // 2. THEME SWITCHER (LIGHT / DARK MODE)
  // ==========================================================================
  const themeToggleBtn = document.querySelector('.theme-toggle-btn');
  
  if (themeToggleBtn) {
    // Get saved theme or check system preferences
    const getSavedTheme = () => {
      const localTheme = localStorage.getItem('theme');
      if (localTheme) return localTheme;
      
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    };

    const currentTheme = getSavedTheme();
    document.documentElement.setAttribute('data-theme', currentTheme);

    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('theme', nextTheme);
    });
  }

  // ==========================================================================
  // 3. HEADER SCROLL EFFECT
  // ==========================================================================
  const header = document.querySelector('.header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Call once initially in case page is refreshed while scrolled

  // ==========================================================================
  // 4. SCROLL REVEAL ANIMATIONS
  // ==========================================================================
  const revealElements = document.querySelectorAll('[data-reveal]');
  
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Once revealed, we don't need to observe it anymore
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px' // Trigger slightly before element enters viewport
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback: immediately show elements if observer isn't supported
    revealElements.forEach(element => {
      element.classList.add('revealed');
    });
  }
});
