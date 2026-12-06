module.exports = async (tp) => {
  const app = tp.app;
  const ws = app.workspace;
  const KEY = '__dualLink';
  const STATUS_TEXT_ON = 'Dual: ON';
  const STATUS_TEXT_OFF = 'Dual: OFF';

  function scrollTarget(leaf) {
    if (!leaf || !leaf.view || !leaf.view.containerEl) return null;
    const el = leaf.view.containerEl;
    const candidates = el.querySelectorAll('.cm-scroller, .markdown-preview-view, .markdown-reading-view, .view-content');
    for (const c of candidates) {
      if (c.scrollHeight > c.clientHeight && getComputedStyle(c).overflowY !== 'visible') return c;
    }
    return candidates[0] || null;
  }

  function fileOpenFn(file) {
    if (!file) return;
    const leaves = ws.getLeavesOfType('markdown');
    if (leaves.length < 2) return;
    for (const leaf of leaves) {
      if (leaf.view && leaf.view.file && leaf.view.file.path !== file.path) {
        leaf.openFile(file);
      }
    }
  }

  let lastSourceTop = null;

  function onScroll(e) {
    if (!e.currentTarget.classList.contains('cm-scroller')) return;
    const el = e.currentTarget;
    if (!el.classList.contains('cm-scroller')) return;
    const leaves = ws.getLeavesOfType('markdown');
    if (leaves.length < 2) return;
    const from = leaves.find(l => scrollTarget(l) === el);
    if (!from) return;
    const to = leaves.find(l => l !== from && scrollTarget(l));
    const target = scrollTarget(to);
    if (!target) return;
    const maxA = el.scrollHeight - el.clientHeight;
    const maxB = target.scrollHeight - target.clientHeight;
    if (maxA <= 0 || maxB <= 0) return;
    if (lastSourceTop === null) {
      lastSourceTop = el.scrollTop;
      return;
    }
    const d = el.scrollTop - lastSourceTop;
    lastSourceTop = el.scrollTop;
    target.scrollTop = Math.max(0, Math.min(maxB, target.scrollTop + d * (maxB / maxA)));
  }

  let bound = [];

  function bindScroll() {
    lastSourceTop = null;

    for (const el of bound) el.removeEventListener('scroll', onScroll);
    bound = [];
    for (const leaf of ws.getLeavesOfType('markdown')) {
      const el = scrollTarget(leaf);
      if (el) {
        el.addEventListener('scroll', onScroll, { passive: true });
        bound.push(el);
      }
    }
  }

  let statusEl = null;

  function ensureStyle() {
    if (document.getElementById('dual-link-style')) return;
    const s = document.createElement('style');
    s.id = 'dual-link-style';
    s.textContent =
      '.dual-link-status-item { display: flex; align-items: center; gap: 5px; padding: 0 6px; cursor: pointer; user-select: none; } ' +
      '.dual-link-status-item .dual-link-dot { width: 8px; height: 8px; border-radius: 50%; } ' +
      '.dual-link-status-item.is-active .dual-link-dot { background: #43b581; box-shadow: 0 0 6px rgba(67,181,129,.6); } ' +
      '.dual-link-status-item:not(.is-active) .dual-link-dot { background: #72767d; } ' +
      '.dual-link-status-item .dual-link-label { font-size: 12px; color: var(--text-muted); } ' +
      '.dual-link-status-item:hover .dual-link-label { color: var(--text-normal); }';
    document.head.appendChild(s);
  }

  function ensureStatus() {
    ensureStyle();
    if (statusEl) return;
    const bar = document.querySelector('.status-bar');
    if (!bar) return;
    statusEl = document.createElement('div');
    statusEl.className = 'status-bar-item dual-link-status-item';
    statusEl.title = 'Klik untuk toggle dual link';
    statusEl.addEventListener('click', () => {
      if (window[KEY]) window[KEY].toggle();
    });
    const dot = document.createElement('span');
    dot.className = 'dual-link-dot';
    const label = document.createElement('span');
    label.className = 'dual-link-label';
    statusEl.appendChild(dot);
    statusEl.appendChild(label);
    bar.appendChild(statusEl);
  }

  function updateStatusText() {
    if (!statusEl) return;
    const active = !!(window[KEY] && window[KEY].active);
    statusEl.classList.toggle('is-active', active);
    const label = statusEl.querySelector('.dual-link-label');
    if (label) label.textContent = active ? STATUS_TEXT_ON : STATUS_TEXT_OFF;
  }

  function activate() {
    ensureStatus();
    ws.on('file-open', fileOpenFn);
    ws.on('layout-change', bindScroll);
    bindScroll();
  }

  function deactivate() {
    ws.off('file-open', fileOpenFn);
    ws.off('layout-change', bindScroll);
    for (const el of bound) el.removeEventListener('scroll', onScroll);
    bound = [];
  }

  if (window[KEY]) {
    if (typeof window[KEY].toggle === 'function') {
      window[KEY].toggle();
      return '';
    }
    if (typeof window[KEY].off === 'function') window[KEY].off();
    delete window[KEY];
  }

  window[KEY] = {
    active: false,
    toggle() {
      if (this.active) {
        deactivate();
        this.active = false;
        updateStatusText();
        new Notice('Dual link dimatikan');
      } else {
        activate();
        this.active = true;
        updateStatusText();
        new Notice('Dual link aktif');
      }
    }
  };

  window[KEY].toggle();
  return '';
};
