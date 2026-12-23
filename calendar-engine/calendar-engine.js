(() => {
  'use strict';

  const THEME_KEY = 'calendar-engine-theme';
  const DARK_BG = '#070a12';
  const LIGHT_BG = '#faf8f4';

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
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Storage unavailable
      }
      applyTheme(next);
    });
  });

  // Quickstart tabs
  const SNIPPETS = {
    cli: `pip install git+https://github.com/banishwor/meitei-calendar-engine\n\nmeitei-calendar 2028            # writes calendar_2028.json\nmeitei-calendar 2029 --rich     # adds intercalary & merged flags`,
    python: `from meitei_calendar import generate_year\n\nfor day in generate_year(2029):\n    print(day["gregorian"], day["month"], day["day"])`,
    cdn: `# Replace {year} with any year from 1950 to 2099\nhttps://cdn.jsdelivr.net/gh/banishwor/meitei-calendar-engine@main/data/calendar_2026.json\n\n# GitHub Raw fallback\nhttps://raw.githubusercontent.com/banishwor/meitei-calendar-engine/main/data/calendar_2026.json`,
  };

  const codeDisplay = document.getElementById('code-display');
  const copyCodeBtn = document.getElementById('copy-code-btn');
  let activeTab = 'cli';

  function setTab(key) {
    activeTab = key;
    if (codeDisplay) codeDisplay.textContent = SNIPPETS[key] || '';
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
  }

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.getAttribute('data-tab')));
  });

  async function copyText(text, btn, originalLabel) {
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
      btn.classList.add('is-copied');
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = originalLabel;
      }, 1800);
    } catch {
      btn.textContent = originalLabel;
    }
  }

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', () => copyText(SNIPPETS[activeTab], copyCodeBtn, 'Copy'));
  }

  setTab('cli');

  // Live Date Explorer (1950–2099)
  const datePicker = document.getElementById('date-picker');
  const phaseSvg = document.getElementById('phase-svg');
  const resultGreg = document.getElementById('result-gregorian');
  const resultMeitei = document.getElementById('result-meitei');
  const resultBadges = document.getElementById('result-badges');
  const resultNote = document.getElementById('result-note');
  const resultJson = document.getElementById('result-json');
  const copyJsonBtn = document.getElementById('copy-json-btn');

  const CDN_BASE = 'https://cdn.jsdelivr.net/gh/banishwor/meitei-calendar-engine@main/data';
  const RAW_BASE = 'https://raw.githubusercontent.com/banishwor/meitei-calendar-engine/main/data';
  const yearCache = new Map();
  let lastJsonText = '{}';

  function titleCaseMonth(str) {
    return String(str || '')
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join('–');
  }

  function formatGregorian(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  }

  function firstDayNum(day) {
    return Array.isArray(day) ? day[0] : day;
  }

  function lastDayNum(day) {
    return Array.isArray(day) ? day[day.length - 1] : day;
  }

  // Detect whether a date falls inside the first (leap / adhik) cycle of a repeated month
  function isLeapDay(records, index) {
    const entry = records[index];
    if (!entry || entry.month.includes('-')) return false;
    const month = entry.month;
    // Collect the contiguous run containing index
    let start = index;
    while (start > 0 && records[start - 1].month === month) start--;
    let end = index;
    while (end < records.length - 1 && records[end + 1].month === month) end++;
    if (end - start < 40) return false; // Single normal month is 29–30 days
    for (let i = start + 1; i <= end; i++) {
      if (firstDayNum(records[i].day) < lastDayNum(records[i - 1].day)) {
        return index < i;
      }
    }
    return false;
  }

  function renderMoonPhase(thaban) {
    if (!phaseSvg) return;
    const cx = 40;
    const cy = 40;
    const r = 26;
    const n = Math.max(1, Math.min(30, Number(thaban) || 1));
    // 1..15 waxing (New -> Full), 16..30 waning (Full -> New)
    const phase = n / 30;
    const illum = 0.5 * (1 - Math.cos(2 * Math.PI * phase));
    const waxing = phase <= 0.5;
    const rx = Math.abs(Math.cos(2 * Math.PI * phase)) * r;
    const sweepOuter = waxing ? 1 : 0;
    const sweepInner = illum > 0.5 ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
    const d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;

    phaseSvg.textContent = '';
    const ns = 'http://www.w3.org/2000/svg';

    const ring = document.createElementNS(ns, 'circle');
    ring.setAttribute('cx', String(cx));
    ring.setAttribute('cy', String(cy));
    ring.setAttribute('r', String(r));
    ring.setAttribute('fill', 'rgba(255,255,255,0.04)');
    ring.setAttribute('stroke', 'var(--accent)');
    ring.setAttribute('stroke-opacity', '0.45');
    ring.setAttribute('stroke-width', '1.2');
    phaseSvg.appendChild(ring);

    if (n === 15) {
      const full = document.createElementNS(ns, 'circle');
      full.setAttribute('cx', String(cx));
      full.setAttribute('cy', String(cy));
      full.setAttribute('r', String(r));
      full.setAttribute('fill', 'var(--text)');
      phaseSvg.appendChild(full);
    } else if (n !== 30) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'var(--text)');
      phaseSvg.appendChild(path);
    }
  }

  async function fetchYear(year) {
    if (yearCache.has(year)) return yearCache.get(year);
    const urls = [`${CDN_BASE}/calendar_${year}.json`, `${RAW_BASE}/calendar_${year}.json`];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data)) {
          yearCache.set(year, data);
          return data;
        }
      } catch {
        // Try next source
      }
    }
    throw new Error(`Could not load calendar_${year}.json`);
  }

  function addBadge(text, cls) {
    const span = document.createElement('span');
    span.className = `badge ${cls}`;
    span.textContent = text;
    resultBadges.appendChild(span);
  }

  async function showDate(iso, syncUrl = false) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
    const year = Number(iso.slice(0, 4));
    if (year < 1950 || year > 2099) return;
    if (syncUrl) updateQueryDate(iso);

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-preset') === iso);
    });

    if (resultGreg) resultGreg.textContent = formatGregorian(iso);
    if (resultMeitei) resultMeitei.textContent = 'Computing…';
    if (resultBadges) resultBadges.textContent = '';
    if (resultNote) resultNote.textContent = '';

    try {
      const records = await fetchYear(year);
      const idx = records.findIndex((r) => r.gregorian === iso);
      if (idx === -1) throw new Error('Date not found in dataset');
      const entry = records[idx];
      const isPair = Array.isArray(entry.day);
      const isMerged = entry.month.includes('-');
      const isLeap = isLeapDay(records, idx);
      const dayLabel = isPair ? entry.day.join(' & ') : String(entry.day);
      const monthLabel = titleCaseMonth(entry.month);

      renderMoonPhase(lastDayNum(entry.day));

      if (resultMeitei) {
        resultMeitei.textContent = `${isLeap ? 'Leap ' : ''}${monthLabel} ${dayLabel}`;
      }

      if (resultBadges) {
        if (isMerged) addBadge('Merged month (Kshaya)', 'badge--merged');
        if (isLeap) addBadge('Leap month (Adhik)', 'badge--leap');
        if (isPair) addBadge(`Pair day [${entry.day.join(', ')}]`, 'badge--pair');
        if (entry.month === 'SAJIBU' && (entry.day === 1 || (isPair && entry.day.includes(1))) && !isLeap) {
          addBadge('Cheiraoba · Meitei New Year', 'badge--leap');
        }
        if (!isPair && !isLeap && !isMerged) addBadge('Standard lunar day', 'badge--ok');
      }

      if (resultNote) {
        if (isMerged) {
          resultNote.textContent = 'Two solar sign changes fell inside a single moon cycle in winter 1982–83 — the only merged month in the entire 1950–2099 dataset.';
        } else if (isLeap) {
          resultNote.textContent = `This lunar cycle passed with no solar sign change, so it repeats ${monthLabel} before the regular month begins.`;
        } else if (isPair) {
          resultNote.textContent = 'One lunar day began and ended between two Imphal sunrises, so both thaban numbers share this civil date.';
        } else {
          resultNote.textContent = `Thaban ${entry.day} of ${monthLabel}, measured from the centre of the Sun crossing the Imphal horizon.`;
        }
      }

      lastJsonText = JSON.stringify(entry);
      if (resultJson) resultJson.textContent = lastJsonText;
    } catch {
      if (resultMeitei) resultMeitei.textContent = 'Offline / unavailable';
      if (resultNote) resultNote.textContent = 'Could not reach jsDelivr CDN or GitHub Raw right now. Try again when online.';
      lastJsonText = '{}';
      if (resultJson) resultJson.textContent = lastJsonText;
    }
  }

  if (copyJsonBtn) {
    copyJsonBtn.addEventListener('click', () => copyText(lastJsonText, copyJsonBtn, 'Copy JSON'));
  }

  const copyCreditBtn = document.getElementById('copy-credit-btn');
  const creditSnippet = document.getElementById('credit-snippet');
  if (copyCreditBtn && creditSnippet) {
    copyCreditBtn.addEventListener('click', () => copyText(creditSnippet.textContent.trim(), copyCreditBtn, 'Copy credit'));
  }

  const copyDateLinkBtn = document.getElementById('copy-date-link-btn');
  if (copyDateLinkBtn && datePicker) {
    copyDateLinkBtn.addEventListener('click', () => {
      const iso = datePicker.value;
      const shareUrl = iso
        ? `https://banishwor.github.io/calendar-engine/?date=${encodeURIComponent(iso)}`
        : 'https://banishwor.github.io/calendar-engine/';
      copyText(shareUrl, copyDateLinkBtn, 'Copy link');
    });
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iso = btn.getAttribute('data-preset');
      if (datePicker) datePicker.value = iso;
      showDate(iso, true);
    });
  });

  function updateQueryDate(iso) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('date', iso);
      window.history.replaceState({}, '', url);
    } catch {
      // Ignore history errors in restricted contexts (e.g. file:// or srcdoc)
    }
  }

  if (datePicker) {
    datePicker.addEventListener('change', () => showDate(datePicker.value, true));
    let initial = null;
    try {
      const q = new URLSearchParams(window.location.search).get('date');
      if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
        const qy = Number(q.slice(0, 4));
        if (qy >= 1950 && qy <= 2099) initial = q;
      }
    } catch {
      // Ignore URL parsing errors
    }
    if (!initial) {
      const today = new Date();
      const clampYear = Math.min(2099, Math.max(1950, today.getFullYear()));
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      initial = `${clampYear}-${mm}-${dd}`;
    }
    datePicker.value = initial;
    showDate(initial, false);
  }
})();
