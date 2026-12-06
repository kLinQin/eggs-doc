module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    const BS = String.fromCharCode(92);

    let mode = 'block';
    let innerTab = 'konten';
    let sourceText = '';
    let pendingFocus = 'area';

    let styleEl = document.getElementById('templater-ltx-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-ltx-style';
      styleEl.textContent = '.templater-ltx { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-modes { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; } '
        + '.tst-mode { padding: 6px 14px; border-radius: 0; cursor: pointer; font-size: 12.5px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: background .15s, border-color .15s, color .15s; } '
        + '.tst-mode:hover { border-color: var(--interactive-accent); } '
        + '.tst-mode.active { background: var(--interactive-accent); color: var(--text-on-accent); border-color: var(--interactive-accent); } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-textarea { resize: none; overflow: hidden; font-family: var(--font-monospace); line-height: 1.5; } '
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

    const lama = document.getElementById('templater-ltx-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-ltx-modal';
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
    title.textContent = 'Buat LaTeX';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Pilih mode · Konten & Sumber bebas';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-ltx';

    const modesWrap = document.createElement('div');
    modesWrap.className = 'tst-modes';
    const modeDefs = [['Block', 'block'], ['Inline', 'inline'], ['Matrix', 'matrix']];
    const btnMap = {};
    modeDefs.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.mode = val;
      b.className = 'tst-mode';
      modesWrap.appendChild(b);
      btnMap[val] = b;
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
    const area = document.createElement('textarea');
    area.className = 'tst-input tst-textarea';
    if (innerTab === 'konten') {
      area.dataset.latex = '1';
      area.placeholder = 'Formula LaTeX…';
    } else {
      area.dataset.sumber = '1';
      area.placeholder = 'Tempel teks sumber di sini…';
    }
    fBody.appendChild(area);

    wrap.append(modesWrap, innerTabs, fBody);
    box.appendChild(wrap);

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'tst-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    const okBtn = document.createElement('button');
    okBtn.className = 'tst-btn tst-btn-primary';
    okBtn.type = 'button';
    okBtn.textContent = 'Buat LaTeX';
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function renderBody() {
      const cur = innerTab === 'konten' ? area.value : sourceText;
      area.value = cur;
      if (innerTab === 'konten') {
        area.dataset.latex = '1';
        delete area.dataset.sumber;
        area.placeholder = 'Formula LaTeX…';
      } else {
        area.dataset.sumber = '1';
        delete area.dataset.latex;
        area.placeholder = 'Tempel teks sumber di sini…';
      }
      innerTabs.querySelectorAll('.tst-inner-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inner === innerTab);
      });
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tst-mode' + (k === mode ? ' active' : '');
      });
      area.placeholder = mode === 'matrix' ? 'Isi matriks, contoh: a & b, c & d' : 'Formula LaTeX…';
      autoGrow(area);
      area.focus();
      pendingFocus = null;
    }

    function buildResult() {
      const latex = area.value.trim();
      if (!latex) return '';
      if (mode === 'block') {
        return '$$' + NL + latex + NL + '$$';
      } else if (mode === 'inline') {
        return '$' + latex + '$';
      } else {
        return '$$' + NL + BS + 'begin{pmatrix}' + NL + latex + NL + BS + 'end{pmatrix}' + NL + '$$';
      }
    }

    function submit() {
      const r = buildResult();
      if (!r) {
        okBtn.textContent = 'Isi formula dulu';
        setTimeout(() => { okBtn.textContent = 'Buat LaTeX'; }, 1500);
        return;
      }
      close(r);
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    modesWrap.addEventListener('click', e => {
      const b = e.target.closest('.tst-mode');
      if (!b) return;
      mode = b.dataset.mode;
      renderBody();
    });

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
      } else if (el.matches('[data-latex]')) {
        autoGrow(el);
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    renderBody();
  });
};
