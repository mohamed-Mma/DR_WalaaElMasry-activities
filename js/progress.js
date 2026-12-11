/* Progress map + Score card — shared */
(function () {
  const STORAGE_KEY = 'walaa_activities_progress';

  const ACTIVITIES = [
    { id: 'network-defender', name: 'Network Defender', chapter: 2, cat: 'network' },
    { id: 'mfa', name: 'MFA Lab', chapter: 2, cat: 'crypto' },
    { id: 'public-key', name: 'Public Key Lab', chapter: 2, cat: 'crypto' },
    { id: 'digital-signature', name: 'Digital Signature Lab', chapter: 2, cat: 'crypto' },
    { id: 'incident-commander', name: 'Incident Commander', chapter: 2, cat: 'incident' },
    { id: 'trace-the-request', name: 'Trace the Request', chapter: 3, cat: 'web' },
    { id: 'web-app-architect', name: 'Web App Architect', chapter: 3, cat: 'web' },
    { id: 'web-chat-simulator', name: 'Web Chat Simulator', chapter: 3, cat: 'web' },
    { id: 'frontend-rescue', name: 'Frontend Rescue', chapter: 3, cat: 'web' }
  ];

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  /** Mark activity complete. score optional (0-100). */
  window.markActivityComplete = function (id, score) {
    const data = load();
    const prev = data[id] || {};
    const best = typeof score === 'number'
      ? Math.max(prev.score || 0, score)
      : (prev.score || null);
    data[id] = {
      done: true,
      score: best,
      at: new Date().toISOString()
    };
    save(data);
    return data[id];
  };

  window.getProgress = function () {
    return load();
  };

  window.getActivitiesMeta = function () {
    return ACTIVITIES.slice();
  };

  /** Detect activity id from path, e.g. games/mfa.html → mfa */
  function currentActivityId() {
    const path = (location.pathname || location.href).split('/').pop() || '';
    return path.replace(/\.html$/i, '').toLowerCase();
  }

  /**
   * Draw a shareable score card on canvas and return data URL (png).
   */
  window.generateScoreCard = function (opts) {
    const {
      title = 'Activity',
      score = null,
      rank = '',
      subtitle = 'Year 2 Baccalaureate · Programming & AI'
    } = opts || {};

    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0B0D12');
    bg.addColorStop(0.45, '#141B2D');
    bg.addColorStop(1, '#0C1528');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Soft glows
    function glow(x, y, r, color) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    glow(200, 180, 420, 'rgba(59,130,246,0.35)');
    glow(900, 280, 380, 'rgba(34,211,238,0.22)');
    glow(540, 1100, 400, 'rgba(139,92,246,0.2)');

    // Glass panel
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, 70, 100, W - 140, H - 200, 40);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    roundRect(ctx, 70, 100, W - 140, H - 200, 40);
    ctx.stroke();

    // Badge
    ctx.fillStyle = 'rgba(34,211,238,0.15)';
    roundRect(ctx, W / 2 - 160, 150, 320, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#22D3EE';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ACTIVITY COMPLETE', W / 2, 184);

    // Title
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 52px "Space Grotesk", Inter, system-ui, sans-serif';
    wrapText(ctx, title, W / 2, 300, W - 220, 60);

    // Score circle
    if (typeof score === 'number') {
      const cx = W / 2;
      const cy = 560;
      const radius = 140;

      ctx.beginPath();
      ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 14;
      ctx.stroke();

      const pct = Math.max(0, Math.min(100, score)) / 100;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 12, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      const arcGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
      arcGrad.addColorStop(0, '#3B82F6');
      arcGrad.addColorStop(1, '#22D3EE');
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 72px "Space Grotesk", Inter, sans-serif';
      ctx.fillText(String(score), cx, cy + 10);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.fillText('SCORE', cx, cy + 48);
    } else {
      ctx.fillStyle = '#4ade80';
      ctx.font = '700 48px "Space Grotesk", Inter, sans-serif';
      ctx.fillText('✓ Completed', W / 2, 560);
    }

    // Rank
    if (rank) {
      ctx.fillStyle = 'rgba(139,92,246,0.2)';
      roundRect(ctx, W / 2 - 180, 760, 360, 56, 28);
      ctx.fill();
      ctx.fillStyle = '#C4B5FD';
      ctx.font = '600 24px Inter, sans-serif';
      ctx.fillText(rank, W / 2, 796);
    }

    // Subtitle / branding
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillText(subtitle, W / 2, 920);

    ctx.fillStyle = 'rgba(248,250,252,0.5)';
    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText('Dr. Walaa El-Masry  ·  Programming & AI', W / 2, 980);

    // Decorative line
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(200, 1040);
    ctx.lineTo(W - 200, 1040);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '400 18px Inter, sans-serif';
    ctx.fillText('Learn. Try. Understand.', W / 2, 1090);

    return canvas.toDataURL('image/png');
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(' ');
    let line = '';
    let yy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, yy);
        line = words[i] + ' ';
        yy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), x, yy);
  }

  /**
   * Show score card modal with download + share image.
   */
  window.showScoreCard = function (opts) {
    const dataUrl = generateScoreCard(opts);
    let modal = document.getElementById('score-card-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'score-card-modal';
      modal.className = 'modal';
      modal.innerHTML = `
        <div class="modal-content share-card" style="max-width:420px;text-align:center;">
          <button class="close-modal" id="score-card-close" type="button" aria-label="Close">&times;</button>
          <p class="eyebrow" style="animation:none">SHARE SCORE CARD</p>
          <h3 class="share-title" style="margin-bottom:1rem;">Your result</h3>
          <img id="score-card-img" alt="Score card" style="width:100%;border-radius:16px;border:1px solid var(--border-strong);margin-bottom:1rem;">
          <div class="share-targets" style="justify-content:center;">
            <button class="view-btn solid" id="score-card-download" type="button">Download PNG</button>
            <button class="view-btn" id="score-card-copy" type="button">Copy image</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById('score-card-close').onclick = () => modal.classList.remove('active');
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });
    }

    const img = document.getElementById('score-card-img');
    img.src = dataUrl;

    document.getElementById('score-card-download').onclick = () => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = (opts.title || 'score').replace(/\s+/g, '-').toLowerCase() + '-score.png';
      a.click();
    };

    document.getElementById('score-card-copy').onclick = async () => {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
        if (window.toast) toast('Image copied ✓');
        else alert('Image copied');
      } catch (e) {
        if (window.toast) toast('Copy failed — use Download');
        else alert('Copy failed — use Download');
      }
    };

    modal.classList.add('active');
  };

  /** Helper for game pages: mark done + optional score card button */
  window.onActivitySuccess = function (score, rank) {
    const id = currentActivityId();
    if (id) markActivityComplete(id, typeof score === 'number' ? score : undefined);

    // Inject share score button near last success box if not present
    const boxes = document.querySelectorAll('.result.success');
    const last = boxes[boxes.length - 1];
    if (last && !document.getElementById('open-score-card')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'open-score-card';
      btn.style.marginTop = '0.85rem';
      btn.textContent = 'Share Score Card →';
      btn.onclick = () => {
        const title =
          document.querySelector('.game-title')?.textContent?.trim() ||
          document.querySelector('.game-brand span')?.textContent?.trim() ||
          id;
        showScoreCard({
          title,
          score: typeof score === 'number' ? score : null,
          rank: rank || (typeof score === 'number' ? rankFromScore(score) : 'Completed')
        });
      };
      last.appendChild(btn);
    }
  };

  function rankFromScore(score) {
    if (score >= 95) return 'Frontend Hero';
    if (score >= 85) return 'Senior Rescuer';
    if (score >= 70) return 'Solid Builder';
    return 'Rescue Cadet';
  }

  // Auto-detect activity page and expose id
  window.__activityId = currentActivityId();
})();
