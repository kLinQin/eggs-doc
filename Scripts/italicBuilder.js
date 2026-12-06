module.exports = async (tp) => {
  return new Promise((resolve) => {
    const ASTERISK = String.fromCharCode(42);
    const NL = String.fromCharCode(10);

    let state = { text: '' };
    let innerTab = 'konten';
    let sourceText = '';

    let styleEl = document.getElementById('templater-italic-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-italic-style';
      styleEl.textContent = '.templater-italic { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-textarea { resize: none; overflow: hidden; font-family: inherit; line-height: 1.5; } '
        + '.tst-inner-tabs { display: flex; border-bottom: 1px solid var(--background-modifier-border); margin-bottom: 12px; } '
        + '.tst-inner-tab { border: none; background: transparent; color: var(--text-muted); font-size: 12px; font-weight: 600; padding: 6px 12px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: color .15s, border-color .15s; } '
        + '.tst-inner-tab:hover { color: var(--text-normal); } '
        + '.tst-inner-tab.active { color: var(--interactive-accent); border-bottom-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-italic-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-italic-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '0', padding: '16px 18px',
      width: '680px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Italic Text';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Teks pendek · Konten & Sumber bebas markdown';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-italic';

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', minHeight: '0', flex: '1'
    });

    const innerTabs = document.createElement('div');
    innerTabs.className = 'tst-inner-tabs';
    [['konten', 'Konten'], ['sumber', 'Sumber']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tst-inner-tab' + (innerTab === k ? ' active' : '');
      b.dataset.inner = k;
      b.textContent = label;
      innerTabs.appendChild(b);
    });

    const fBody = document.createElement('div');
    fBody.className = 'tst-body';
    const ta = document.createElement('textarea');
    ta.className = 'tst-input tst-textarea';
    if (innerTab === 'konten') {
      ta.value = state.text;
      ta.dataset.teks = '1';
      ta.placeholder = 'Tulis teks yang ingin di-italic…';
    } else {
      ta.value = sourceText;
      ta.dataset.sumber = '1';
      ta.placeholder = 'Tempel teks sumber di sini…';
    }
    fBody.appendChild(ta);

    form.append(innerTabs, fBody);
    wrap.appendChild(form);
    box.appendChild(wrap);

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'tst-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    const createBtn = document.createElement('button');
    createBtn.className = 'tst-btn tst-btn-primary';
    createBtn.type = 'button';
    createBtn.textContent = 'Buat Italic';
    foot.append(cancelBtn, createBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function renderBody() {
      const cur = innerTab === 'konten' ? state.text : sourceText;
      ta.value = cur;
      if (innerTab === 'konten') {
        ta.dataset.teks = '1';
        delete ta.dataset.sumber;
        ta.placeholder = 'Tulis teks yang ingin di-italic…';
      } else {
        ta.dataset.sumber = '1';
        delete ta.dataset.teks;
        ta.placeholder = 'Tempel teks sumber di sini…';
      }
      innerTabs.querySelectorAll('.tst-inner-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inner === innerTab);
      });
      autoGrow(ta);
      ta.focus();
    }

    function submit() {
      const teks = state.text.replace(/^\n+|\n+$/g, '').trim();
      if (!teks) {
        ta.focus();
        return;
      }
      close(ASTERISK + teks + ASTERISK);
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    innerTabs.addEventListener('click', e => {
      const b = e.target.closest('.tst-inner-tab');
      if (!b) return;
      innerTab = b.dataset.inner;
      renderBody();
    });

    box.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('[data-sumber]')) {
        sourceText = el.value;
        autoGrow(el);
      } else if (el.matches('[data-teks]')) {
        state.text = el.value;
        autoGrow(el);
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    createBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    renderBody();
  });
};
