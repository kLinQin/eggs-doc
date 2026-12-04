module.exports = async (tp) => {
  return new Promise((resolve) => {
    let tipe = 'highlight';

    let styleEl = document.getElementById('templater-mark-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-mark-style';
      styleEl.textContent = '.templater-mark .tmk-modes { display: flex; gap: 6px; margin-bottom: 10px; } '
        + '.templater-mark .tmk-mode { padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); } '
        + '.templater-mark .tmk-mode.active { background: var(--interactive-accent); color: var(--text-on-accent); border-color: var(--interactive-accent); } '
        + '.templater-mark .tmk-input { width: 100%; box-sizing: border-box; padding: 10px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 6px; font-size: 14px; outline: none; } '
        + '.templater-mark .tmk-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-mark .tmk-preview { margin-top: 10px; font-size: 12px; color: var(--text-muted); white-space: pre-wrap; background: var(--background-secondary); border: 1px dashed var(--background-modifier-border); border-radius: 6px; padding: 8px; }';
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
      borderRadius: '8px', padding: '16px',
      width: '520px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Mark';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-mark';
    box.appendChild(wrap);

    const modesWrap = document.createElement('div');
    modesWrap.className = 'tmk-modes';
    const modeDefs = [['Highlight', 'highlight'], ['Subscript', 'subscript'], ['Superscript', 'superscript']];
    const btnMap = {};
    modeDefs.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.mode = val;
      b.className = 'tmk-mode';
      b.addEventListener('click', () => setMode(val));
      modesWrap.appendChild(b);
      btnMap[val] = b;
    });

    const input = document.createElement('input');
    input.className = 'tmk-input';
    input.placeholder = 'Teks...';
    input.addEventListener('input', updatePreview);

    const preview = document.createElement('div');
    preview.className = 'tmk-preview';

    wrap.appendChild(modesWrap);
    wrap.appendChild(input);
    wrap.appendChild(preview);

    function setMode(m) {
      tipe = m;
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tmk-mode' + (k === tipe ? ' active' : '');
      });
      updatePreview();
    }

    function buildResult() {
      const teks = input.value.trim();
      if (!teks) return '';
      if (tipe === 'highlight') return '==' + teks + '==';
      if (tipe === 'subscript') return '~' + teks + '~';
      return '^' + teks + '^';
    }

    function updatePreview() {
      const r = buildResult();
      preview.textContent = r ? 'Pratinjau:\n' + r : '';
    }

    function makeBtn(label, kind) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      Object.assign(b.style, {
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer',
        fontSize: '13px',
        border: '1px solid var(--background-modifier-border)',
        background: kind === 'primary' ? 'var(--interactive-accent)' : 'var(--background-secondary)',
        color: kind === 'primary' ? 'var(--text-on-accent)' : 'var(--text-normal)'
      });
      return b;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Mark', 'primary');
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
