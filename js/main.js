document.addEventListener('DOMContentLoaded', () => {
  const intro = document.getElementById('intro-screen');
  const activities = document.getElementById('activities-screen');
  const links = document.getElementById('links-screen');

  function show(screen) {
    [intro, activities, links].forEach(s => s && s.classList.remove('active'));
    if (screen) screen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('start-btn')?.addEventListener('click', () => show(activities));
  document.getElementById('back-to-welcome')?.addEventListener('click', () => show(intro));
  document.getElementById('open-links')?.addEventListener('click', () => show(links));
  document.getElementById('links-back')?.addEventListener('click', () => show(activities));

  // Theme: dark → light → glass → dark
  const toggle = document.getElementById('theme-toggle');
  toggle?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : cur === 'light' ? 'glass' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Filters
  const chips = document.querySelectorAll('.chip');
  const cards = document.querySelectorAll('.activity-card');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      const f = chip.dataset.f;
      cards.forEach(card => {
        card.style.display = (f === 'all' || card.dataset.cat === f) ? '' : 'none';
      });
    });
  });

  // Search
  document.getElementById('search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    cards.forEach(card => {
      card.style.display = card.innerText.toLowerCase().includes(q) ? '' : 'none';
    });
  });

  // Progress Map
  function renderProgressMap() {
    if (typeof getActivitiesMeta !== 'function' || typeof getProgress !== 'function') return;
    const meta = getActivitiesMeta();
    const prog = getProgress();
    const doneCount = meta.filter(a => prog[a.id]?.done).length;

    const doneEl = document.getElementById('progress-done');
    const totalEl = document.getElementById('progress-total');
    const fillEl = document.getElementById('progress-bar-fill');
    const chaptersEl = document.getElementById('progress-chapters');
    if (!chaptersEl) return;

    if (doneEl) doneEl.textContent = doneCount;
    if (totalEl) totalEl.textContent = meta.length;
    if (fillEl) fillEl.style.width = (meta.length ? (doneCount / meta.length) * 100 : 0) + '%';

    const byChapter = { 2: [], 3: [] };
    meta.forEach(a => {
      if (byChapter[a.chapter]) byChapter[a.chapter].push(a);
    });

    chaptersEl.innerHTML = '';
    [2, 3].forEach(ch => {
      const list = byChapter[ch] || [];
      if (!list.length) return;
      const block = document.createElement('div');
      block.className = 'progress-chapter';
      const title = ch === 2 ? 'Chapter 2 · Cybersecurity' : 'Chapter 3 · Web Applications';
      block.innerHTML = `<h4>${title}</h4>`;
      const nodes = document.createElement('div');
      nodes.className = 'progress-nodes';
      list.forEach((a, i) => {
        if (i > 0) {
          const conn = document.createElement('span');
          conn.className = 'progress-connector';
          conn.setAttribute('aria-hidden', 'true');
          nodes.appendChild(conn);
        }
        const p = prog[a.id];
        const link = document.createElement('a');
        link.className = 'progress-node' + (p?.done ? ' done' : '');
        link.href = 'games/' + a.id + '.html';
        link.innerHTML = `<span class="dot"></span><span>${a.name}</span>` +
          (p?.done && typeof p.score === 'number' ? `<span class="node-score">${p.score}</span>` : '');
        nodes.appendChild(link);
      });
      block.appendChild(nodes);
      chaptersEl.appendChild(block);
    });

    // Mark activity cards
    document.querySelectorAll('.activity-card').forEach(card => {
      const href = card.querySelector('a.card-btn')?.getAttribute('href') || '';
      const id = href.split('/').pop()?.replace(/\.html$/i, '') || '';
      if (id && prog[id]?.done) card.classList.add('done-card');
      else card.classList.remove('done-card');
    });
  }

  renderProgressMap();
  // Re-render when returning to tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') renderProgressMap();
  });
});
