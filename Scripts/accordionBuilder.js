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

    let styleEl = document.getElementById('templater-accordion-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-accordion-style';
      styleEl.textContent = '.templater-accordion { display: flex; flex-direction: column; gap: 10px; } '
        + '.templater-accordion .tacc-label { font-size: 12px; color: var(--text-muted); margin-bottom: 4px; } '
        + '.templater-accordion .tacc-input { width: 100%; box-sizing: border-box; padding: 10px 12px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 6px; font-size: 13px; line-height: normal; outline: none; } '
        + '.templater-accordion .tacc-input:hover { border-color: var(--background-modifier-border-hover); } '
        + '.templater-accordion .tacc-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-accordion .tacc-area { min-height: 90px; resize: vertical; font-family: var(--font-monospace); line-height: 1.5; } '
        + '.templater-accordion .tacc-select-wrap { position: relative; } '
        + '.templater-accordion select.tacc-input { appearance: none; -webkit-appearance: none; cursor: pointer; } '
        + '.templater-accordion .tacc-arrow { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid var(--text-muted); } '
        + '.templater-accordion .tacc-preview { background: var(--background-secondary); border: 1px solid var(--background-modifier-border); border-radius: 6px; padding: 10px 12px; font-family: var(--font-monospace); font-size: 13px; white-space: pre-wrap; color: var(--text-normal); max-height: 140px; overflow: auto; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-accordion-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-accordion-modal';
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
    title.textContent = 'Buat Accordion';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const form = document.createElement('div');
    form.className = 'templater-accordion';
    box.appendChild(form);

    const fieldTipe = document.createElement('div');
    const labelTipe = document.createElement('div');
    labelTipe.className = 'tacc-label';
    labelTipe.textContent = 'Tipe';
    const selWrap = document.createElement('div');
    selWrap.className = 'tacc-select-wrap';
    const sel = document.createElement('select');
    sel.className = 'tacc-input';
    TIPE.forEach(([name, val]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = name;
      sel.appendChild(opt);
    });
    sel.value = state.tipe;
    sel.addEventListener('change', () => { state.tipe = sel.value; renderPreview(); });
    const arrow = document.createElement('span');
    arrow.className = 'tacc-arrow';
    selWrap.append(sel, arrow);
    fieldTipe.append(labelTipe, selWrap);

    const fieldJudul = document.createElement('div');
    const labelJudul = document.createElement('div');
    labelJudul.className = 'tacc-label';
    labelJudul.textContent = 'Judul (opsional)';
    const inpJudul = document.createElement('input');
    inpJudul.className = 'tacc-input';
    inpJudul.placeholder = 'Contoh: Ringkasan';
    inpJudul.value = state.judul;
    inpJudul.addEventListener('input', () => { state.judul = inpJudul.value; renderPreview(); });
    fieldJudul.append(labelJudul, inpJudul);

    const fieldIsi = document.createElement('div');
    const labelIsi = document.createElement('div');
    labelIsi.className = 'tacc-label';
    labelIsi.textContent = 'Isi';
    const areaIsi = document.createElement('textarea');
    areaIsi.className = 'tacc-input tacc-area';
    areaIsi.placeholder = 'Tulis isi accordion di sini...';
    areaIsi.value = state.isi;
    areaIsi.addEventListener('input', () => { state.isi = areaIsi.value; renderPreview(); });
    fieldIsi.append(labelIsi, areaIsi);

    const fieldPrev = document.createElement('div');
    const labelPrev = document.createElement('div');
    labelPrev.className = 'tacc-label';
    labelPrev.textContent = 'Pratinjau';
    const prev = document.createElement('div');
    prev.className = 'tacc-preview';
    fieldPrev.append(labelPrev, prev);

    form.append(fieldTipe, fieldJudul, fieldIsi, fieldPrev);

    function renderPreview() {
      let md = '> [' + BANG + state.tipe + ']-';
      if (state.judul.trim()) md += ' ' + state.judul.trim();
      if (state.isi.trim()) {
        const lines = state.isi.replace(/\r\n/g, NL).split(NL);
        md += NL + GT + NL + lines.map(l => GT + ' ' + l).join(NL);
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
    okBtn.textContent = 'Buat Accordion';
    Object.assign(okBtn.style, {
      padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
      border: '1px solid var(--background-modifier-border)',
      background: 'var(--interactive-accent)', color: 'var(--text-on-accent)'
    });
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function submit() {
      let md = '> [' + BANG + state.tipe + ']-';
      if (state.judul.trim()) md += ' ' + state.judul.trim();
      if (state.isi.trim()) {
        const lines = state.isi.replace(/\r\n/g, NL).split(NL);
        md += NL + GT + NL + lines.map(l => GT + ' ' + l).join(NL);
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
