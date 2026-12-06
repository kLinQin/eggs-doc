module.exports = async (tp) => {
  return new Promise((resolve) => {
    const ASTERISK = String.fromCharCode(42);

    let state = { text: '' };

    let styleEl = document.getElementById('templater-bold-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-bold-style';
      styleEl.textContent = '.templater-bold { font-family: inherit; display: flex; flex-direction: column; } '
        + '.tst-field { margin-bottom: 12px; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-bold-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-bold-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '0', padding: '16px 18px',
      width: '520px', maxWidth: '92vw',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Bold Text';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Teks sederhana yang akan dibold';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const form = document.createElement('div');
    form.className = 'templater-bold';
    box.appendChild(form);

    const field = document.createElement('div');
    field.className = 'tst-field';
    const label = document.createElement('label');
    label.className = 'tst-label';
    label.textContent = 'Teks';
    const input = document.createElement('input');
    input.className = 'tst-input';
    input.type = 'text';
    input.placeholder = 'Tulis teks yang ingin dibold';
    input.value = state.text;
    input.dataset.teks = '1';
    field.append(label, input);
    form.appendChild(field);

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'tst-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    const createBtn = document.createElement('button');
    createBtn.className = 'tst-btn tst-btn-primary';
    createBtn.type = 'button';
    createBtn.textContent = 'Buat Bold';
    foot.append(cancelBtn, createBtn);
    box.appendChild(foot);

    function submit() {
      if (!state.text.trim()) {
        input.focus();
        return;
      }
      close(ASTERISK + ASTERISK + state.text.trim() + ASTERISK + ASTERISK);
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    box.addEventListener('input', e => {
      if (e.target.matches('[data-teks]')) state.text = e.target.value;
    });

    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('input[data-teks]')) {
        e.preventDefault();
        submit();
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    createBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    input.focus();
  });
};
