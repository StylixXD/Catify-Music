(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Aurora Mesh Palette Cycling (every 8 s, 5 s CSS @property blend)
     ------------------------------------------------------------------------ */
  const MOODS = {
    'apple-tv': { label: 'Apple Tv', colors: ['#334155', '#1e293b', '#475569'] },
    'frost': { label: 'Frost Glass', colors: ['#0ea5e9', '#38bdf8', '#312e81'] },
    'remix': { label: 'Frost Remix', colors: ['#6366f1', '#06b6d4', '#1e1b4b'] },
    'carnaval': { label: 'Carnaval', colors: ['#f43f5e', '#f59e0b', '#8b5cf6'] },
    'catify': { label: 'Catify Music', colors: ['#ffd84d', '#e11d48', '#2563eb'] },
    'classic': { label: 'Classic', colors: ['#52525b', '#27272a', '#3f3f46'] },
  };

  const AUTO_PALETTES = [
    ['#e11d48', '#4f46e5', '#0891b2'],
    ['#ffd84d', '#e11d48', '#2563eb'],
    ['#0ea5e9', '#38bdf8', '#312e81'],
    ['#f43f5e', '#f59e0b', '#8b5cf6'],
    ['#10b981', '#0284c7', '#6d28d9'],
  ];

  let autoIndex = 0;
  let moodLocked = false;
  let cycleTimer = null;

  function applyPalette([b1, b2, b3]) {
    root.style.setProperty('--b1', b1);
    root.style.setProperty('--b2', b2);
    root.style.setProperty('--b3', b3);
  }

  function startCycle() {
    stopCycle();
    if (moodLocked || reducedMotion.matches) return;
    cycleTimer = window.setInterval(() => {
      if (document.hidden || moodLocked || reducedMotion.matches) return;
      autoIndex = (autoIndex + 1) % AUTO_PALETTES.length;
      applyPalette(AUTO_PALETTES[autoIndex]);
    }, 8000);
  }

  function stopCycle() {
    if (cycleTimer !== null) {
      window.clearInterval(cycleTimer);
      cycleTimer = null;
    }
  }

  const moodButtons = document.querySelectorAll('[data-mood]');
  const moodNote = document.getElementById('moodNote');
  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.mood;
      moodButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (id === 'auto') {
        moodLocked = false;
        applyPalette(AUTO_PALETTES[autoIndex]);
        if (moodNote) {
          moodNote.textContent = reducedMotion.matches
            ? 'Reduced motion is on — showing a calm static palette.'
            : 'Cycling palettes every 8 seconds with a 5-second blend.';
        }
        startCycle();
      } else if (MOODS[id]) {
        moodLocked = true;
        stopCycle();
        applyPalette(MOODS[id].colors);
        if (moodNote) {
          moodNote.textContent = `Mood locked to ${MOODS[id].label}. Choose Auto cycle anytime.`;
        }
      }
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCycle();
    else startCycle();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) stopCycle();
    else startCycle();
  });
  startCycle();

  /* ------------------------------------------------------------------------
     2. Kinetic Per-Letter Bounce Splitting (screen-reader safe via aria-label)
     ------------------------------------------------------------------------ */
  function splitBounceHeading(el) {
    if (!el || el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    if (!el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.trim().length > 0) textNodes.push(node);
    }
    textNodes.forEach((tNode) => {
      const frag = document.createDocumentFragment();
      const parts = tNode.textContent.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        const word = document.createElement('span');
        word.className = 'word';
        word.setAttribute('aria-hidden', 'true');
        Array.from(part).forEach((ch) => {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          word.appendChild(s);
        });
        frag.appendChild(word);
      });
      tNode.replaceWith(frag);
    });
  }

  document.querySelectorAll('.bounce-heading').forEach(splitBounceHeading);

  /* ------------------------------------------------------------------------
     3. White Cat Logo Mouse Tilt (smooth rAF lerp, fine pointer only)
     ------------------------------------------------------------------------ */
  const catTilt = document.getElementById('catTilt');
  if (catTilt && finePointer.matches && !reducedMotion.matches) {
    let targetRx = 0, targetRy = 0;
    let curRx = 0, curRy = 0;
    let rafId = null;

    function tickTilt() {
      curRx += (targetRx - curRx) * 0.12;
      curRy += (targetRy - curRy) * 0.12;
      catTilt.style.setProperty('--cat-rx', `${curRx.toFixed(2)}deg`);
      catTilt.style.setProperty('--cat-ry', `${curRy.toFixed(2)}deg`);
      if (Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
        rafId = window.requestAnimationFrame(tickTilt);
      } else {
        rafId = null;
      }
    }

    function queueTilt(rx, ry) {
      targetRx = Math.max(-12, Math.min(12, rx));
      targetRy = Math.max(-14, Math.min(14, ry));
      if (rafId === null) rafId = window.requestAnimationFrame(tickTilt);
    }

    document.addEventListener('pointermove', (e) => {
      const rect = catTilt.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.45, 220);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.45, 220);
      queueTilt(-dy * 11, dx * 13);
    }, { passive: true });

    document.addEventListener('pointerleave', () => queueTilt(0, 0), { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Pointer-Tracking Glow on Frosted Glass Cards
     ------------------------------------------------------------------------ */
  if (finePointer.matches) {
    let pendingCard = null;
    let pendingEvt = null;
    let glowRaf = null;

    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.glass');
      if (!card) return;
      pendingCard = card;
      pendingEvt = e;
      if (glowRaf === null) {
        glowRaf = window.requestAnimationFrame(() => {
          glowRaf = null;
          if (!pendingCard || !pendingEvt) return;
          const r = pendingCard.getBoundingClientRect();
          pendingCard.style.setProperty('--mx', `${(pendingEvt.clientX - r.left).toFixed(1)}px`);
          pendingCard.style.setProperty('--my', `${(pendingEvt.clientY - r.top).toFixed(1)}px`);
        });
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. Scroll Progress Bar Fallback (when native scroll() timeline unavailable)
     ------------------------------------------------------------------------ */
  const hasNativeScrollTimeline =
    window.CSS &&
    CSS.supports('(animation-timeline: scroll()) and (animation-range: entry)');

  if (!hasNativeScrollTimeline) {
    let pRaf = null;
    function updateScrollProgress() {
      pRaf = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty('--scroll-p', p.toFixed(4));
    }
    window.addEventListener('scroll', () => {
      if (pRaf === null) pRaf = window.requestAnimationFrame(updateScrollProgress);
    }, { passive: true });
    updateScrollProgress();
  }

  /* ------------------------------------------------------------------------
     6. Sharpen-and-Rise Card Reveals (never leaves elements stuck hidden)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('is-pending');
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
      } else {
        el.classList.add('is-pending');
        io.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Feature Ribbon Pause Toggle (WCAG 2.2.2)
     ------------------------------------------------------------------------ */
  const ribbon = document.getElementById('ribbon');
  const ribbonToggle = document.getElementById('ribbonToggle');
  if (ribbon && ribbonToggle) {
    ribbonToggle.addEventListener('click', () => {
      const paused = ribbon.classList.toggle('is-paused');
      ribbonToggle.textContent = paused ? 'Resume ticker' : 'Pause ticker';
    });
  }

  /* ------------------------------------------------------------------------
     8. Glass Player Demo (spinning vinyl + lyric lines lighting + Pause)
     ------------------------------------------------------------------------ */
  const demoCard = document.getElementById('demoCard');
  const demoToggle = document.getElementById('demoToggle');
  const demoToggleLabel = document.getElementById('demoToggleLabel');
  const demoToggleIcon = document.getElementById('demoToggleIcon');
  const lyricLines = Array.from(document.querySelectorAll('#lyricsStage .lyric-line'));
  const demoProgressFill = document.getElementById('demoProgressFill');

  let demoPlaying = !reducedMotion.matches;
  let lyricIdx = 0;
  let lyricTimer = null;

  function renderDemoState() {
    if (demoCard) demoCard.classList.toggle('is-paused', !demoPlaying);
    if (demoToggleLabel) demoToggleLabel.textContent = demoPlaying ? 'Pause' : 'Play';
    if (demoToggleIcon) {
      demoToggleIcon.innerHTML = demoPlaying
        ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
        : '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>';
    }
    lyricLines.forEach((line, i) => line.classList.toggle('is-lit', i === lyricIdx));
    if (demoProgressFill && lyricLines.length) {
      const pct = ((lyricIdx + 1) / lyricLines.length) * 100;
      demoProgressFill.style.setProperty('--demo-p', `${pct}%`);
    }
  }

  function startLyricLoop() {
    if (lyricTimer !== null) window.clearInterval(lyricTimer);
    if (!demoPlaying) return;
    lyricTimer = window.setInterval(() => {
      if (document.hidden || !demoPlaying) return;
      lyricIdx = (lyricIdx + 1) % lyricLines.length;
      renderDemoState();
    }, 2600);
  }

  if (demoToggle) {
    demoToggle.addEventListener('click', () => {
      demoPlaying = !demoPlaying;
      renderDemoState();
      if (demoPlaying) startLyricLoop();
      else if (lyricTimer !== null) {
        window.clearInterval(lyricTimer);
        lyricTimer = null;
      }
    });
  }

  renderDemoState();
  startLyricLoop();

  /* ------------------------------------------------------------------------
     9. Interactive 10-Band Equalizer (exact curves from src/audio/eq.rs)
     ------------------------------------------------------------------------ */
  const EQ_BANDS = ['31', '63', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
  const EQ_PRESETS = {
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bass: [6, 5, 4, 2, 0.5, 0, 0, 0, 0, 0],
    vocals: [-2, -2, -1, 0, 2, 3, 3, 2, 0, -1],
  };

  const eqGrid = document.getElementById('eqGrid');
  const eqLine = document.getElementById('eqLine');
  const eqArea = document.getElementById('eqArea');
  const eqPresetButtons = document.querySelectorAll('[data-eq]');
  const eqInputs = [];
  const eqReadouts = [];

  function formatDb(v) {
    const num = Number(v);
    if (Math.abs(num) < 0.05) return '0 dB';
    return `${num > 0 ? '+' : ''}${num % 1 === 0 ? num : num.toFixed(1)} dB`;
  }

  function updateEqCurve() {
    if (!eqLine || !eqArea || !eqInputs.length) return;
    const pts = eqInputs.map((inp, i) => {
      const val = Number(inp.value);
      const x = (i / (eqInputs.length - 1)) * 1000;
      const y = 50 - (val / 12) * 38;
      return [x, y];
    });
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const cx = (x1 + x2) / 2;
      d += ` C${cx.toFixed(1)} ${y1.toFixed(1)} ${cx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    eqLine.setAttribute('d', d);
    eqArea.setAttribute('d', `${d} L1000 100 L0 100 Z`);
  }

  function syncEqSlider(idx) {
    const inp = eqInputs[idx];
    const out = eqReadouts[idx];
    if (!inp || !out) return;
    const val = Number(inp.value);
    const pct = ((val + 12) / 24) * 100;
    inp.style.setProperty('--pct', `${pct}%`);
    const label = formatDb(val);
    inp.setAttribute('aria-valuetext', label);
    out.textContent = label.replace(' dB', '');
  }

  function matchEqPreset() {
    const cur = eqInputs.map((i) => Number(i.value));
    eqPresetButtons.forEach((btn) => {
      const curve = EQ_PRESETS[btn.dataset.eq];
      const isMatch = curve && curve.every((v, idx) => Math.abs(v - cur[idx]) < 0.05);
      btn.setAttribute('aria-pressed', String(Boolean(isMatch)));
    });
  }

  if (eqGrid) {
    EQ_BANDS.forEach((freq, idx) => {
      const col = document.createElement('div');
      col.className = 'eq-band';

      const readout = document.createElement('span');
      readout.className = 'eq-val';
      readout.textContent = '0';

      const slot = document.createElement('div');
      slot.className = 'eq-slider-slot';

      const inp = document.createElement('input');
      inp.type = 'range';
      inp.className = 'eq-slider';
      inp.id = `eq-band-${idx}`;
      inp.min = '-12';
      inp.max = '12';
      inp.step = '0.5';
      inp.value = '0';
      inp.setAttribute('aria-label', `${freq} Hz gain`);
      inp.addEventListener('input', () => {
        syncEqSlider(idx);
        updateEqCurve();
        matchEqPreset();
      });

      const label = document.createElement('label');
      label.className = 'eq-freq';
      label.setAttribute('for', inp.id);
      label.textContent = freq;

      slot.appendChild(inp);
      col.append(readout, slot, label);
      eqGrid.appendChild(col);

      eqInputs.push(inp);
      eqReadouts.push(readout);
      syncEqSlider(idx);
    });
    updateEqCurve();
  }

  eqPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const curve = EQ_PRESETS[btn.dataset.eq];
      if (!curve) return;
      curve.forEach((val, idx) => {
        if (eqInputs[idx]) {
          eqInputs[idx].value = String(val);
          syncEqSlider(idx);
        }
      });
      updateEqCurve();
      matchEqPreset();
    });
  });

  /* ------------------------------------------------------------------------
     10. OS Detection & Live GitHub Releases Matching (StylixXD/Catify-Music)
     ------------------------------------------------------------------------ */
  const REPO = 'StylixXD/Catify-Music';
  const RELEASES_URL = `https://github.com/${REPO}/releases`;
  const downloadBtn = document.getElementById('downloadBtn');
  const downloadLabel = document.getElementById('downloadLabel');
  const releaseStatus = document.getElementById('releaseStatus');

  function detectSystem() {
    const ua = navigator.userAgent || '';
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const src = `${plat} ${ua}`.toLowerCase();
    const isArm = /arm64|aarch64/.test(src);

    if (/android/.test(src)) return { id: 'android', label: 'Android', patterns: [/\.apk$/i] };
    if (/iphone|ipad|ipod/.test(src)) return { id: 'ios', label: 'iOS', patterns: [] };
    if (/win/.test(src)) {
      return {
        id: 'windows',
        label: 'Windows',
        patterns: [/setup.*\.exe$/i, /\.exe$/i, /portable.*\.zip$/i, /\.zip$/i],
      };
    }
    if (/mac/.test(src)) {
      return {
        id: 'macos',
        label: 'macOS',
        patterns: isArm
          ? [/arm64.*\.dmg$/i, /aarch64.*\.dmg$/i, /\.dmg$/i, /\.tar\.gz$/i]
          : [/x86_64.*\.dmg$/i, /amd64.*\.dmg$/i, /\.dmg$/i, /\.tar\.gz$/i],
      };
    }
    if (/linux/.test(src)) {
      return {
        id: 'linux',
        label: 'Linux',
        patterns: [/\.deb$/i, /\.appimage$/i, /\.rpm$/i, /linux.*\.tar\.gz$/i],
      };
    }
    return { id: 'unknown', label: 'your system', patterns: [] };
  }

  function findBestAsset(assets, patterns) {
    if (!Array.isArray(assets) || !assets.length) return null;
    for (const pat of patterns) {
      const hit = assets.find((a) => a && typeof a.name === 'string' && pat.test(a.name));
      if (hit) return hit;
    }
    return null;
  }

  async function resolveLatestDownload() {
    if (!downloadBtn || !downloadLabel || !releaseStatus) return;
    const sys = detectSystem();
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5500);

    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (!res.ok) {
        downloadBtn.href = RELEASES_URL;
        downloadLabel.textContent = 'View releases';
        releaseStatus.innerHTML = res.status === 404
          ? `No published release found yet for ${sys.label}. Check the <a href="${RELEASES_URL}" target="_blank" rel="noopener">releases page</a> or build from source.`
          : `Could not reach GitHub Releases right now. Open the <a href="${RELEASES_URL}" target="_blank" rel="noopener">releases page</a>.`;
        return;
      }

      const data = await res.json();
      const tag = data.tag_name || 'latest';
      const match = findBestAsset(data.assets, sys.patterns);

      if (match && match.browser_download_url) {
        downloadBtn.href = match.browser_download_url;
        downloadLabel.textContent = `Download for ${sys.label}`;
        releaseStatus.innerHTML = `Matched <strong>${match.name}</strong> (${tag}) &middot; <a href="${RELEASES_URL}" target="_blank" rel="noopener">All releases</a>`;
      } else {
        downloadBtn.href = data.html_url || RELEASES_URL;
        downloadLabel.textContent = 'View releases';
        releaseStatus.innerHTML = `No matching ${sys.label} file in ${tag}. Visit the <a href="${RELEASES_URL}" target="_blank" rel="noopener">releases page</a> or build from source.`;
      }
    } catch {
      window.clearTimeout(timer);
      downloadBtn.href = RELEASES_URL;
      downloadLabel.textContent = 'View releases';
      releaseStatus.innerHTML = `Couldn't check the latest release right now. Visit the <a href="${RELEASES_URL}" target="_blank" rel="noopener">releases page</a>.`;
    }
  }

  resolveLatestDownload();

  /* ------------------------------------------------------------------------
     11. Copy Install Commands Feedback
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      if (!text) return;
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
          ta.remove();
        }
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        window.setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch {
        btn.textContent = 'Select text';
        window.setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
      }
    });
  });

  /* ------------------------------------------------------------------------
     12. "Press play" smooth jump to top & start demo
     ------------------------------------------------------------------------ */
  const pressPlayBtn = document.getElementById('pressPlayBtn');
  if (pressPlayBtn) {
    pressPlayBtn.addEventListener('click', () => {
      if (!demoPlaying && !reducedMotion.matches) {
        demoPlaying = true;
        renderDemoState();
        startLyricLoop();
      }
    });
  }
})();
