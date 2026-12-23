(() => {
  'use strict';

  const API_URL = 'https://api.github.com/repos/banishwor/esei/releases/latest';
  const FALLBACK_URL = 'https://github.com/banishwor/esei/releases/latest';
  const THEME_KEY = 'esei-theme';
  const LIGHT_BG = '#ffffff';
  const DARK_BG = '#000000';

  const root = document.documentElement;
  const themeColorMeta = document.getElementById('theme-color-meta');

  function readSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function saveTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // Storage unavailable
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'light' ? LIGHT_BG : DARK_BG);
    }
    const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', label);
    });
  }

  applyTheme(readSavedTheme() || 'dark');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      applyTheme(next);
    });
  });

  // Copy share link button
  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    const labelSpan = btn.querySelector('span');
    const original = labelSpan ? labelSpan.textContent : 'Copy share link';
    let timer = null;

    btn.addEventListener('click', async () => {
      const url = btn.getAttribute('data-copy-url') || window.location.href;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const ta = document.createElement('textarea');
          ta.value = url;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        btn.classList.add('is-copied');
        const copiedLabel = btn.getAttribute('data-copied-label') || 'Link copied';
        if (labelSpan) labelSpan.textContent = copiedLabel;
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelSpan) labelSpan.textContent = original;
        }, 2000);
      } catch {
        if (labelSpan) labelSpan.textContent = original;
      }
    });
  });

  // Screenshot lightbox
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
    lightboxImg.alt = caption || 'Esei app screenshot';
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

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Support dialog
  const supportDialog = document.getElementById('support-dialog');
  const supportClose = document.getElementById('support-close');
  let supportTrigger = null;

  function openSupport(trigger) {
    if (!supportDialog) return;
    supportTrigger = trigger;
    supportDialog.hidden = false;
    document.body.style.overflow = 'hidden';
    if (supportClose) supportClose.focus();
  }

  function closeSupport() {
    if (!supportDialog || supportDialog.hidden) return;
    supportDialog.hidden = true;
    document.body.style.overflow = '';
    if (supportTrigger && typeof supportTrigger.focus === 'function') {
      supportTrigger.focus();
    }
    supportTrigger = null;
  }

  document.querySelectorAll('[data-support-open]').forEach((btn) => {
    btn.addEventListener('click', () => openSupport(btn));
  });

  if (supportClose) {
    supportClose.addEventListener('click', closeSupport);
  }

  if (supportDialog) {
    supportDialog.addEventListener('click', (e) => {
      if (e.target === supportDialog) closeSupport();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeSupport();
    } else if (e.key === 'Tab' && lightbox && !lightbox.hidden) {
      e.preventDefault();
      if (lightboxClose) lightboxClose.focus();
    } else if (e.key === 'Tab' && supportDialog && !supportDialog.hidden) {
      const focusables = Array.from(supportDialog.querySelectorAll('button'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Live GitHub release resolver
  const downloadLinks = document.querySelectorAll('[data-download-link]');
  const downloadLabel = document.getElementById('download-btn-label');
  const versionEl = document.getElementById('release-version');
  const assetEl = document.getElementById('release-asset');
  const sizeEl = document.getElementById('release-size');
  const dateEl = document.getElementById('release-date');
  const statusHint = document.getElementById('download-status');
  const autoBanner = document.getElementById('auto-download-banner');
  const notesDetails = document.getElementById('release-notes');
  const notesBody = document.getElementById('release-notes-body');

  const params = new URLSearchParams(window.location.search);
  const autoDownload = params.get('download') === 'auto';

  function formatSize(bytes) {
    if (!bytes || !Number.isFinite(bytes)) return '';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function pickApk(assets) {
    if (!Array.isArray(assets)) return null;
    const apks = assets.filter(
      (a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url
    );
    return apks.find((a) => a.name.includes('arm64')) || apks[0] || null;
  }

  function triggerDownload(url) {
    const a = document.createElement('a');
    a.href = url;
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const primaryBtn = document.getElementById('download-apk-btn');
  let resolvedUrl = primaryBtn ? primaryBtn.getAttribute('href') : FALLBACK_URL;

  async function loadLatestRelease() {
    if (autoDownload && autoBanner) {
      autoBanner.hidden = false;
      autoBanner.textContent = 'Checking for the latest Esei release…';
    }

    try {
      const res = await fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const tag = data.tag_name || data.name || 'Latest';
      const apk = pickApk(data.assets);
      const published = formatDate(data.published_at);

      if (versionEl) versionEl.textContent = tag;
      if (published && dateEl) dateEl.textContent = published;

      if (apk) {
        resolvedUrl = apk.browser_download_url;
        downloadLinks.forEach((link) => {
          link.setAttribute('href', resolvedUrl);
          link.setAttribute('download', apk.name);
        });
        if (downloadLabel) downloadLabel.textContent = `Download Esei ${tag}`;
        if (assetEl) assetEl.textContent = apk.name;
        if (sizeEl) sizeEl.textContent = formatSize(apk.size);
        if (statusHint) statusHint.textContent = `Direct APK download (${tag}, arm64-v8a) from GitHub Releases.`;

        if (autoDownload) {
          if (autoBanner) {
            autoBanner.textContent = `Starting download for Esei ${tag} (${formatSize(apk.size)}). If it does not begin, tap Download Esei ${tag} below.`;
          }
          triggerDownload(resolvedUrl);
        }
      } else if (autoDownload && autoBanner) {
        autoBanner.textContent = `No direct APK asset found for ${tag}. Tap below to open GitHub Releases.`;
      }

      if (typeof data.body === 'string' && data.body.trim() && notesDetails && notesBody) {
        notesBody.textContent = data.body.trim().slice(0, 3500);
        notesDetails.hidden = false;
      }
    } catch {
      if (statusHint) {
        statusHint.textContent = 'Direct link to the latest known release (GitHub API unavailable).';
      }
      if (autoDownload && autoBanner) {
        autoBanner.textContent = 'Starting download from the latest known release. If it does not begin, tap the button below.';
        triggerDownload(resolvedUrl || FALLBACK_URL);
      }
    }
  }

  // Replay card carousel controls
  const replayTrack = document.getElementById('replay-track');
  const replayPrev = document.getElementById('replay-prev');
  const replayNext = document.getElementById('replay-next');

  if (replayTrack && replayPrev && replayNext) {
    const updateReplayArrows = () => {
      const maxScroll = replayTrack.scrollWidth - replayTrack.clientWidth;
      replayPrev.disabled = replayTrack.scrollLeft <= 2;
      replayNext.disabled = replayTrack.scrollLeft >= maxScroll - 2;
    };

    const scrollReplay = (dir) => {
      const card = replayTrack.querySelector('.replay-card-btn');
      const step = card ? card.getBoundingClientRect().width + 18 : 340;
      replayTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    replayPrev.addEventListener('click', () => scrollReplay(-1));
    replayNext.addEventListener('click', () => scrollReplay(1));
    replayTrack.addEventListener('scroll', updateReplayArrows, { passive: true });
    window.addEventListener('resize', updateReplayArrows);
    updateReplayArrows();
  }

  if (downloadLinks.length > 0) {
    loadLatestRelease();
  }
})();
