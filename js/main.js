/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO — Ayoub Houraoui · JS (refonte 2026)
   Modules : thème, navbar, progression, reveal, compteurs, terminal,
   spotlight, palette de commandes, filtres projets, tags, copie e-mail,
   transitions de page, puis modules conservés (assistant/audio, certifs).
═══════════════════════════════════════════════════════════════ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ── Toast ─────────────────────────────────────────────────── */
function toast(msg) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ── 1. Thème ──────────────────────────────────────────────── */
function setTheme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch (_) {} }
function toggleTheme() { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }
$$('#themeToggle').forEach(b => b.addEventListener('click', toggleTheme));

/* ── 2. Navbar ─────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = $('#navbar'), links = $$('.nav__link'), burger = $('#burgerBtn'), menu = $('#navLinks');
  if (!navbar) return;
  const page = document.body.dataset.page || 'home';
  const contact = $('#contact');
  function update() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    let current = page;
    if (page === 'home' && contact && window.scrollY >= contact.offsetTop - 260) current = 'contact';
    links.forEach(l => l.classList.toggle('active', l.dataset.page === current));
  }
  const close = () => { menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger && burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open'); burger.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open));
  });
  links.forEach(l => l.addEventListener('click', close));
  document.addEventListener('click', e => { if (menu && !navbar.contains(e.target)) close(); });
  window.addEventListener('scroll', update, { passive: true }); update();
})();

/* ── 3. Barre de progression ───────────────────────────────── */
(function initProgress() {
  const bar = $('#progress'); if (!bar) return;
  const f = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
})();

/* ── 4. Révélation au scroll ───────────────────────────────── */
(function initReveal() {
  const els = $$('[data-animate]'); if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in-view')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const d = parseInt(en.target.dataset.delay || 0, 10);
    setTimeout(() => en.target.classList.add('in-view'), d); io.unobserve(en.target);
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e));
})();

/* ── 5. Compteurs animés ───────────────────────────────────── */
(function initCounters() {
  const els = $$('[data-count]'); if (!els.length) return;
  const run = el => {
    const end = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e) + suffix; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: .6 });
  els.forEach(e => io.observe(e));
})();

/* ── 6. Terminal du hero ───────────────────────────────────── */
(function initTerminal() {
  const body = $('#terminalBody'); if (!body) return;
  const certs = body.dataset.certs || '13';
  const script = [
    ['cmd', 'whoami'],
    ['out', 'Ayoub Houraoui · BTS SIO option SISR', 't-ok'],
    ['cmd', 'cat stack.txt'],
    ['out', 'Linux · Windows Server · Docker · Proxmox\nCisco · Kali · Active Directory', 't-out'],
    ['cmd', 'ls certifications | wc -l'],
    ['out', certs, 't-hl'],
    ['cmd', 'echo $FOCUS'],
    ['out', 'infrastructure · réseaux · cybersécurité', 't-out'],
  ];
  const prompt = () => '<span class="t-prompt">ayoub@sisr</span><span class="t-out">:</span><span class="t-path">~</span><span class="t-out">$ </span>';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (reduceMotion) {
    body.innerHTML = script.map(([k, t, c]) => k === 'cmd' ? prompt() + esc(t) : `<span class="${c}">${esc(t)}</span>`).join('\n') + '\n' + prompt() + '<span class="t-caret"></span>';
    return;
  }
  let html = '';
  const paint = tail => { body.innerHTML = html + tail + '<span class="t-caret"></span>'; };
  (async function play() {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    await sleep(500);
    for (const [kind, text, cls] of script) {
      if (kind === 'cmd') {
        for (let i = 1; i <= text.length; i++) { paint(prompt() + esc(text.slice(0, i))); await sleep(34 + Math.random() * 40); }
        html += prompt() + esc(text) + '\n'; paint(''); await sleep(260);
      } else {
        html += `<span class="${cls}">${esc(text)}</span>\n`; paint(''); await sleep(520);
      }
    }
    paint(prompt());
  })();
})();

/* ── 7. Spotlight sur les cartes ───────────────────────────── */
(function initSpotlight() {
  if (reduceMotion || !matchMedia('(hover:hover)').matches) return;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.spot'); if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
})();

/* ── 8. Année du footer ────────────────────────────────────── */
$$('#footerYear').forEach(e => e.textContent = new Date().getFullYear());

/* ── 9. Filtres projets ────────────────────────────────────── */
(function initProjectFilters() {
  const grid = $('#projectsGrid'); if (!grid) return;
  const cards = $$('.project-card', grid), chips = $$('.filter-chips .chip'), search = $('#projectSearch'), empty = $('#projectsEmpty');
  let cat = 'all';
  function apply() {
    const q = norm(search ? search.value.trim() : ''); let n = 0;
    cards.forEach(c => {
      const ok = (cat === 'all' || c.dataset.cat === cat) && (!q || norm(c.textContent).includes(q));
      c.classList.toggle('is-hidden', !ok); if (ok) n++;
    });
    empty && (empty.hidden = n > 0);
  }
  chips.forEach(ch => ch.addEventListener('click', () => {
    chips.forEach(c => { c.classList.toggle('is-active', c === ch); c.setAttribute('aria-pressed', String(c === ch)); });
    cat = ch.dataset.filter; apply();
  }));
  search && search.addEventListener('input', apply);
})();

/* ── 10. Tags cliquables → documentation ───────────────────── */
(function initClickableTags() {
  const BASE = 'https://ayoubhry.github.io/docs/';
  const slug = l => norm(l).replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const go = el => window.open(BASE + '#' + slug(el.dataset.tag || el.textContent.trim()), '_blank', 'noopener');
  $$('.tag-clickable').forEach(el => {
    el.setAttribute('role', 'link'); el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Voir la documentation : ' + (el.dataset.tag || el.textContent.trim()));
    el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); go(el); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(el); } });
  });
})();

/* ── 11. Copier l'e-mail ───────────────────────────────────── */
const EMAIL = 'ayoub.houraoui.contact@gmail.com';
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); toast('E-mail copié ✓'); }
  catch (_) { toast(EMAIL); }
}
$$('[data-copy-mail]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); copyEmail(); }));

/* ── 12. Palette de commandes (Ctrl/⌘ + K) ─────────────────── */
(function initPalette() {
  const root = $('#cmdk'); if (!root) return;
  const input = $('#cmdkInput'), list = $('#cmdkList');
  const items = [
    { g: 'Pages', i: 'fa-house', t: 'Accueil', h: 'index.html' },
    { g: 'Pages', i: 'fa-briefcase', t: 'Expérience', h: 'experience.html' },
    { g: 'Pages', i: 'fa-diagram-project', t: 'Projets', h: 'projets.html' },
    { g: 'Pages', i: 'fa-brands fa-github', t: 'GitHub', h: 'github.html' },
    { g: 'Pages', i: 'fa-certificate', t: 'Certifications & badges', h: 'certifications.html' },
    { g: 'Pages', i: 'fa-envelope', t: 'Contact', h: 'index.html#contact' },
    { g: 'Actions', i: 'fa-file-arrow-down', t: 'Télécharger mon CV', h: 'assets/cv/CV_Houraoui.pdf', dl: true },
    { g: 'Actions', i: 'fa-copy', t: 'Copier mon e-mail', fn: copyEmail },
    { g: 'Actions', i: 'fa-circle-half-stroke', t: 'Changer de thème', fn: toggleTheme, k: 'T' },
    { g: 'Liens', i: 'fa-brands fa-linkedin', t: 'LinkedIn', h: 'https://www.linkedin.com/in/ayoub-houraoui/', ext: true },
    { g: 'Liens', i: 'fa-brands fa-github', t: 'Profil GitHub', h: 'https://github.com/ayoubhry', ext: true },
    { g: 'Liens', i: 'fa-book', t: 'Documentation technique', h: 'https://ayoubhry.github.io/docs', ext: true },
  ];
  let shown = [], idx = 0, lastFocus = null;
  const icon = c => { const i = document.createElement('i'); i.className = (c.includes('fa-brands') ? '' : 'fa-solid ') + c; return i; };
  function render() {
    const q = norm(input.value.trim());
    shown = items.filter(it => !q || norm(it.t + ' ' + it.g).includes(q));
    idx = Math.min(idx, Math.max(0, shown.length - 1));
    list.replaceChildren();
    if (!shown.length) { const p = document.createElement('p'); p.className = 'cmdk__empty'; p.textContent = 'Aucun résultat'; list.append(p); return; }
    let g = '';
    shown.forEach((it, n) => {
      if (it.g !== g) { g = it.g; const h = document.createElement('div'); h.className = 'cmdk__group'; h.textContent = g; list.append(h); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cmdk__item' + (n === idx ? ' is-active' : ''); b.dataset.n = n;
      b.append(icon(it.i), document.createTextNode(it.t));
      if (it.k) { const s = document.createElement('small'); s.textContent = it.k; b.append(s); }
      if (it.ext) { const s = document.createElement('small'); s.textContent = '↗'; b.append(s); }
      b.addEventListener('click', () => run(it)); b.addEventListener('mousemove', () => setActive(n));
      list.append(b);
    });
  }
  function setActive(n) { idx = n; $$('.cmdk__item', list).forEach(e => e.classList.toggle('is-active', +e.dataset.n === n)); const a = $('.cmdk__item.is-active', list); a && a.scrollIntoView({ block: 'nearest' }); }
  function open() { lastFocus = document.activeElement; root.classList.add('is-open'); root.setAttribute('aria-hidden', 'false'); input.value = ''; idx = 0; render(); input.focus(); document.body.style.overflow = 'hidden'; }
  function close() { root.classList.remove('is-open'); root.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  function run(it) {
    close();
    if (it.fn) return it.fn();
    if (it.ext) return window.open(it.h, '_blank', 'noopener');
    if (it.dl) { const a = document.createElement('a'); a.href = it.h; a.download = ''; document.body.append(a); a.click(); a.remove(); return; }
    window.location.href = it.h;
  }
  input.addEventListener('input', () => { idx = 0; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((idx + 1) % shown.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((idx - 1 + shown.length) % shown.length); }
    else if (e.key === 'Enter') { e.preventDefault(); shown[idx] && run(shown[idx]); }
  });
  $('.cmdk__backdrop', root).addEventListener('click', close);
  $$('[data-open-palette]').forEach(b => b.addEventListener('click', open));
  document.addEventListener('keydown', e => {
    const typing = /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); root.classList.contains('is-open') ? close() : open(); }
    else if (e.key === 'Escape' && root.classList.contains('is-open')) close();
    else if (e.key === '/' && !typing) { e.preventDefault(); open(); }
  });
})();

/* ── 13. Transition de page ────────────────────────────────── */
(function initPageTransitions() {
  if (reduceMotion) return;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (!/\.html?$|\/$/.test(u.pathname)) return;
    e.preventDefault(); document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = u.href; }, 200);
  });
  addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('is-leaving'); });
})();


/* ═══════ MODULES CONSERVÉS : assistant + audio, tilt 3D, carrousels ═══════ */
/* ─────────────────────────────────────────────────────────────
   11. AUDIO BACKGROUND + ASSISTANT GIF
   ─────────────────────────────────────────────────────────────
   Structure assets requise :
     assets/audio/background.mp3     → musique de fond
     assets/audio/sfx/sfx1.mp3       → son 1 au clic (tes propres sons)
     assets/audio/sfx/sfx2.mp3       → son 2
     assets/audio/sfx/sfx3.mp3       → son 3
     assets/img/assistant.gif        → ton GIF animé
───────────────────────────────────────────────────────────── */
(function initAssistant() {

  /* ── Éléments DOM ── */
  const audio     = document.getElementById('bgMusic');
  const audioBtn  = document.getElementById('audioControl');
  const audioIcon = document.getElementById('audioIcon');
  const assistant = document.getElementById('assistant');
  const bubble    = document.getElementById('speechBubble');
  const bubbleText= document.getElementById('speechText');

  if (!assistant || !bubble) return;

  /* ── Sons custom (place tes fichiers dans assets/audio/sfx/) ── */
  const SFX_FILES = [
    'assets/audio/sfx/sfx1.mp3',
    'assets/audio/sfx/sfx2.mp3',
    'assets/audio/sfx/sfx3.mp3',
  ];
  // Pré-charge les objets Audio pour éviter le délai
  const sfxPool = SFX_FILES.map(src => {
    const a = new Audio(src);
    a.volume = 0.7;
    return a;
  });

  function playRandomSfx() {
    const sfx = sfxPool[Math.floor(Math.random() * sfxPool.length)];
    sfx.currentTime = 0;
    sfx.play().catch(() => {}); // silencieux si fichier absent
  }

  /* ── Messages affichés dans la bulle ── */
  const MESSAGES = [
    'Salut ! Bienvenue sur mon portfolio 👋',
    'Besoin d\'infos ? Contacte-moi !',
    'BTS SIO SISR · Lycée Jean Rostand · Caen',
    'Jette un œil à mes dépôts sur la page GitHub 💻',
    'Passionné par les réseaux et la cybersécurité 🔐',
    'N\'hésite pas à télécharger mon CV ⬇️',
    'Portfolio fait maison en HTML / CSS / JS ✨',
    'Stack : Linux · Docker · Windows Server · Kali 🐧',
  ];

  let lastMsgIdx  = -1;
  let hideTimer   = null;
  let isShowing   = false;

  function getRandomMessage() {
    let idx;
    do { idx = Math.floor(Math.random() * MESSAGES.length); }
    while (idx === lastMsgIdx && MESSAGES.length > 1);
    lastMsgIdx = idx;
    return MESSAGES[idx];
  }

  /* ── Affiche la bulle avec effet de frappe ── */
  function showBubble(message) {
    // Annule le timer de fermeture en cours
    clearTimeout(hideTimer);

    // Affiche d'abord les points de chargement
    bubbleText.innerHTML =
      '<span class="typing-dots">' +
        '<span></span><span></span><span></span>' +
      '</span>';
    bubble.classList.remove('speech-bubble--hidden');
    isShowing = true;

    // Après un court délai : affiche le texte lettre par lettre
    setTimeout(() => {
      bubbleText.textContent = '';
      let i = 0;
      const interval = setInterval(() => {
        bubbleText.textContent += message[i];
        i++;
        if (i >= message.length) {
          clearInterval(interval);
          // Auto-fermeture après lecture
          hideTimer = setTimeout(hideBubble, 3500);
        }
      }, 38);
    }, 600);
  }

  /* ── Cache la bulle ── */
  function hideBubble() {
    bubble.classList.add('speech-bubble--hidden');
    isShowing = false;
  }

  /* ── Clic sur l'assistant ── */
  assistant.addEventListener('click', () => {
    playRandomSfx();

    // Animation de rebond
    assistant.classList.remove('bounce');
    void assistant.offsetWidth; // reset pour re-déclencher l'animation
    assistant.classList.add('bounce');
    assistant.addEventListener('animationend', () => {
      assistant.classList.remove('bounce');
    }, { once: true });

    // Affiche la bulle
    showBubble(getRandomMessage());
  });

  /* ── Clic en dehors → ferme la bulle ── */
  document.addEventListener('click', e => {
    if (isShowing && !assistant.contains(e.target) && !bubble.contains(e.target)) {
      clearTimeout(hideTimer);
      hideBubble();
    }
  });

  /* ────────────────────────────────────────────────────────
     Musique de fond : premier clic sur la page → lecture
  ──────────────────────────────────────────────────────── */
  if (audio) {
    /* Continuité entre les pages : état + position gardés pour la session.
       La position est enregistrée en continu (pas seulement à la fermeture de la page),
       et rattrapée du temps passé à charger la page suivante. */
    const saved   = sessionStorage.getItem('bgMusic');            // 'on' | 'off' | null
    const setIcon = on => { audioIcon.className = on ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark'; };
    const store   = () => {
      if (!isFinite(audio.currentTime) || audio.currentTime <= 0) return;
      sessionStorage.setItem('bgMusicTime', String(audio.currentTime));
      sessionStorage.setItem('bgMusicAt', String(Date.now()));
    };

    const restore = () => {
      const t0 = parseFloat(sessionStorage.getItem('bgMusicTime') || '0');
      const at = parseFloat(sessionStorage.getItem('bgMusicAt') || '0');
      if (!(t0 > 0) || !isFinite(audio.duration) || audio.duration <= 0) return;
      const gap = saved === 'on' && at ? Math.min(5, Math.max(0, (Date.now() - at) / 1000)) : 0;
      audio.currentTime = (t0 + gap) % audio.duration;
    };
    // Les métadonnées peuvent être déjà chargées quand ce script s'exécute : on gère les deux cas
    if (audio.readyState >= 1) restore(); else audio.addEventListener('loadedmetadata', restore, { once: true });

    let lastStore = 0;
    audio.addEventListener('timeupdate', () => { const n = performance.now(); if (n - lastStore > 400) { lastStore = n; store(); } });
    window.addEventListener('pagehide', store);
    window.addEventListener('beforeunload', store);
    document.addEventListener('visibilitychange', () => { if (document.hidden) store(); });
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href]')) store(); }, true);

    // Reprise automatique : si le navigateur refuse le son sans geste, on lit en sourdine
    // (la position continue d'avancer) et on remet le son dès la première interaction.
    let mutedResume = false;
    const unmute = () => { if (!mutedResume) return; mutedResume = false; audio.muted = false; };
    ['pointerdown', 'keydown', 'touchstart', 'click'].forEach(ev => document.addEventListener(ev, unmute, { capture: true }));
    if (saved === 'on') {
      audio.play().then(() => setIcon(true)).catch(() => {
        audio.muted = true;
        audio.play().then(() => { mutedResume = true; setIcon(true); }).catch(() => { audio.muted = false; });
      });
    }

    document.addEventListener('click', () => {
      if (sessionStorage.getItem('bgMusic') === 'off' || !audio.paused || (typeof ducked !== 'undefined' && ducked)) return;
      audio.play()
        .then(() => { setIcon(true); sessionStorage.setItem('bgMusic', 'on'); })
        .catch(() => {});
    }, { once: true });

    /* ── Jeu GBA : la musique du portfolio s'éteint en fondu pendant le jeu,
          puis revient en fondu quand on quitte le jeu (événement 'portfolio:music'). ── */
    let ducked = false, resumeAfter = false, fadeTimer = 0, baseVol = 1;
    const fade = (to, ms, done) => {
      clearInterval(fadeTimer);
      const from = audio.volume, t0 = performance.now();
      fadeTimer = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * k));
        if (k >= 1) { clearInterval(fadeTimer); done && done(); }
      }, 40);
    };
    document.addEventListener('portfolio:music', e => {
      if (e.detail === 'duck' && !ducked) {
        ducked = true; baseVol = audio.volume > 0 ? audio.volume : 1;
        resumeAfter = !audio.paused && sessionStorage.getItem('bgMusic') !== 'off';
        if (!audio.paused) fade(0, 1600, () => { if (ducked) audio.pause(); });
      } else if (e.detail === 'restore' && ducked) {
        ducked = false;
        if (resumeAfter && sessionStorage.getItem('bgMusic') !== 'off') {
          clearInterval(fadeTimer); audio.volume = 0;
          audio.play().then(() => fade(baseVol, 1800)).catch(() => { audio.volume = baseVol; });
          setIcon(true);
        } else { clearInterval(fadeTimer); audio.volume = baseVol; }
      }
    });

    audioBtn && audioBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (ducked) { // pendant le jeu : on mémorise le choix, la musique reprendra (ou non) à la sortie
        resumeAfter = !resumeAfter;
        setIcon(resumeAfter); sessionStorage.setItem('bgMusic', resumeAfter ? 'on' : 'off');
        return;
      }
      if (audio.paused) {
        audio.play();
        setIcon(true);
        sessionStorage.setItem('bgMusic', 'on');
      } else {
        audio.pause();
        setIcon(false);
        sessionStorage.setItem('bgMusic', 'off');
      }
    });
  }

})();


/* ─────────────────────────────────────────────────────────────
   BADGE 3D TROPHY TILT
   Tracks mouse position over each .cert-badge-wrap and applies
   a live rotateX/Y + golden shimmer, mimicking a Smash Bros trophy.
───────────────────────────────────────────────────────────── */
(function initBadgeTilt() {
  const MAX_TILT = 25;
  const MAX_GLOW = 22;

  document.querySelectorAll('.cert-badge-wrap').forEach(wrap => {
    const img = wrap.querySelector('.cert-badge-img');
    if (!img) return;

    // Inject shine overlay (already styled via CSS class)
    const shine = document.createElement('span');
    shine.className = 'cert-badge-shine';
    wrap.appendChild(shine);

    function onMove(e) {
      const rect = wrap.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width  / 2)));
      const dy   = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));

      const rotY  =  dx * MAX_TILT;
      const rotX  = -dy * MAX_TILT;
      const glowX =  dx * 10;
      const glowY =  dy * 10;

      img.style.transform =
        `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.1)`;
      img.style.filter =
        `brightness(1.13) drop-shadow(${glowX}px ${glowY}px ${MAX_GLOW}px rgba(255,200,60,.7))`;
      img.style.boxShadow =
        `${-rotY * .5}px ${rotX * .5}px 30px rgba(0,0,0,.28),
         0 0 0 2px rgba(255,190,50,.35)`;

      // Shimmer highlight follows cursor
      const shineX = 50 + dx * 38;
      const shineY = 50 + dy * 38;
      shine.style.backgroundImage =
        `radial-gradient(circle at ${shineX}% ${shineY}%,
           rgba(255,255,255,.6)  0%,
           rgba(255,255,255,.12) 45%,
           transparent 68%)`;
      shine.style.opacity = '1';
    }

    function onLeave() {
      img.style.transform = '';
      img.style.filter    = '';
      img.style.boxShadow = '';
      shine.style.opacity = '0';
    }

    wrap.addEventListener('mousemove',  onMove);
    wrap.addEventListener('mouseleave', onLeave);

    // Touch: static tilt on tap
    wrap.addEventListener('touchstart', () => {
      img.style.transform =
        `rotateY(-18deg) rotateX(10deg) scale(1.08)`;
      img.style.filter =
        `brightness(1.15) drop-shadow(-5px 8px 18px rgba(255,200,60,.65))`;
      shine.style.backgroundImage =
        `radial-gradient(circle at 35% 35%,
           rgba(255,255,255,.55) 0%, transparent 65%)`;
      shine.style.opacity = '1';
    }, { passive: true });
    wrap.addEventListener('touchend', onLeave);
  });
})();

/* ─────────────────────────────────────────────────────────────
   CISCO CERT 3D TILT (documents réels)
───────────────────────────────────────────────────────────── */
(function initCiscoCertTilt() {
  const MAX_TILT = 22;

  document.querySelectorAll('.cisco-cert-wrap').forEach(wrap => {
    const img   = wrap.querySelector('.cisco-cert-img');
    const shine = wrap.querySelector('.cisco-cert-shine');
    if (!img) return;

    wrap.addEventListener('mousemove', e => {
      const rect = wrap.getBoundingClientRect();
      const dx = (e.clientX - rect.left)  / rect.width  - 0.5;
      const dy = (e.clientY - rect.top)   / rect.height - 0.5;
      const rotY =  dx * MAX_TILT;
      const rotX = -dy * MAX_TILT;
      img.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.04)`;
      const sx = 50 + dx * 40;
      const sy = 50 + dy * 40;
      shine.style.backgroundImage = `radial-gradient(circle at ${sx}% ${sy}%,
        rgba(255,255,255,.55) 0%, transparent 65%)`;
      shine.style.opacity = '1';
    });

    wrap.addEventListener('mouseleave', () => {
      img.style.transform   = 'rotateY(0deg) rotateX(0deg) scale(1)';
      shine.style.opacity   = '0';
    });

    // Touch support
    wrap.addEventListener('touchstart', e => {
      const t    = e.touches[0];
      const rect = wrap.getBoundingClientRect();
      const dx   = (t.clientX - rect.left)  / rect.width  - 0.5;
      const dy   = (t.clientY - rect.top)   / rect.height - 0.5;
      img.style.transform = `rotateY(${dx*MAX_TILT}deg) rotateX(${-dy*MAX_TILT}deg) scale(1.04)`;
      shine.style.backgroundImage = `radial-gradient(circle at ${50+dx*40}% ${50+dy*40}%,
        rgba(255,255,255,.55) 0%, transparent 65%)`;
      shine.style.opacity = '1';
    }, { passive: true });
    wrap.addEventListener('touchend', () => {
      img.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
      shine.style.opacity = '0';
    });
  });
})();

/* ═══════════════════════════════════════════════════════════
   CARROUSEL CERTIFICATIONS CISCO
═══════════════════════════════════════════════════════════ */
function initCiscoCarousel() {
  const track   = document.getElementById('carouselTrack');
  const btnPrev = document.getElementById('carouselPrev');
  const btnNext = document.getElementById('carouselNext');
  const dotsEl  = document.getElementById('carouselDots');
  if (!track) return;

  const slides    = Array.from(track.querySelectorAll('.cisco-carousel__slide'));
  const total     = slides.length;
  let   current   = 0;

  /* Nombre de slides visibles selon la largeur */
  function visibleCount() {
    const w = window.innerWidth;
    if (w <= 560) return 1;
    if (w <= 900) return 2;
    return 3;
  }

  /* Largeur d'un slide + gap (en px) — recalculé à chaque appel pour éviter offsetWidth=0 */
  function slideWidth() {
    const gap   = 20; // 1.25rem ≈ 20px
    const wrapW = track.parentElement.getBoundingClientRect().width || track.parentElement.offsetWidth;
    const vis   = visibleCount();
    return (wrapW - gap * (vis - 1)) / vis + gap;
  }

  /* Crée les dots */
  function buildDots() {
    dotsEl.innerHTML = '';
    const pages = total - visibleCount() + 1;
    for (let i = 0; i < pages; i++) {
      const btn = document.createElement('button');
      btn.className = 'cisco-carousel__dot' + (i === current ? ' cisco-carousel__dot--active' : '');
      btn.setAttribute('aria-label', `Slide ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    }
  }

  function updateDots() {
    dotsEl.querySelectorAll('.cisco-carousel__dot').forEach((d, i) => {
      d.classList.toggle('cisco-carousel__dot--active', i === current);
    });
  }

  function updateBtns() {
    btnPrev.disabled = current === 0;
    btnNext.disabled = current >= total - visibleCount();
  }

  function goTo(idx) {
    const maxIdx = Math.max(0, total - visibleCount());
    current = Math.min(Math.max(idx, 0), maxIdx);
    track.style.transform = `translateX(-${current * slideWidth()}px)`;
    updateDots();
    updateBtns();
  }

  btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext.addEventListener('click', () => goTo(current + 1));

  /* Swipe tactile */
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
  });

  /* Recalcul au resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const maxIdx = Math.max(0, total - visibleCount());
      if (current > maxIdx) current = maxIdx;
      buildDots();
      goTo(current);
    }, 120);
  });

  /* Init */
  buildDots();
  updateBtns();
  goTo(0); // force recalcul après layout complet
}

/* ═══════════════════════════════════════════════════════════
   CARROUSEL BADGES
═══════════════════════════════════════════════════════════ */
function initBadgeCarousel() {
  const track   = document.getElementById('badgeCarouselTrack');
  const btnPrev = document.getElementById('badgeCarouselPrev');
  const btnNext = document.getElementById('badgeCarouselNext');
  const dotsEl  = document.getElementById('badgeCarouselDots');
  if (!track) return;

  const slides    = Array.from(track.querySelectorAll('.cisco-carousel__slide'));
  const total     = slides.length;
  let   current   = 0;

  function visibleCount() {
    const w = window.innerWidth;
    if (w <= 560) return 1;
    if (w <= 900) return 2;
    return 3;
  }

  function slideWidth() {
    const gap   = 20;
    const wrapW = track.parentElement.getBoundingClientRect().width || track.parentElement.offsetWidth;
    const vis   = visibleCount();
    return (wrapW - gap * (vis - 1)) / vis + gap;
  }

  function buildDots() {
    dotsEl.innerHTML = '';
    const pages = Math.max(1, total - visibleCount() + 1);
    for (let i = 0; i < pages; i++) {
      const btn = document.createElement('button');
      btn.className = 'cisco-carousel__dot' + (i === current ? ' cisco-carousel__dot--active' : '');
      btn.setAttribute('aria-label', `Badge ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    }
  }

  function updateDots() {
    dotsEl.querySelectorAll('.cisco-carousel__dot').forEach((d, i) => {
      d.classList.toggle('cisco-carousel__dot--active', i === current);
    });
  }

  function updateBtns() {
    btnPrev.disabled = current === 0;
    btnNext.disabled = current >= total - visibleCount();
  }

  function goTo(idx) {
    const maxIdx = Math.max(0, total - visibleCount());
    current = Math.min(Math.max(idx, 0), maxIdx);
    track.style.transform = `translateX(-${current * slideWidth()}px)`;
    updateDots();
    updateBtns();
  }

  btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext.addEventListener('click', () => goTo(current + 1));

  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const maxIdx = Math.max(0, total - visibleCount());
      if (current > maxIdx) current = maxIdx;
      buildDots();
      goTo(current);
    }, 120);
  });

  /* Init */
  buildDots();
  updateBtns();
  goTo(0); // force recalcul après layout complet
}

/* Lance les deux carrousels une fois que tout le layout est prêt */
if (document.readyState === 'complete') {
  initCiscoCarousel();
  initBadgeCarousel();
} else {
  window.addEventListener('load', () => {
    initCiscoCarousel();
    initBadgeCarousel();
  });
}


/* ═══════ LIENS RAPIDES (haut de page) + CADENAS / CODE D'ACCÈS ═══════ */
(function initSideRail() {
  const top = $('#toTop'), rail = $('.side-rail'); if (!top || !rail) return;
  const sync = () => rail.classList.toggle('show', window.scrollY > 80);
  addEventListener('scroll', sync, { passive: true }); sync();
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
})();

(function initLock() {
  /* ⚠️ Vérification côté navigateur uniquement : le code est visible dans le source.
     À changer ici. Ne protège pas de données réellement sensibles. */
  const ACCESS_CODE = '2026';
  const btn = $('#lockBtn'), panel = $('#lockPanel'), form = $('#lockForm'), input = $('#lockInput'), msg = $('#lockMsg'), icon = $('#lockIcon');
  if (!btn || !panel) return;
  const setUnlocked = () => { btn.classList.add('is-unlocked'); icon.className = 'fa-solid fa-lock-open'; document.body.classList.add('is-unlocked'); };
  try { if (sessionStorage.getItem('access') === 'ok') setUnlocked(); } catch (_) {}
  const say = (t, c) => { msg.textContent = t; msg.className = 'lock-panel__msg' + (c ? ' ' + c : ''); };
  const open = () => { panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false'); btn.setAttribute('aria-expanded', 'true'); const f = () => { if (panel.classList.contains('is-open') && document.activeElement !== input) input.focus(); }; setTimeout(f, 60); setTimeout(f, 280); };
  const close = () => { panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false'); input.blur(); };
  btn.addEventListener('click', e => { e.stopPropagation(); panel.classList.contains('is-open') ? close() : open(); });
  document.addEventListener('click', e => { if (panel.classList.contains('is-open') && !panel.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('is-open')) { close(); btn.focus(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value === ACCESS_CODE) {
      try { sessionStorage.setItem('access', 'ok'); } catch (_) {}
      setUnlocked(); say('Accès accordé ✓', 'is-ok'); input.value = '';
      document.dispatchEvent(new CustomEvent('portfolio:unlock'));
      setTimeout(close, 900);
    } else {
      say('Code incorrect', 'is-error'); input.select();
      panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake');
    }
  });
  input.addEventListener('input', () => say(''));
})();


/* ═══════ CODE KONAMI → ÉMULATEUR GBA ═══════
   ↑ ↑ ↓ ↓ ← → ← → B A Entrée  → ouvre l'émulateur dans une fenêtre.
   L'émulateur (assets/gba/gba.html) est chargé à l'ouverture et détruit à la fermeture. */
(function initKonami() {
  const SEQ = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a', 'Enter'];
  let pos = 0, modal = null, frame = null;

  const GAMES = [
    { id: 'pokemon', title: 'Pokémon - Émeraude Version', sub: 'Game Boy Advance · RPG', img: 'assets/img/games/pokemon.jpg' },
    { id: 'mario',   title: 'Mario & Luigi - Superstar Saga', sub: 'Game Boy Advance · RPG', img: 'assets/img/games/mario.jpg' },
  ];
  const KEYS = [['Haut', 'Z'], ['Bas', 'S'], ['Gauche', 'Q'], ['Droite', 'D'], ['Bouton A', 'M'], ['Bouton B', 'L'], ['Gâchette L', 'O'], ['Gâchette R', 'P'], ['Start', 'Entrée'], ['Select', 'Maj gauche']];

  function build() {
    modal = document.createElement('div');
    modal.className = 'gba-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Émulateur Game Boy Advance'); modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="gba-modal__backdrop"></div>' +
      '<div class="gba-modal__panel">' +
        '<div class="gba-modal__bar">' +
          '<span class="gba-modal__title"><i class="fa-solid fa-gamepad"></i><b id="gbaTitle">Game Boy Advance</b></span>' +
          '<div class="gba-modal__actions">' +
            '<button type="button" class="gba-btn" id="gbaBack" hidden><i class="fa-solid fa-arrow-left"></i> Changer de jeu</button>' +
            '<button type="button" class="gba-btn" id="gbaFs" hidden><i class="fa-solid fa-expand"></i> Plein écran</button>' +
            '<button type="button" class="gba-modal__close" aria-label="Fermer">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="gba-modal__body">' +
          '<div class="gba-screen" id="gbaScreen"></div>' +
          '<aside class="gba-keys" aria-label="Touches assignées"><h3><i class="fa-regular fa-keyboard"></i> Touches</h3><ul id="gbaKeys"></ul><p>Les touches se modifient dans le menu ⚙ de l’émulateur.</p></aside>' +
        '</div>' +
      '</div>';
    document.body.append(modal);
    const ul = $('#gbaKeys', modal);
    KEYS.forEach(([n, k]) => { const li = document.createElement('li'); const sp = document.createElement('span'); sp.textContent = n; const kb = document.createElement('kbd'); kb.textContent = k; li.append(sp, kb); ul.append(li); });
    $('.gba-modal__backdrop', modal).addEventListener('click', close);
    $('.gba-modal__close', modal).addEventListener('click', close);
    $('#gbaBack', modal).addEventListener('click', showPicker);
    $('#gbaFs', modal).addEventListener('click', () => {
      const el = $('#gbaScreen', modal);
      document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen && el.requestFullscreen());
    });
  }
  const music = d => document.dispatchEvent(new CustomEvent('portfolio:music', { detail: d }));
  // Le jeu signale son démarrage (message envoyé par assets/gba/gba.html) → fondu de la musique du site
  window.addEventListener('message', e => { if (frame && e.source === frame.contentWindow && e.data && e.data.type === 'gba-start') music('duck'); });
  function showPicker() { // écran de choix du jeu
    const screen = $('#gbaScreen', modal);
    music('restore');
    if (frame) { frame.remove(); frame = null; } // coupe l'émulateur et le son
    screen.className = 'gba-screen gba-screen--pick'; screen.replaceChildren();
    $('#gbaTitle', modal).textContent = 'Game Boy Advance';
    $('#gbaBack', modal).hidden = true; $('#gbaFs', modal).hidden = true;
    const wrap = document.createElement('div'); wrap.className = 'gba-pick';
    const h = document.createElement('h2'); h.textContent = 'Choisis ton jeu';
    const p = document.createElement('p'); p.textContent = 'Les ROMs sont lues depuis le dossier rom du site.';
    const grid = document.createElement('div'); grid.className = 'gba-pick__grid';
    GAMES.forEach(g => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gba-card';
      b.innerHTML = '<img class="gba-card__cover" src="' + g.img + '" alt="" width="64" height="64" /><span class="gba-card__txt"><strong></strong><small></small></span><i class="fa-solid fa-play gba-card__go"></i>';
      $('strong', b).textContent = g.title; $('small', b).textContent = g.sub;
      b.addEventListener('click', () => launch(g));
      grid.append(b);
    });
    wrap.append(h, p, grid); screen.append(wrap);
    setTimeout(() => { const f = $('.gba-card', screen); f && f.focus(); }, 60);
  }
  function launch(g) {
    const screen = $('#gbaScreen', modal);
    screen.className = 'gba-screen'; screen.replaceChildren();
    frame = document.createElement('iframe');
    frame.src = 'assets/gba/gba.html?game=' + g.id; frame.title = g.title;
    frame.setAttribute('allow', 'fullscreen; gamepad; autoplay');
    frame.addEventListener('load', () => frame && frame.focus());
    screen.append(frame);
    $('#gbaTitle', modal).textContent = g.title;
    $('#gbaBack', modal).hidden = false; $('#gbaFs', modal).hidden = false;
  }
  function closeLock() { // ferme le panneau du cadenas si le code a été saisi dedans
    const lp = $('#lockPanel'), li = $('#lockInput'), lb = $('#lockBtn'), lm = $('#lockMsg');
    if (lp) { lp.classList.remove('is-open'); lp.setAttribute('aria-hidden', 'true'); }
    if (li) { li.value = ''; li.blur(); }
    if (lb) lb.setAttribute('aria-expanded', 'false');
    if (lm) { lm.textContent = ''; lm.className = 'lock-panel__msg'; }
  }
  function open() {
    closeLock();
    if (!modal) build();
    showPicker();
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    toast('🎮 Code activé !');
  }
  function close() {
    if (!modal) return;
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen();
    if (frame) { frame.remove(); frame = null; } // coupe l'émulateur et le son
    music('restore');
  }
  const ALIAS = { Up: 'ArrowUp', Down: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight' };
  const ZQSD = { z: 'ArrowUp', s: 'ArrowDown', q: 'ArrowLeft', d: 'ArrowRight' };
  const IGNORED = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock', 'Dead'];
  // Phase de capture : aucun autre script ne peut intercepter les touches avant celui-ci
  window.addEventListener('keydown', e => {
    if (location.hash === '#keys') toast('key=' + e.key + ' · code=' + e.code + ' · keyCode=' + e.keyCode);
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) return close();
    if (modal && modal.classList.contains('is-open')) return;
    if (e.repeat || IGNORED.includes(e.key) || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target, typing = t && t.id !== 'lockInput' && t.tagName && (/^(textarea|select)$/i.test(t.tagName) || (/^input$/i.test(t.tagName) && !/^(button|checkbox|radio|submit)$/i.test(t.type)) || t.isContentEditable);
    if (typing) { pos = 0; return; }
    const CODES = { 38: 'ArrowUp', 40: 'ArrowDown', 37: 'ArrowLeft', 39: 'ArrowRight' };
    let k = ALIAS[e.key] || e.key;
    // Repli si le navigateur ne renseigne pas e.key : on lit e.code, puis e.keyCode
    if (!k || k === 'Unidentified' || /^Numpad(Up|Down|Left|Right)$/.test(k)) k = /^Arrow/.test(e.code || '') ? e.code : (CODES[e.keyCode] || k);
    if (t && t.id === 'lockInput' && /^Arrow/.test(k)) { // flèche dans le champ du cadenas : affiche un point comme les autres touches
      e.preventDefault();
      t.value += { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[k];
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (k.length === 1) k = k.toLowerCase();
    k = ZQSD[k] || k; // clavier AZERTY sans flèches : Z Q S D = ↑ ← ↓ →
    if (k === 'Enter' || e.code === 'NumpadEnter') k = 'Enter';
    if (k === SEQ[pos]) { pos++; if (pos === SEQ.length) { pos = 0; e.preventDefault(); open(); } }
    else pos = (k === SEQ[0]) ? 1 : 0;
  }, true);
})();


/* ── Portable 3D : ouverture à l'arrivée, balancement doux, survol (parallaxe)
      et glisser-déposer avec inertie. Un seul rAF, coupé quand le portable est hors écran. ── */
(function initLaptop3D() {
  const lap = $('#laptop3d'); if (!lap) return;
  const host = lap.parentElement;
  if (reduceMotion) return; // valeurs CSS par défaut : portable ouvert, fixe
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => 1 - Math.pow(1 - t, 4);
  const st = { ry: -16, rx: -20, lid: -88, vry: 0, hover: null, drag: false, lastX: 0, lastT: 0, visible: true, raf: 0, t0: performance.now(), openT0: null };

  function frame(now) {
    const t = (now - st.t0) / 1000;
    // 1) ouverture du couvercle (≈ 1,3 s)
    if (st.openT0 === null) st.openT0 = now;
    const o = clamp((now - st.openT0 - 150) / 1300, 0, 1);
    st.lid = -88 + (10 + 88) * ease(o) + (o >= 1 ? Math.sin(t * 0.8) * 0.6 : 0);
    // 2) cible de rotation : glisser > survol > balancement automatique
    let tRy, tRx;
    if (st.drag) { tRy = st.ry; tRx = st.rx; }
    else if (st.hover) { tRy = st.hover.x * 28; tRx = -20 + st.hover.y * 7; }
    else { tRy = -6 + Math.sin(t * 0.55) * 20; tRx = -20 + Math.sin(t * 0.37) * 2.2; }
    if (!st.drag) {
      st.ry += st.vry; st.vry *= 0.94;                      // inertie après un lancer
      if (Math.abs(st.vry) < 0.02) st.vry = 0;
      const k = st.vry ? 0.012 : 0.06;                      // rappel doux vers la cible
      st.ry += (tRy - st.ry) * k; st.rx += (tRx - st.rx) * 0.06;
    }
    st.ry = clamp(st.ry, -62, 62);
    lap.style.setProperty('--ryn', st.ry.toFixed(2)); lap.style.setProperty('--rxn', st.rx.toFixed(2)); lap.style.setProperty('--lid', st.lid.toFixed(2));
    st.raf = st.visible ? requestAnimationFrame(frame) : 0;
  }
  const start = () => { if (!st.raf) st.raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => { st.visible = es[0].isIntersecting; if (st.visible) start(); }, { threshold: 0.05 }).observe(lap);
  document.addEventListener('visibilitychange', () => { st.visible = !document.hidden; if (st.visible) start(); });

  host.addEventListener('pointermove', e => {
    if (st.drag) {
      const dx = e.clientX - st.lastX, dt = Math.max(1, e.timeStamp - st.lastT);
      st.ry = clamp(st.ry + dx * 0.32, -62, 62); st.vry = clamp(dx / dt * 5, -6, 6);
      st.rx = clamp(st.rx + (e.movementY || 0) * 0.08, -28, -10);
      st.lastX = e.clientX; st.lastT = e.timeStamp; return;
    }
    const r = lap.getBoundingClientRect();
    st.hover = { x: clamp(((e.clientX - r.left) / r.width - .5) * 2, -1, 1), y: clamp(((e.clientY - r.top) / r.height - .5) * 2, -1, 1) };
  });
  host.addEventListener('pointerleave', () => { st.hover = null; });
  host.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    st.drag = true; st.vry = 0; st.lastX = e.clientX; st.lastT = e.timeStamp;
    host.classList.add('is-dragging'); host.setPointerCapture(e.pointerId);
  });
  const end = e => { if (!st.drag) return; st.drag = false; host.classList.remove('is-dragging'); try { host.releasePointerCapture(e.pointerId); } catch (_) {} };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  start();
})();


/* ── Clavier AZERTY du portable : vraies touches, qui s'enfoncent quand on tape ── */
(function initLaptopKeys() {
  const tray = $('.laptop3d__keys'); if (!tray) return;
  // [code physique, légende principale, légende du haut (Maj), largeur en demi-colonnes sur 30]
  const R = [
    [['Escape', 'Échap'], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 'F' + (i + 1)]), ['Delete', 'Suppr']],
    [['Backquote', '²', '', 2], ['Digit1', '&', '1'], ['Digit2', 'é', '2'], ['Digit3', '"', '3'], ['Digit4', "'", '4'], ['Digit5', '(', '5'], ['Digit6', '-', '6'], ['Digit7', 'è', '7'], ['Digit8', '_', '8'], ['Digit9', 'ç', '9'], ['Digit0', 'à', '0'], ['Minus', ')', '°'], ['Equal', '=', '+'], ['Backspace', '⌫', '', 4]],
    [['Tab', '⇥', '', 4], ['KeyQ', 'A'], ['KeyW', 'Z'], ['KeyE', 'E'], ['KeyR', 'R'], ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'], ['KeyI', 'I'], ['KeyO', 'O'], ['KeyP', 'P'], ['BracketLeft', '^', '¨'], ['BracketRight', '$', '£'], ['Backslash', '*', 'µ']],
    [['CapsLock', '⇪', '', 4], ['KeyA', 'Q'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'], ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyL', 'L'], ['Semicolon', 'M'], ['Quote', 'ù', '%'], ['Enter', 'Entrée ↵', '', 4]],
    [['ShiftLeft', '⇧', '', 4], ['KeyZ', 'W'], ['KeyX', 'X'], ['KeyC', 'C'], ['KeyV', 'V'], ['KeyB', 'B'], ['KeyN', 'N'], ['KeyM', ',', '?'], ['Comma', ';', '.'], ['Period', ':', '/'], ['Slash', '!', '§'], ['ShiftRight', '⇧', '', 6]],
    [['ControlLeft', 'Ctrl'], ['Fn', 'Fn'], ['MetaLeft', '⊞'], ['AltLeft', 'Alt'], ['Space', '', '', 12], ['AltRight', 'Alt Gr'], ['ControlRight', 'Ctrl'], ['ArrowLeft', '←'], ['STACK', ['ArrowUp', '↑'], ['ArrowDown', '↓']], ['ArrowRight', '→']],
  ];
  const key = ([code, main, top, span]) => {
    const k = document.createElement('i'); k.className = 'k'; k.dataset.c = code;
    if (/^F\d+$|^Escape$|^Delete$|^Fn$|^Control|^Alt|^Meta/.test(code)) k.classList.add('k--fn');
    if (span && span >= 4) k.classList.add('k--wide');
    k.style.gridColumn = 'span ' + (span || 2);
    if (top) { const s = document.createElement('small'); s.textContent = top; k.append(s); }
    k.append(document.createTextNode(main)); return k;
  };
  R.forEach((row, i) => {
    const el = document.createElement('div'); el.className = 'kr' + (i === 0 ? ' kr--f' : '');
    row.forEach(def => {
      if (def[0] === 'STACK') {
        const s = document.createElement('div'); s.className = 'k--stack'; s.style.gridColumn = 'span 2';
        [def[1], def[2]].forEach(d => { const k = key(d); k.style.gridColumn = ''; s.append(k); }); el.append(s);
      } else { const k = key(def); if (i === 0) k.style.gridColumn = ''; el.append(k); }
    });
    tray.append(el);
  });
  // Les touches s'enfoncent quand on tape sur le vrai clavier (par position physique)
  const find = code => tray.querySelector('[data-c="' + code + '"]');
  addEventListener('keydown', e => { const k = find(e.code); if (k) k.classList.add('is-down'); });
  addEventListener('keyup', e => { const k = find(e.code); if (k) k.classList.remove('is-down'); });
  addEventListener('blur', () => tray.querySelectorAll('.is-down').forEach(k => k.classList.remove('is-down')));
})();
