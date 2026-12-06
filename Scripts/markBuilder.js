module.exports = async (tp) => {
  return new Promise((resolve) => {
    let tipe = 'highlight';

    let styleEl = document.getElementById('templater-mark-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-mark-style';
      styleEl.textContent = '.templater-mark { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-field { margin-bottom: 12px; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-modes { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; } '
        + '.tst-mode { padding: 6px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: background .15s, border-color .15s, color .15s; } '
        + '.tst-mode:hover { border-color: var(--interactive-accent); } '
        + '.tst-mode.active { background: var(--interactive-accent); color: var(--text-on-accent); border-color: var(--interactive-accent); } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-mark-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-mark-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '0', padding: '16px 18px',
      width: '520px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Mark';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Highlight · Subscript · Superscript';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-mark';
    box.appendChild(wrap);

    const modesWrap = document.createElement('div');
    modesWrap.className = 'tst-modes';
    const modeDefs = [['Highlight', 'highlight'], ['Subscript', 'subscript'], ['Superscript', 'superscript']];
    const btnMap = {};
    modeDefs.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.mode = val;
      b.className = 'tst-mode';
      b.addEventListener('click', () => setMode(val));
      modesWrap.appendChild(b);
      btnMap[val] = b;
    });

    const field = document.createElement('div');
    field.className = 'tst-field';
    const label = document.createElement('label');
    label.className = 'tst-label';
    label.textContent = 'Teks';
    const input = document.createElement('input');
    input.className = 'tst-input';
    input.type = 'text';
    input.placeholder = 'Teks…';
    field.append(label, input);

    wrap.appendChild(modesWrap);
    wrap.appendChild(field);

    function setMode(m) {
      tipe = m;
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tst-mode' + (k === tipe ? ' active' : '');
      });
    }

    function buildResult() {
      const teks = input.value.trim();
      if (!teks) return '';
      if (tipe === 'highlight') return '==' + teks + '==';
      if (tipe === 'subscript') return '~' + teks + '~';
      return '^' + teks + '^';
    }

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'tst-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    const okBtn = document.createElement('button');
    okBtn.className = 'tst-btn tst-btn-primary';
    okBtn.type = 'button';
    okBtn.textContent = 'Buat Mark';
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function submit() {
      const r = buildResult();
      if (!r) {
        okBtn.textContent = 'Isi teks dulu';
        setTimeout(() => { okBtn.textContent = 'Buat Mark'; }, 1500);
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

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    setMode('highlight');
    input.focus();
  });
};
