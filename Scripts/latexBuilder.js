module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    const BS = String.fromCharCode(92);

    let mode = 'block';

    let styleEl = document.getElementById('templater-ltx-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-ltx-style';
      styleEl.textContent = '.templater-ltx .tltx-modes { display: flex; gap: 6px; margin-bottom: 10px; } '
        + '.templater-ltx .tltx-mode { padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); } '
        + '.templater-ltx .tltx-mode.active { background: var(--interactive-accent); color: var(--text-on-accent); border-color: var(--interactive-accent); } '
        + '.templater-ltx .tltx-area { width: 100%; box-sizing: border-box; padding: 10px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 6px; font-size: 14px; font-family: var(--font-monospace); outline: none; resize: vertical; min-height: 110px; } '
        + '.templater-ltx .tltx-area:focus { border-color: var(--interactive-accent); } '
        + '.templater-ltx .tltx-preview { margin-top: 10px; font-size: 12px; color: var(--text-muted); white-space: pre-wrap; background: var(--background-secondary); border: 1px dashed var(--background-modifier-border); border-radius: 6px; padding: 8px; }';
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
      borderRadius: '8px', padding: '16px',
      width: '640px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat LaTeX';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-ltx';
    box.appendChild(wrap);

    const modesWrap = document.createElement('div');
    modesWrap.className = 'tltx-modes';
    const modeDefs = [['Block', 'block'], ['Inline', 'inline'], ['Matrix', 'matrix']];
    const btnMap = {};
    modeDefs.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.mode = val;
      b.className = 'tltx-mode';
      b.addEventListener('click', () => setMode(val));
      modesWrap.appendChild(b);
      btnMap[val] = b;
    });

    const area = document.createElement('textarea');
    area.className = 'tltx-area';
    area.addEventListener('input', updatePreview);

    const preview = document.createElement('div');
    preview.className = 'tltx-preview';

    wrap.appendChild(modesWrap);
    wrap.appendChild(area);
    wrap.appendChild(preview);

    function setMode(m) {
      mode = m;
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tltx-mode' + (k === mode ? ' active' : '');
      });
      area.placeholder = mode === 'matrix' ? 'Isi matriks, contoh: a & b, c & d' : 'Formula LaTeX...';
      updatePreview();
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
    const okBtn = makeBtn('Buat LaTeX', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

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

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    setMode('block');
    area.focus();
  });
};
