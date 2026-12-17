/* ═══════════════════════════════════════════════════════════════
   PAGE GITHUB — charge les dépôts publics via l'API GitHub
   Compte : ayoubhry · cache de session 10 min (limite API : 60 req/h)
═══════════════════════════════════════════════════════════════ */
(function initGithubRepos() {
  const USER = 'ayoubhry';
  const grid = document.getElementById('ghGrid');
  if (!grid) return;

  const $ = id => document.getElementById(id);
  const els = {
    search: $('ghSearch'), sort: $('ghSort'), forks: $('ghForks'),
    filters: $('ghFilters'), empty: $('ghEmpty'), error: $('ghError'),
    repos: $('ghCountRepos'), stars: $('ghCountStars'), followers: $('ghCountFollowers'),
    bio: $('ghBio'), avatar: $('ghAvatar'),
  };

  const LANG_COLORS = {
    JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5', HTML:'#e34c26', CSS:'#563d7c',
    Shell:'#89e051', PowerShell:'#012456', Java:'#b07219', C:'#555555', 'C++':'#f34b7d',
    'C#':'#178600', PHP:'#4F5D95', Go:'#00ADD8', Rust:'#dea584', Dockerfile:'#384d54',
    SCSS:'#c6538c', Jupyter:'#DA5B0B', 'Jupyter Notebook':'#DA5B0B', Batchfile:'#C1F12E',
    Makefile:'#427819', Ruby:'#701516', Kotlin:'#A97BFF', Vue:'#41b883',
  };

  const state = { repos: [], lang: 'all' };

  const fmtDate = iso => new Date(iso).toLocaleDateString('fr-FR', { day:'numeric', month:'short', year:'numeric' });

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function icon(classes) { const i = document.createElement('i'); i.className = classes; return i; }

  function card(repo) {
    const a = el('article', 'gh-card');

    const top = el('div', 'gh-card__top');
    top.append(icon('fa-regular fa-folder-open gh-card__folder'));
    const name = el('a', 'gh-card__name', repo.name);
    name.href = repo.html_url; name.target = '_blank'; name.rel = 'noopener';
    top.append(name);
    if (repo.fork) top.append(el('span', 'gh-badge', 'Fork'));
    if (repo.archived) top.append(el('span', 'gh-badge', 'Archivé'));
    a.append(top);

    a.append(el('p', 'gh-card__desc', repo.description || 'Pas de description.'));

    if (repo.topics && repo.topics.length) {
      const tags = el('div', 'gh-card__topics');
      repo.topics.slice(0, 5).forEach(t => tags.append(el('span', 'gh-topic', t)));
      a.append(tags);
    }

    const meta = el('div', 'gh-card__meta');
    if (repo.language) {
      const l = el('span', 'gh-meta');
      const dot = el('span', 'gh-dot'); dot.style.background = LANG_COLORS[repo.language] || '#8b949e';
      l.append(dot, document.createTextNode(repo.language));
      meta.append(l);
    }
    if (repo.stargazers_count) { const m = el('span', 'gh-meta'); m.append(icon('fa-regular fa-star'), document.createTextNode(' ' + repo.stargazers_count)); meta.append(m); }
    if (repo.forks_count)      { const m = el('span', 'gh-meta'); m.append(icon('fa-solid fa-code-fork'), document.createTextNode(' ' + repo.forks_count)); meta.append(m); }
    const up = el('span', 'gh-meta gh-meta--date'); up.append(icon('fa-regular fa-clock'), document.createTextNode(' ' + fmtDate(repo.pushed_at || repo.updated_at)));
    meta.append(up);
    a.append(meta);

    const actions = el('div', 'gh-card__actions');
    const code = el('a', 'btn btn--sm btn--outline'); code.href = repo.html_url; code.target = '_blank'; code.rel = 'noopener';
    code.append(icon('fa-brands fa-github'), document.createTextNode(' Code'));
    actions.append(code);
    if (repo.homepage) {
      const url = /^https?:\/\//i.test(repo.homepage) ? repo.homepage : 'https://' + repo.homepage;
      const demo = el('a', 'btn btn--sm btn--primary'); demo.href = url; demo.target = '_blank'; demo.rel = 'noopener';
      demo.append(icon('fa-solid fa-arrow-up-right-from-square'), document.createTextNode(' Démo'));
      actions.append(demo);
    }
    a.append(actions);
    return a;
  }

  function visibleRepos() {
    const q = els.search.value.trim().toLowerCase();
    let list = state.repos.filter(r => els.forks.checked || !r.fork);
    if (state.lang !== 'all') list = list.filter(r => r.language === state.lang);
    if (q) list = list.filter(r => (r.name + ' ' + (r.description || '') + ' ' + (r.topics || []).join(' ')).toLowerCase().includes(q));
    const by = els.sort.value;
    list.sort((a, b) =>
      by === 'stars' ? (b.stargazers_count - a.stargazers_count) || a.name.localeCompare(b.name)
      : by === 'name' ? a.name.localeCompare(b.name)
      : new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at));
    return list;
  }

  function render() {
    const list = visibleRepos();
    grid.replaceChildren(...list.map(card));
    els.empty.hidden = list.length > 0;
  }

  function buildFilters() {
    const base = state.repos.filter(r => els.forks.checked || !r.fork);
    const counts = {};
    base.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
    const langs = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (state.lang !== 'all' && !counts[state.lang]) state.lang = 'all';
    const mk = (value, label) => {
      const b = el('button', 'gh-chip' + (state.lang === value ? ' is-active' : ''), label);
      b.type = 'button';
      b.addEventListener('click', () => { state.lang = value; buildFilters(); render(); });
      return b;
    };
    els.filters.replaceChildren(mk('all', 'Tous (' + base.length + ')'), ...langs.map(l => mk(l, l + ' (' + counts[l] + ')')));
  }

  function updateStats(user) {
    const own = state.repos.filter(r => !r.fork);
    els.repos.textContent = user ? user.public_repos : own.length;
    els.stars.textContent = state.repos.reduce((n, r) => n + r.stargazers_count, 0);
    els.followers.textContent = user ? user.followers : '–';
    if (user && user.bio) els.bio.textContent = user.bio;
  }

  async function getJSON(url, key) {
    const cached = sessionStorage.getItem(key);
    if (cached) {
      try { const { t, d } = JSON.parse(cached); if (Date.now() - t < 600000) return d; } catch (_) {}
    }
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (_) {}
    return d;
  }

  async function load() {
    try {
      const [repos, user] = await Promise.all([
        getJSON('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed', 'gh_repos_' + USER),
        getJSON('https://api.github.com/users/' + USER, 'gh_user_' + USER).catch(() => null),
      ]);
      state.repos = repos;
      updateStats(user);
      buildFilters();
      render();
    } catch (err) {
      grid.replaceChildren();
      els.error.hidden = false;
    }
  }

  els.search.addEventListener('input', render);
  els.sort.addEventListener('change', render);
  els.forks.addEventListener('change', () => { buildFilters(); render(); });
  load();
})();
