module.exports = async (tp) => {
  const files = tp.app.vault.getFiles()
    .filter(f => f.path.startsWith("images/") && ["png","jpg","jpeg","gif","webp","svg"].includes(f.extension.toLowerCase()));
  if (!files.length) return null;

  return new Promise((resolve) => {
    let chosen = null;
    let altText = '';

    let styleEl = document.getElementById('templater-img-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-img-style';
      styleEl.textContent = '.templater-img { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 8px; padding: 2px; } '
        + '.tst-cell { cursor: pointer; text-align: center; padding: 6px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); font-size: 11px; word-break: break-all; transition: border-color .15s, background .15s; } '
        + '.tst-cell:hover { border-color: var(--interactive-accent); } '
        + '.tst-cell.selected { border-color: var(--interactive-accent); background: var(--background-modifier-hover); } '
        + '.tst-cell img { width: 64px; height: 64px; object-fit: cover; display: block; margin: 0 auto 4px; } '
        + '.tst-empty { color: var(--text-muted); font-size: 12px; padding: 12px; text-align: center; border: 1px dashed var(--background-modifier-border); } '
        + '.tst-field { margin-top: 12px; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); } '
        + '.tst-btn:disabled { opacity: .5; cursor: default; pointer-events: none; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-img-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-img-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '0', padding: '16px 18px',
      width: '600px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Pilih Gambar';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Klik gambar · Alt text otomatis terisi (bisa diedit)';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-img';

    const input = document.createElement('input');
    input.id = 'img-search';
    input.className = 'tst-input';
    input.placeholder = 'Cari gambar…';

    const body = document.createElement('div');
    body.className = 'tst-body';
    const grid = document.createElement('div');
    grid.className = 'tst-grid';
    body.appendChild(grid);

    const altField = document.createElement('div');
    altField.className = 'tst-field';
    const altLabel = document.createElement('label');
    altLabel.className = 'tst-label';
    altLabel.textContent = 'Alt text';
    const altInput = document.createElement('input');
    altInput.id = 'img-alt';
    altInput.className = 'tst-input';
    altInput.placeholder = 'Deskripsi gambar…';
    altInput.disabled = true;
    altField.append(altLabel, altInput);

    wrap.append(input, body, altField);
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
    okBtn.textContent = 'Gunakan';
    okBtn.disabled = true;
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function selectImage(f) {
      chosen = f;
      altText = f.basename;
      grid.querySelectorAll('.tst-cell').forEach(c => {
        c.classList.toggle('selected', c.dataset.file === f.path);
      });
      altInput.disabled = false;
      altInput.value = altText;
      okBtn.disabled = false;
      altInput.focus();
      altInput.select();
    }

    function render(filter) {
      grid.innerHTML = '';
      const list = filter ? files.filter(f => f.path.toLowerCase().includes(filter.toLowerCase())) : files;
      if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'tst-empty';
        empty.textContent = 'Tidak ada gambar cocok';
        grid.appendChild(empty);
        return;
      }
      list.forEach(f => {
        const cell = document.createElement('div');
        cell.className = 'tst-cell';
        cell.dataset.file = f.path;
        const img = document.createElement('img');
        img.src = tp.app.vault.getResourcePath(f);
        img.alt = f.path;
        const cap = document.createElement('div');
        cap.textContent = f.name;
        cell.appendChild(img);
        cell.appendChild(cap);
        cell.addEventListener('mousedown', () => selectImage(f));
        grid.appendChild(cell);
      });
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    input.addEventListener('input', () => render(input.value.trim()));
    altInput.addEventListener('input', () => { altText = altInput.value; });
    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', () => {
      if (chosen) {
        const alt = altText.trim() || chosen.basename;
        close({ file: chosen, alt });
      }
    });
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render('');
    input.focus();
  });
};
