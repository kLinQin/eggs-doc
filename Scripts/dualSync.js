module.exports = async (tp) => {
  const app = tp.app;
  const ws = app.workspace;
  const KEY = '__dualLink';
  const STATUS_TEXT_ON = '⟷ Dual: ON';
  const STATUS_TEXT_OFF = '⟷ Dual: OFF';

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

  function ensureStatus() {
    if (statusEl) return;
    const bar = document.querySelector('.status-bar');
    if (!bar) return;
    statusEl = document.createElement('div');
    statusEl.className = 'dual-link-status-item';
    statusEl.style.cursor = 'pointer';
    statusEl.title = 'Klik untuk toggle dual link';
    statusEl.addEventListener('click', () => {
      if (window[KEY]) window[KEY].toggle();
    });
    bar.appendChild(statusEl);
  }

  function updateStatusText() {
    if (!statusEl) return;
    statusEl.textContent = window[KEY] && window[KEY].active ? STATUS_TEXT_ON : STATUS_TEXT_OFF;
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
