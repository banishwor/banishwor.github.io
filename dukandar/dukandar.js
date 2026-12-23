(() => {
  'use strict';

  const THEME_KEY = 'dukandar-theme';
  const LIGHT_BG = '#f8f7f4';
  const DARK_BG = '#0c1017';

  const root = document.documentElement;
  const themeColorMeta = document.getElementById('theme-color-meta');

  function readSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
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
    });
  }

  applyTheme(readSavedTheme() || 'light');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Storage unavailable
      }
      applyTheme(next);
    });
  });

  // Copy code snippet
  const copyCodeBtn = document.getElementById('copy-code-btn');
  const codeSnippet = document.getElementById('code-snippet');
  if (copyCodeBtn && codeSnippet) {
    copyCodeBtn.addEventListener('click', async () => {
      const text = codeSnippet.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        copyCodeBtn.classList.add('is-copied');
        copyCodeBtn.textContent = 'Copied';
        setTimeout(() => {
          copyCodeBtn.classList.remove('is-copied');
          copyCodeBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        copyCodeBtn.textContent = 'Copy';
      }
    });
  }

  // Accessible screenshot lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg) return;
    const src = trigger.getAttribute('data-lightbox-src');
    const caption = trigger.getAttribute('data-lightbox-caption') || '';
    if (!src) return;
    lastTrigger = trigger;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Dukandar by Bani screenshot';
    if (lightboxCaption) lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.removeAttribute('src');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'Tab' && lightbox && !lightbox.hidden) {
      e.preventDefault();
      if (lightboxClose) lightboxClose.focus();
    }
  });
})();
