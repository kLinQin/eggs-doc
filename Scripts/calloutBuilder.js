module.exports = async (tp) => {
  return new Promise((resolve) => {
    const TIPE = [
      ['Abstract', 'abstract'], ['Bug', 'bug'], ['Caution', 'caution'],
      ['Cite', 'cite'], ['Danger', 'danger'], ['Example', 'example'],
      ['Failure', 'failure'], ['Important', 'important'], ['Info', 'info'],
      ['Note', 'note'], ['Question', 'question'], ['Quote', 'quote'],
      ['Success', 'success'], ['Summary', 'summary'], ['Tip', 'tip'],
      ['Todo', 'todo'], ['Warning', 'warning']
    ];

    const NL = String.fromCharCode(10);
    const BANG = String.fromCharCode(33);
    const GT = String.fromCharCode(62);

    let state = { tipe: 'note', judul: '', isi: '' };

    let styleEl = document.getElementById('templater-callout-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-callout-style';
      styleEl.textContent = '.templater-callout { display: flex; flex-direction: column; gap: 10px; } '
        + '.templater-callout .tco-label { font-size: 12px; color: var(--text-muted); margin-bottom: 4px; } '
        + '.templater-callout .tco-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 6px; font-size: 13px; outline: none; } '
        + '.templater-callout .tco-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-callout .tco-area { min-height: 90px; resize: vertical; font-family: var(--font-monospace); line-height: 1.5; } '
        + '.templater-callout .tco-select-wrap { position: relative; } .templater-callout select.tco-input { appearance: none; -webkit-appearance: none; width: 100%; min-height: 44px; padding: 10px 40px 10px 12px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 6px; font-size: 13px; line-height: normal; outline: none; cursor: pointer; } .templater-callout select.tco-input:hover { border-color: var(--background-modifier-border-hover); } .templater-callout select.tco-input:focus { border-color: var(--interactive-accent); } .tco-arrow { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid var(--text-muted); } .templater-callout .tco-preview { background: var(--background-secondary); border: 1px solid var(--background-modifier-border); border-radius: 6px; padding: 10px 12px; font-family: var(--font-monospace); font-size: 13px; white-space: pre-wrap; color: var(--text-normal); max-height: 140px; overflow: auto; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-callout-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-callout-modal';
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
    title.textContent = 'Buat Callout';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const form = document.createElement('div');
    form.className = 'templater-callout';
    box.appendChild(form);

    const fieldTipe = document.createElement('div');
    const labelTipe = document.createElement('div');
    labelTipe.className = 'tco-label';
    labelTipe.textContent = 'Tipe';
    const selWrap = document.createElement('div');
    selWrap.className = 'tco-select-wrap';
    const sel = document.createElement('select');
    sel.className = 'tco-input';
    TIPE.forEach(([name, val]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = name;
      sel.appendChild(opt);
    });
    sel.value = state.tipe;
    sel.addEventListener('change', () => { state.tipe = sel.value; renderPreview(); });
    const arrow = document.createElement('span');
    arrow.className = 'tco-arrow';
    selWrap.append(sel, arrow);
    fieldTipe.append(labelTipe, selWrap);

    const fieldJudul = document.createElement('div');
    const labelJudul = document.createElement('div');
    labelJudul.className = 'tco-label';
    labelJudul.textContent = 'Judul (opsional)';
    const inpJudul = document.createElement('input');
    inpJudul.className = 'tco-input';
    inpJudul.placeholder = 'Contoh: Catatan Penting';
    inpJudul.value = state.judul;
    inpJudul.addEventListener('input', () => { state.judul = inpJudul.value; renderPreview(); });
    fieldJudul.append(labelJudul, inpJudul);

    const fieldIsi = document.createElement('div');
    const labelIsi = document.createElement('div');
    labelIsi.className = 'tco-label';
    labelIsi.textContent = 'Isi';
    const areaIsi = document.createElement('textarea');
    areaIsi.className = 'tco-input tco-area';
    areaIsi.placeholder = 'Tulis isi callout di sini...';
    areaIsi.value = state.isi;
    areaIsi.addEventListener('input', () => { state.isi = areaIsi.value; renderPreview(); });
    fieldIsi.append(labelIsi, areaIsi);

    const fieldPrev = document.createElement('div');
    const labelPrev = document.createElement('div');
    labelPrev.className = 'tco-label';
    labelPrev.textContent = 'Pratinjau';
    const prev = document.createElement('div');
    prev.className = 'tco-preview';
    fieldPrev.append(labelPrev, prev);

    form.append(fieldTipe, fieldJudul, fieldIsi, fieldPrev);

    function renderPreview() {
      let md = '> [' + BANG + state.tipe + ']';
      if (state.judul.trim()) md += ' ' + state.judul.trim();
      if (state.isi.trim()) {
        const lines = state.isi.replace(/\r\n/g, NL).split(NL);
        md += NL + lines.map(l => GT + ' ' + l).join(NL);
      }
      prev.textContent = md;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end'
    });
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    Object.assign(cancelBtn.style, {
      padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
      border: '1px solid var(--background-modifier-border)',
      background: 'var(--background-secondary)', color: 'var(--text-normal)'
    });
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = 'Buat Callout';
    Object.assign(okBtn.style, {
      padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
      border: '1px solid var(--background-modifier-border)',
      background: 'var(--interactive-accent)', color: 'var(--text-on-accent)'
    });
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function submit() {
      let md = '> [' + BANG + state.tipe + ']';
      if (state.judul.trim()) md += ' ' + state.judul.trim();
      if (state.isi.trim()) {
        const lines = state.isi.replace(/\r\n/g, NL).split(NL);
        md += NL + lines.map(l => GT + ' ' + l).join(NL);
      }
      close(md);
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
    renderPreview();
    inpJudul.focus();
  });
};
