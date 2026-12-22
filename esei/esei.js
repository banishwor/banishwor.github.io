(() => {
  'use strict';

  const API_URL = 'https://api.github.com/repos/banishwor/esei/releases/latest';
  const FALLBACK_URL = 'https://github.com/banishwor/esei/releases/latest';
  const THEME_KEY = 'theme';
  const LIGHT_BG = '#f6f7f9';
  const DARK_BG = '#09090b';

  const root = document.documentElement;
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
      // Storage unavailable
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

  applyTheme(readSavedTheme() || (systemDark.matches ? 'dark' : 'light'));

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
    const original = labelSpan ? labelSpan.textContent : 'Copy Link';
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
        if (labelSpan) labelSpan.textContent = 'Link Copied';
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

  // Live GitHub release resolver
  const downloadBtn = document.getElementById('download-apk-btn');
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
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function pickApk(assets) {
    if (!Array.isArray(assets)) return null;
    const apks = assets.filter((a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url);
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

  let resolvedUrl = downloadBtn ? downloadBtn.getAttribute('href') : FALLBACK_URL;

  async function loadLatestRelease() {
    if (autoDownload && autoBanner) {
      autoBanner.hidden = false;
      autoBanner.textContent = 'Checking for the latest Esei APK release...';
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
        if (downloadBtn) {
          downloadBtn.setAttribute('href', resolvedUrl);
          downloadBtn.setAttribute('download', apk.name);
        }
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
        autoBanner.textContent = `Could not find a direct APK asset for ${tag}. Tap the button below to open GitHub Releases.`;
      }

      if (typeof data.body === 'string' && data.body.trim() && notesDetails && notesBody) {
        notesBody.textContent = data.body.trim().slice(0, 3500);
        notesDetails.hidden = false;
      }
    } catch {
      // Keep pre-seeded v1.11.2 fallback values silently
      if (statusHint) {
        statusHint.textContent = 'Using direct link to the latest known release (GitHub API unavailable).';
      }
      if (autoDownload && autoBanner) {
        autoBanner.textContent = 'Starting download from the latest known release link. If it does not begin, tap the button below.';
        triggerDownload(resolvedUrl || FALLBACK_URL);
      }
    }
  }

  loadLatestRelease();
})();
