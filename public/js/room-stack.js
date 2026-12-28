/* ==========================================================================
   Shared Room Window-Stack Engine & Parent Iframe Bridge
   ========================================================================== */
(function () {
  'use strict';

  const ROOMS = [
    { slug: 'seo-b2b-wordpress',   href: '../seo-b2b-wordpress/',   label: 'SEO, B2B & WP',          door: 'door:0' },
    { slug: 'quora-ai-bot',        href: '../quora-ai-bot/',        label: 'Quora AI Bot',           door: 'door:1' },
    { slug: 'n8n-pipeline',        href: '../n8n-pipeline/',        label: 'AI Speed-to-Lead (n8n)', door: 'door:2' },
    { slug: 'ai-voice-whatsapp',   href: '../ai-voice-whatsapp/',   label: '24/7 AI Receptionist',   door: 'door:3' },
    { slug: 'snake-game',          href: '../snake-game/',          label: 'Snake Game',             door: 'door:4' },
    { slug: 'yt-video-downloader', href: '../yt-video-downloader/', label: 'YT Video Downloader',    door: 'door:5' }
  ];

  const isEmbed = /[?&]embed\b/.test(location.search);
  const inIframe = (function () {
    try { return window.parent && window.parent !== window; } catch (e) { return false; }
  })();
  let roomActive = !(isEmbed && inIframe);

  if (isEmbed) document.documentElement.classList.add('embed');

  // --- Theme Sync (localStorage + parent postMessage) ---
  function applyMode(mode) {
    const isDark = mode === 'dark';
    document.documentElement.setAttribute('data-mode', isDark ? 'dark' : 'light');
    try { localStorage.setItem('az-theme-mode', isDark ? 'dark' : 'light'); } catch (e) {}
    const btn = document.getElementById('rnMode');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  try {
    const saved = localStorage.getItem('az-theme-mode');
    if (saved) applyMode(saved);
  } catch (e) {}

  // --- PostMessage Bridge with Parent Portfolio ---
  function postToParent(payload) {
    if (!inIframe) return false;
    try {
      window.parent.postMessage(payload, '*');
      return true;
    } catch (e) {
      return false;
    }
  }

  window.addEventListener('message', function (ev) {
    const d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.wall === 'mode') {
      applyMode(d.mode);
    } else if (d.wall === 'enter') {
      roomActive = true;
      document.documentElement.classList.add('entering');
      requestAnimationFrame(function () {
        setTimeout(function () {
          document.documentElement.classList.remove('entering');
        }, 420);
      });
      resumeVisibleMedia();
    } else if (d.wall === 'exit') {
      roomActive = false;
      pauseAllMedia();
    } else if (d.wall === 'reset') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      updateStack();
    }
  });

  // --- Render Shared Header (.rn) & Drawer ---
  function currentSlug() {
    const attr = document.body.getAttribute('data-room');
    if (attr) return attr;
    const parts = location.pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || '';
  }

  function buildChrome() {
    const activeSlug = currentSlug();
    const mount = document.getElementById('roomNavMount');
    if (!mount) return;

    const linksHtml = ROOMS.map(function (r) {
      const cls = r.slug === activeSlug ? 'rn__link is-active' : 'rn__link';
      return '<a class="' + cls + '" href="' + r.href + '" data-nav="' + r.door + '">' + r.label + '</a>';
    }).join('');

    const panelLinksHtml = ROOMS.map(function (r, idx) {
      const cls = r.slug === activeSlug ? 'rn__pitem is-active' : 'rn__pitem';
      return '<a class="' + cls + '" href="' + r.href + '" data-nav="' + r.door + '"><span>' + r.label + '</span><small>Door 0' + (idx + 1) + '</small></a>';
    }).join('');

    mount.innerHTML =
      '<div class="glow" aria-hidden="true"></div>' +
      '<header class="rn" role="banner">' +
        '<div class="rn__left">' +
          '<a class="rn__back" href="../#works" data-back>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 12H5m0 0l6 6m-6-6l6-6"/></svg>' +
            '<span>Back to doors</span>' +
          '</a>' +
          '<a class="rn__brand" href="../#home" data-nav="home">Abubakar Z.</a>' +
        '</div>' +
        '<nav class="rn__links" aria-label="Portfolio Rooms">' + linksHtml + '</nav>' +
        '<div class="rn__right">' +
          '<span class="rn__time" id="rnTime" aria-label="Local time in Lahore">PKT --:--</span>' +
          '<button class="rn__mode" id="rnMode" type="button" aria-label="Toggle dark mode" aria-pressed="false"></button>' +
          '<a class="rn__cta" href="../#contact-footer" data-nav="contact">Hire me</a>' +
          '<button class="rn__burger" id="rnBurger" type="button" aria-expanded="false" aria-controls="rnPanel">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
            '<span>Menu</span>' +
          '</button>' +
        '</div>' +
      '</header>' +
      '<div class="rn__panel" id="rnPanel" role="dialog" aria-label="Room Navigation">' +
        panelLinksHtml +
        '<div class="rn__psep"></div>' +
        '<a class="rn__pitem" href="../#about" data-nav="about"><span>Experience Timeline</span><small>Career</small></a>' +
        '<a class="rn__pitem" href="../#contact-footer" data-nav="contact"><span>Contact &amp; Inquiry</span><small>Reach Out</small></a>' +
        '<a class="rn__pitem" href="../#works" data-back><span>Return to Corridor</span><small>6 Doors</small></a>' +
      '</div>';

    // Re-apply icon for current mode
    applyMode(document.documentElement.getAttribute('data-mode') || 'light');

    // Back & navigation interception for iframe mode
    document.addEventListener('click', function (e) {
      const backBtn = e.target.closest('[data-back]');
      if (backBtn) {
        if (postToParent({ wall: 'close' })) {
          e.preventDefault();
          return;
        }
      }
      const navLink = e.target.closest('[data-nav]');
      if (navLink) {
        const to = navLink.getAttribute('data-nav');
        if (postToParent({ wall: 'go', to: to })) {
          e.preventDefault();
          closeDrawer();
          return;
        }
      }
    });

    // Escape key closes drawer or returns to corridor inside iframe
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const panel = document.getElementById('rnPanel');
        if (panel && panel.classList.contains('is-open')) {
          closeDrawer();
          return;
        }
        postToParent({ wall: 'close' });
      }
    });

    // Mode toggle button inside room
    const modeBtn = document.getElementById('rnMode');
    if (modeBtn) {
      modeBtn.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
        applyMode(next);
        postToParent({ wall: 'mode', mode: next });
      });
    }

    // Mobile drawer toggle
    const burger = document.getElementById('rnBurger');
    const panel = document.getElementById('rnPanel');
    function closeDrawer() {
      if (!panel || !burger) return;
      panel.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
    if (burger && panel) {
      burger.addEventListener('click', function () {
        const open = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
      });
    }

    // Live Lahore PKT Clock
    const timeEl = document.getElementById('rnTime');
    function tickClock() {
      if (!timeEl) return;
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        timeEl.textContent = 'PKT ' + fmt;
      } catch (e) {
        timeEl.textContent = 'Lahore, PK';
      }
    }
    tickClock();
    setInterval(tickClock, 30000);
  }

  // --- Shared Room Pager + Footer + To-Top Ring ---
  function buildFooter() {
    const mount = document.getElementById('roomFooterMount');
    if (!mount) return;
    const activeSlug = currentSlug();
    const idx = ROOMS.findIndex(function (r) { return r.slug === activeSlug; });
    const prev = idx >= 0 ? ROOMS[(idx - 1 + ROOMS.length) % ROOMS.length] : null;
    const next = idx >= 0 ? ROOMS[(idx + 1) % ROOMS.length] : null;

    mount.innerHTML =
      '<div class="wrap">' +
        '<div class="room-pager">' +
          '<div class="room-pager__group">' +
            (prev ? '<a class="btn btn--ghost" href="' + prev.href + '" data-nav="' + prev.door + '">← ' + prev.label + '</a>' : '') +
            '<a class="btn btn--ghost" href="../#works" data-back>All 6 Doors</a>' +
          '</div>' +
          '<div class="room-pager__group">' +
            (next ? '<a class="btn" href="' + next.href + '" data-nav="' + next.door + '">Next: ' + next.label + ' →</a>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<footer class="sf">' +
        '<div class="wrap">' +
          '<div class="sf__row">' +
            '<div>' +
              '<h2 class="sf__h">Looking for hands-on SEO, B2B growth or automation?</h2>' +
              '<p class="sf__p">Open to full-time roles and focused freelance engagements in organic growth, outbound prospecting, and practical AI tooling.</p>' +
            '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
              '<a class="btn" href="../#contact-footer" data-nav="contact">Start a Conversation</a>' +
              '<a class="btn btn--ghost" href="../assets/docs/Abubakar_Z_Resume.pdf?v=20261229" target="_blank" rel="noopener">View Resume (PDF)</a>' +
            '</div>' +
          '</div>' +
          '<div class="sf__meta">' +
            '<span>Abubakar Z. · Lahore, Pakistan · abubakar.careers@gmail.com</span>' +
            '<span><a href="../legal/" style="text-decoration:none">Privacy &amp; Credits</a></span>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<button class="totop" id="toTopBtn" type="button" aria-label="Back to top">' +
        '<svg class="ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg>' +
        '<span>↑</span>' +
      '</button>';

    const topBtn = document.getElementById('toTopBtn');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // --- Sticky Stack Scroll Scale & Dim Engine ---
  let cards = [];
  let rafPending = false;

  function syncVideoControls(v) {
    const scope = v.closest('.stage') || v.closest('[data-scr-scope]');
    if (!scope) return;
    const playBtn = scope.querySelector('[data-vid-toggle="play"]');
    const muteBtn = scope.querySelector('[data-vid-toggle="mute"]');
    if (playBtn) {
      const waitPlay = v.paused && v.getAttribute('data-poster-first') === '1' && v.currentTime < 0.25;
      playBtn.textContent = v.paused ? (waitPlay ? 'Play Video' : 'Resume') : 'Pause';
      playBtn.setAttribute('aria-pressed', String(!v.paused));
      playBtn.classList.toggle('is-on', !v.paused);
    }
    if (muteBtn) {
      const hasSound = !v.muted && v.volume > 0;
      muteBtn.textContent = hasSound ? 'Voice & Music: On' : 'Enable Sound';
      muteBtn.setAttribute('aria-pressed', String(hasSound));
      muteBtn.classList.toggle('is-on', hasSound);
    }
  }

  function smartPlayVideo(v) {
    if (!roomActive || !v || v.dataset.userPaused === '1') {
      if (v) {
        v.pause();
        syncVideoControls(v);
      }
      return;
    }
    if (v.dataset.userMuted !== '1') {
      v.muted = false;
      v.volume = 1;
    }
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        // Browser blocked unmuted autoplay before first direct click: start visual loop muted and invite 1-tap unmute
        if (!roomActive) return;
        v.muted = true;
        v.dataset.autoMuted = '1';
        v.play().catch(function () {});
        syncVideoControls(v);
      });
    }
    syncVideoControls(v);
  }

  function initCards() {
    cards = Array.prototype.slice.call(document.querySelectorAll('.stack .card'));
    cards.forEach(function (card, i) {
      card.style.setProperty('--i', String(i));
      card.setAttribute('data-i', String(i));
      if (!card.querySelector('.card__dim')) {
        const dim = document.createElement('div');
        dim.className = 'card__dim';
        dim.setAttribute('aria-hidden', 'true');
        card.appendChild(dim);
      }
      if (i === 0) card.classList.add('seen', 'is-visible');
    });

    document.querySelectorAll('video').forEach(function (v) {
      if (!roomActive) {
        v.pause();
        v.preload = 'metadata';
      }
      v.addEventListener('play', function () {
        if (!roomActive) {
          v.pause();
          syncVideoControls(v);
          return;
        }
        syncVideoControls(v);
      });
      v.addEventListener('pause', function () { syncVideoControls(v); });
      v.addEventListener('emptied', function () { syncVideoControls(v); });
      v.addEventListener('loadedmetadata', function () { syncVideoControls(v); });
      v.addEventListener('volumechange', function () { syncVideoControls(v); });
      syncVideoControls(v);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pauseAllMedia();
      else if (roomActive) resumeVisibleMedia();
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('seen', 'is-visible');
            if (roomActive) {
              entry.target.querySelectorAll('video').forEach(smartPlayVideo);
            }
          } else {
            entry.target.classList.remove('is-visible');
            entry.target.querySelectorAll('video').forEach(function (v) {
              v.pause();
            });
          }
        });
      }, { threshold: 0.14 });
      cards.forEach(function (c) { obs.observe(c); });
    } else {
      cards.forEach(function (c) { c.classList.add('seen', 'is-visible'); });
    }
  }

  function updateStack() {
    rafPending = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vh = window.innerHeight || 800;

    // Scroll progress ring
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    const scrollP = Math.min(1, Math.max(0, window.scrollY / docH));
    const toTop = document.getElementById('toTopBtn');
    if (toTop) {
      toTop.style.setProperty('--p', scrollP.toFixed(3));
      toTop.classList.toggle('is-shown', window.scrollY > 240);
    }

    if (reduced || !cards.length) return;

    const isMobile = window.innerWidth < 900;
    const scaleDrop = isMobile ? 0.045 : 0.06;
    const maxDim = isMobile ? 0.24 : 0.28;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const next = cards[i + 1];
      const dim = card.querySelector('.card__dim');

      if (!next) {
        card.style.transform = 'scale(1)';
        if (dim) dim.style.opacity = '0';
        continue;
      }

      const rect = card.getBoundingClientRect();
      const nextRect = next.getBoundingClientRect();
      const start = Math.max(180, vh * 0.85);
      const end = rect.top + 36;
      const p = Math.min(1, Math.max(0, (start - nextRect.top) / Math.max(120, start - end)));

      const scale = 1 - scaleDrop * p;
      card.style.transform = 'scale(' + scale.toFixed(4) + ')';
      if (dim) dim.style.opacity = (maxDim * p).toFixed(3);
    }
  }

  function onScrollOrResize() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateStack);
    }
  }

  function pauseAllMedia() {
    document.querySelectorAll('video').forEach(function (v) { v.pause(); });
  }

  function resumeVisibleMedia() {
    document.querySelectorAll('.card.is-visible video').forEach(smartPlayVideo);
  }

  // --- Screen Tab Switchers & Video Pause/Resume + Sound Sync ---
  function initScreenSwitchers() {
    document.addEventListener('click', function (e) {
      const tab = e.target.closest('[data-scr-target]');
      if (tab) {
        const scope = tab.closest('[data-scr-scope]') || tab.closest('.stage');
        if (!scope) return;
        const targetId = tab.getAttribute('data-scr-target');
        scope.querySelectorAll('[data-scr-target]').forEach(function (btn) {
          const on = btn === tab;
          btn.classList.toggle('is-on', on);
          btn.setAttribute('aria-pressed', String(on));
        });
        scope.querySelectorAll('[data-scr-panel]').forEach(function (panel) {
          const show = panel.getAttribute('data-scr-panel') === targetId;
          panel.classList.toggle('is-active', show);
          panel.setAttribute('aria-hidden', String(!show));
        });
        return;
      }

      const vBtn = e.target.closest('[data-vid-toggle]');
      if (vBtn) {
        const scope = vBtn.closest('.stage') || vBtn.closest('[data-scr-scope]');
        const vid = scope && scope.querySelector('video');
        if (!vid) return;
        if (vBtn.getAttribute('data-vid-toggle') === 'mute') {
          vid.muted = !vid.muted;
          vid.volume = 1;
          vid.dataset.userMuted = vid.muted ? '1' : '0';
          vid.dataset.autoMuted = '0';
          if (!vid.muted && vid.paused) {
            vid.dataset.userPaused = '0';
            vid.play().catch(function () {});
          }
          syncVideoControls(vid);
        } else {
          if (vid.paused) {
            vid.dataset.userPaused = '0';
            if (vid.dataset.userMuted !== '1') {
              vid.muted = false;
              vid.volume = 1;
              vid.dataset.autoMuted = '0';
            }
            vid.play().catch(function () {});
          } else {
            vid.dataset.userPaused = '1';
            vid.pause();
          }
          syncVideoControls(vid);
        }
        return;
      }

      // First tap inside any video stage auto-unmutes if browser forced muted autoplay
      const mediaBox = e.target.closest('.stage');
      if (mediaBox) {
        const autoMutedVid = mediaBox.querySelector('video[data-auto-muted="1"]');
        if (autoMutedVid && e.target.tagName !== 'VIDEO') {
          autoMutedVid.muted = false;
          autoMutedVid.volume = 1;
          autoMutedVid.dataset.autoMuted = '0';
          autoMutedVid.dataset.userMuted = '0';
          syncVideoControls(autoMutedVid);
        }
      }
    });
  }

  // --- Shared Smooth Vertical Auto-Scroller inside Monitor/Phone Mockups ---
  function initAutoScrollers() {
    const tracks = document.querySelectorAll('[data-autoscroll]');
    if (!tracks.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    tracks.forEach(function (track) {
      let y = 0;
      let dir = 1;
      let pauseUntil = 0;
      const speed = parseFloat(track.getAttribute('data-speed') || '0.28');
      function step(ts) {
        const card = track.closest('.card');
        if (!card || card.classList.contains('is-visible')) {
          if (ts > pauseUntil) {
            const parent = track.parentElement;
            const maxY = parent ? Math.max(0, track.scrollHeight - parent.clientHeight) : 0;
            if (maxY > 8) {
              y += speed * dir;
              if (y >= maxY) {
                y = maxY;
                dir = -1;
                pauseUntil = ts + 1400;
              } else if (y <= 0) {
                y = 0;
                dir = 1;
                pauseUntil = ts + 1200;
              }
              track.style.transform = 'translateY(' + (-y).toFixed(1) + 'px)';
            }
          }
        }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // --- Live Canvas 2D Snake Battle Royale Arena Helper (`data-snake-canvas`) ---
  window.initSnakeArena = function (canvas) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const W = 480;
    const H = 300;
    canvas.width = W;
    canvas.height = H;

    const CELL = 20;
    const COLS = W / CELL;
    const ROWS = H / CELL;

    const s1 = {
      name: 'Abubakar',
      color: '#22D3EE',
      head: '#67E8F9',
      dir: { x: 1, y: 0 },
      body: [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }, { x: 3, y: 7 }, { x: 2, y: 7 }]
    };
    const s2 = {
      name: 'Player 2',
      color: '#FB923C',
      head: '#FDBA74',
      dir: { x: -1, y: 0 },
      body: [{ x: 17, y: 9 }, { x: 18, y: 9 }, { x: 19, y: 9 }, { x: 20, y: 9 }]
    };

    const fruits = [
      { x: 12, y: 7, emoji: '#EF4444', kind: 'cherry' },
      { x: 8,  y: 11, emoji: '#FACC15', kind: 'banana' },
      { x: 15, y: 4,  emoji: '#34D399', kind: 'melon' }
    ];

    let scores = [12, 8];
    let frameCount = 0;
    let lastTick = 0;

    function steerToward(snake, target, other) {
      const h = snake.body[0];
      const opts = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
      ].filter(function (d) {
        return !(d.x === -snake.dir.x && d.y === -snake.dir.y);
      });

      function safe(nx, ny) {
        if (nx < 1 || nx >= COLS - 1 || ny < 2 || ny >= ROWS - 1) return false;
        for (let i = 0; i < snake.body.length - 1; i++) {
          if (snake.body[i].x === nx && snake.body[i].y === ny) return false;
        }
        for (let j = 0; j < other.body.length; j++) {
          if (other.body[j].x === nx && other.body[j].y === ny) return false;
        }
        return true;
      }

      opts.sort(function (a, b) {
        const ax = h.x + a.x, ay = h.y + a.y;
        const bx = h.x + b.x, by = h.y + b.y;
        const sa = safe(ax, ay) ? 0 : 1000;
        const sb = safe(bx, by) ? 0 : 1000;
        const da = sa + Math.abs(ax - target.x) + Math.abs(ay - target.y);
        const db = sb + Math.abs(bx - target.x) + Math.abs(by - target.y);
        return da - db;
      });
      snake.dir = opts[0];
    }

    function stepSnake(snake, idx, other) {
      const target = fruits[idx % fruits.length];
      steerToward(snake, target, other);
      const nh = { x: snake.body[0].x + snake.dir.x, y: snake.body[0].y + snake.dir.y };
      snake.body.unshift(nh);

      let ate = false;
      for (let i = 0; i < fruits.length; i++) {
        if (fruits[i].x === nh.x && fruits[i].y === nh.y) {
          ate = true;
          scores[idx] += 1;
          fruits[i] = {
            x: 2 + Math.floor((Math.random() * (COLS - 4))),
            y: 3 + Math.floor((Math.random() * (ROWS - 5))),
            emoji: fruits[i].emoji,
            kind: fruits[i].kind
          };
          if (snake.body.length > 9) snake.body.pop();
          break;
        }
      }
      if (!ate) snake.body.pop();
    }

    function drawSnake(s) {
      for (let i = s.body.length - 1; i >= 0; i--) {
        const seg = s.body[i];
        const px = seg.x * CELL + 2;
        const py = seg.y * CELL + 2;
        const sz = CELL - 4;
        ctx.fillStyle = i === 0 ? s.head : s.color;
        ctx.beginPath();
        ctx.roundRect(px, py, sz, sz, i === 0 ? 6 : 5);
        ctx.fill();
        if (i === 0) {
          // Eyes
          ctx.fillStyle = '#081018';
          ctx.beginPath();
          ctx.arc(px + 5, py + 6, 1.8, 0, Math.PI * 2);
          ctx.arc(px + sz - 5, py + 6, 1.8, 0, Math.PI * 2);
          ctx.fill();
          // Floating name tag matching real game
          ctx.font = 'bold 9px Inter Tight, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.fillText(s.name, px + sz / 2, py - 4);
        }
      }
    }

    function render(ts) {
      const card = canvas.closest('.card');
      if (!card || card.classList.contains('is-visible')) {
        if (ts - lastTick > 165) {
          lastTick = ts;
          frameCount++;
          stepSnake(s1, 0, s2);
          if (frameCount % 1 === 0) stepSnake(s2, 1, s1);

          // Arena dark navy background matching real game
          ctx.fillStyle = '#0A0F1E';
          ctx.fillRect(0, 0, W, H);

          // Grid lines
          ctx.strokeStyle = 'rgba(255,255,255,0.045)';
          ctx.lineWidth = 1;
          for (let x = 0; x <= W; x += CELL) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
          }
          for (let y = 0; y <= H; y += CELL) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }

          // Top live score pills
          ctx.fillStyle = 'rgba(17, 25, 45, 0.88)';
          ctx.beginPath(); ctx.roundRect(10, 8, 128, 22, 11); ctx.fill();
          ctx.beginPath(); ctx.roundRect(146, 8, 116, 22, 11); ctx.fill();
          ctx.font = '600 10px Inter Tight, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#67E8F9';
          ctx.fillText('● Abubakar  ' + scores[0], 18, 22);
          ctx.fillStyle = '#FDBA74';
          ctx.fillText('● Player 2  ' + scores[1], 154, 22);

          ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
          ctx.beginPath(); ctx.roundRect(W - 104, 8, 94, 22, 11); ctx.fill();
          ctx.fillStyle = '#6EE7B7';
          ctx.textAlign = 'center';
          ctx.fillText('ABLY ROOM LIVE', W - 57, 22);

          // Fruits
          fruits.forEach(function (f) {
            const cx = f.x * CELL + CELL / 2;
            const cy = f.y * CELL + CELL / 2;
            ctx.fillStyle = f.emoji;
            ctx.beginPath();
            ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#86EFAC';
            ctx.fillRect(cx - 1, cy - 8, 2, 4);
          });

          drawSnake(s2);
          drawSnake(s1);
        }
      }
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  };

  // --- Boot ---
  document.addEventListener('DOMContentLoaded', function () {
    buildChrome();
    buildFooter();
    initCards();
    initScreenSwitchers();
    initAutoScrollers();
    document.querySelectorAll('[data-snake-canvas]').forEach(window.initSnakeArena);
    updateStack();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
  });
})();
