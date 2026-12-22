(() => {
  'use strict';

  const THEME_KEY = 'theme';
  const LIGHT_BG = '#f6f7f9';
  const DARK_BG = '#09090b';
  const BLANK_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const bottomNav = document.querySelector('.mobile-bottom-nav');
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

  // Subtle sticky header elevation on scroll
  function updateHeaderShadow() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  updateHeaderShadow();
  window.addEventListener('scroll', updateHeaderShadow, { passive: true });

  // Accessible desktop Apps dropdown (click + ArrowUp/ArrowDown/Home/End + Escape)
  const dropdownBtn = document.getElementById('apps-dropdown-btn');
  const dropdownPanel = document.getElementById('apps-dropdown-menu');
  const dropdownLinks = dropdownPanel ? Array.from(dropdownPanel.querySelectorAll('a')) : [];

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

    dropdownBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && dropdownLinks.length > 0) {
        e.preventDefault();
        setDropdown(true);
        dropdownLinks[0].focus();
      } else if (e.key === 'ArrowUp' && dropdownLinks.length > 0) {
        e.preventDefault();
        setDropdown(true);
        dropdownLinks[dropdownLinks.length - 1].focus();
      }
    });

    dropdownPanel.addEventListener('keydown', (e) => {
      if (dropdownLinks.length === 0) return;
      const idx = dropdownLinks.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        dropdownLinks[(idx + 1) % dropdownLinks.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        dropdownLinks[(idx - 1 + dropdownLinks.length) % dropdownLinks.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        dropdownLinks[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        dropdownLinks[dropdownLinks.length - 1].focus();
      }
    });

    dropdownLinks.forEach((link) => {
      link.addEventListener('click', () => setDropdown(false));
    });

    document.addEventListener('click', (e) => {
      if (!dropdownPanel.contains(e.target) && !dropdownBtn.contains(e.target)) {
        setDropdown(false);
      }
    });

    dropdownBtn.addEventListener('focusout', (e) => {
      if (!dropdownPanel.contains(e.relatedTarget)) {
        setDropdown(false);
      }
    });

    dropdownPanel.addEventListener('focusout', (e) => {
      if (!dropdownPanel.contains(e.relatedTarget) && e.relatedTarget !== dropdownBtn) {
        setDropdown(false);
      }
    });
  }

  // Accessible mobile drawer + backdrop scrim
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  function setMobileMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !open;
    if (drawerBackdrop) drawerBackdrop.hidden = !open;
    document.body.classList.toggle('drawer-open', open);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      setMobileMenu(mobileMenu.hidden);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', () => {
        setMobileMenu(false);
        menuBtn.focus();
      });
    }
  }

  // Modal helpers (inert background + focus trap + focus return + scroll lock)
  let activeModal = null;
  let lastTrigger = null;

  function setBackgroundInert(isInert) {
    [header, mainEl, footerEl, bottomNav].forEach((el) => {
      if (!el) return;
      if (isInert) {
        el.setAttribute('inert', '');
      } else {
        el.removeAttribute('inert');
      }
    });
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.getClientRects().length > 0);
  }

  function openModal(modal, trigger) {
    if (!modal) return;
    if (activeModal && activeModal !== modal) {
      closeModal(activeModal);
    }
    setDropdown(false);
    if (mobileMenu && !mobileMenu.hidden) setMobileMenu(false);

    lastTrigger = trigger || document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    setBackgroundInert(true);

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
    setBackgroundInert(false);
    if (modal.id === 'lightbox-modal' && lightboxImg) {
      lightboxImg.src = BLANK_GIF;
      lightboxImg.alt = '';
    }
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

  // One-tap copy email button
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const labelSpan = btn.querySelector('span');
    const original = labelSpan ? labelSpan.textContent : 'Copy Email';
    let timer = null;

    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      if (!email) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        btn.classList.add('is-copied');
        if (labelSpan) labelSpan.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelSpan) labelSpan.textContent = original;
        }, 2000);
      } catch {
        if (labelSpan) labelSpan.textContent = email;
      }
    });
  });

  // Mobile bottom navigation active section tracking (clears in Hero & Footer)
  const bottomLinks = Array.from(document.querySelectorAll('.bottom-nav-link[data-section-link]'));
  if (bottomLinks.length > 0) {
    const trackedSections = bottomLinks
      .map((a) => document.getElementById(a.getAttribute('data-section-link')))
      .filter(Boolean);

    function setActiveBottomLink(id) {
      bottomLinks.forEach((a) => {
        if (id && a.getAttribute('data-section-link') === id) {
          a.setAttribute('aria-current', 'location');
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }

    function updateBottomNavOnScroll() {
      const headerH = header ? header.offsetHeight : 64;
      const probeY = window.scrollY + headerH + Math.min(window.innerHeight * 0.28, 220);

      if (trackedSections.length === 0) return;
      const firstTop = trackedSections[0].offsetTop;
      const last = trackedSections[trackedSections.length - 1];
      const lastBottom = last.offsetTop + last.offsetHeight;

      if (probeY < firstTop || probeY > lastBottom) {
        setActiveBottomLink(null);
        return;
      }

      let currentId = trackedSections[0].id;
      for (const sec of trackedSections) {
        if (sec.offsetTop <= probeY) {
          currentId = sec.id;
        }
      }
      setActiveBottomLink(currentId);
    }

    updateBottomNavOnScroll();
    window.addEventListener('scroll', updateBottomNavOnScroll, { passive: true });
    window.addEventListener('resize', updateBottomNavOnScroll, { passive: true });
  }

  // Mobile carousel dot indicators & swipe counter sync
  document.querySelectorAll('[data-carousel]').forEach((track) => {
    const key = track.getAttribute('data-carousel');
    const dotsWrap = document.querySelector(`[data-dots-for="${key}"]`);
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.carousel-dot')) : [];
    const cue = track.previousElementSibling;
    const counter = cue && cue.classList.contains('carousel-cue') ? cue.children[1] : null;
    const cards = Array.from(track.children);
    if (cards.length === 0) return;

    function syncCarousel() {
      const trackLeft = track.getBoundingClientRect().left;
      let closest = 0;
      let minDist = Infinity;
      cards.forEach((card, i) => {
        const dist = Math.abs(card.getBoundingClientRect().left - trackLeft - 16);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === closest));
      if (counter) counter.textContent = `${closest + 1} of ${cards.length}`;
    }

    track.addEventListener('scroll', syncCarousel, { passive: true });
  });
})();
