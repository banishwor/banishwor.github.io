(() => {
  'use strict';

  const THEME_KEY = 'theme';
  const LIGHT_BG = '#f6f7f9';
  const DARK_BG = '#09090b';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const themeColorMeta = document.getElementById('theme-color-meta');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function readSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  function saveTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // Storage unavailable in strict privacy contexts
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? DARK_BG : LIGHT_BG);
    }
    const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
  }

  const initialTheme = readSavedTheme() || (systemDark.matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      applyTheme(next);
    });
  });

  if (typeof systemDark.addEventListener === 'function') {
    systemDark.addEventListener('change', (e) => {
      if (!readSavedTheme()) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  // Subtle header elevation when scrolled
  if (header) {
    const syncHeaderScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeaderScroll();
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  }

  // Accessible desktop Apps dropdown
  const dropdownBtn = document.getElementById('apps-dropdown-btn');
  const dropdownPanel = document.getElementById('apps-dropdown-menu');

  function setDropdown(open) {
    if (!dropdownBtn || !dropdownPanel) return;
    dropdownBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    dropdownPanel.classList.toggle('is-open', open);
  }

  if (dropdownBtn && dropdownPanel) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDropdown(dropdownBtn.getAttribute('aria-expanded') !== 'true');
    });

    dropdownBtn.addEventListener('focusout', (e) => {
      if (!dropdownPanel.contains(e.relatedTarget) && e.relatedTarget !== dropdownBtn) {
        setDropdown(false);
      }
    });

    dropdownPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDropdown(false));
    });

    document.addEventListener('click', (e) => {
      if (!dropdownPanel.contains(e.target) && !dropdownBtn.contains(e.target)) {
        setDropdown(false);
      }
    });

    dropdownPanel.addEventListener('focusout', (e) => {
      if (!dropdownPanel.contains(e.relatedTarget) && e.relatedTarget !== dropdownBtn) {
        setDropdown(false);
      }
    });
  }

  // Accessible mobile drawer
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMobileMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !open;
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      setMobileMenu(mobileMenu.hidden);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  // Generic modal helper (focus trap + return + body scroll lock)
  let activeModal = null;
  let lastTrigger = null;

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.getClientRects().length > 0);
  }

  function openModal(modal, trigger) {
    if (!modal) return;
    lastTrigger = trigger || document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) {
      closeBtn.focus();
    } else {
      const items = getFocusable(modal);
      if (items[0]) items[0].focus();
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    activeModal = null;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  // iOS PWA modal
  const iosModal = document.getElementById('ios-modal');
  const openIosBtn = document.getElementById('open-ios-pwa-btn');
  if (openIosBtn && iosModal) {
    openIosBtn.addEventListener('click', () => openModal(iosModal, openIosBtn));
  }

  // Screenshot lightbox
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      const thumb = trigger.querySelector('img');
      lightboxImg.src = trigger.getAttribute('data-lightbox-src');
      lightboxImg.alt = trigger.getAttribute('data-lightbox-alt') || '';
      if (thumb) {
        const w = thumb.getAttribute('width');
        const h = thumb.getAttribute('height');
        if (w && h) {
          lightboxImg.setAttribute('width', w);
          lightboxImg.setAttribute('height', h);
        }
      }
      lightboxCaption.textContent = trigger.getAttribute('data-lightbox-alt') || '';
      openModal(lightbox, trigger);
    });
  });

  // Wire close buttons & backdrop clicks
  document.querySelectorAll('.modal-backdrop').forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(modal));
    });
  });

  // Global keyboard handler (Escape + focus trap)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeModal) {
        closeModal(activeModal);
      } else if (dropdownPanel && dropdownPanel.classList.contains('is-open')) {
        setDropdown(false);
        dropdownBtn?.focus();
      } else if (mobileMenu && !mobileMenu.hidden) {
        setMobileMenu(false);
        menuBtn?.focus();
      }
      return;
    }

    if (e.key === 'Tab' && activeModal) {
      const items = getFocusable(activeModal);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Mobile bottom navigation active section tracking
  const bottomLinks = Array.from(document.querySelectorAll('.bottom-nav-link[data-section-link]'));
  if (bottomLinks.length > 0 && 'IntersectionObserver' in window) {
    const linkById = new Map(bottomLinks.map((a) => [a.getAttribute('data-section-link'), a]));
    const sections = Array.from(linkById.keys())
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function setActiveBottomLink(id) {
      bottomLinks.forEach((a) => {
        if (a.getAttribute('data-section-link') === id) {
          a.setAttribute('aria-current', 'true');
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveBottomLink(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
})();
