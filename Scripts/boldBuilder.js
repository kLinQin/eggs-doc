module.exports = async (tp) => {
  return new Promise((resolve) => {
    const ASTERISK = String.fromCharCode(42);

    let state = {
      text: ''
    };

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
      borderRadius: '8px', padding: '16px',
      width: '520px', maxWidth: '92vw',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });

    box.addEventListener('mousedown', function (event) {
      event.stopPropagation();
    });

    const title = document.createElement('div');
    title.textContent = 'Buat Bold Text';
    Object.assign(title.style, {
      fontSize: '15px', fontWeight: '600', marginBottom: '12px'
    });
    box.appendChild(title);

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', gap: '10px'
    });
    box.appendChild(form);

    const label = document.createElement('div');
    label.textContent = 'Teks';
    Object.assign(label.style, {
      fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px'
    });

    const input = document.createElement('input');
    input.placeholder = 'Tulis teks yang ingin dibold';
    Object.assign(input.style, {
      width: '100%', boxSizing: 'border-box',
      padding: '8px 10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none'
    });

    input.addEventListener('input', function () {
      state.text = input.value;
    });

    const preview = document.createElement('div');
    Object.assign(preview.style, {
      padding: '10px 12px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      borderRadius: '6px',
      fontSize: '13px',
      fontFamily: 'var(--font-monospace)',
      whiteSpace: 'pre-wrap',
      color: 'var(--text-normal)'
    });

    function renderPreview() {
      preview.textContent = state.text.trim()
        ? ASTERISK + ASTERISK + state.text.trim() + ASTERISK + ASTERISK
        : 'Pratinjau akan muncul di sini';
    }

    renderPreview();

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end'
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    Object.assign(cancelBtn.style, {
      padding: '6px 12px', borderRadius: '6px', cursor: 'pointer',
      fontSize: '13px',
      border: '1px solid var(--background-modifier-border)',
      background: 'var(--background-secondary)',
      color: 'var(--text-normal)'
    });

    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.textContent = 'Buat Bold';
    Object.assign(createBtn.style, {
      padding: '6px 12px', borderRadius: '6px', cursor: 'pointer',
      fontSize: '13px',
      border: '1px solid var(--background-modifier-border)',
      background: 'var(--interactive-accent)',
      color: 'var(--text-on-accent)'
    });

    foot.append(cancelBtn, createBtn);
    box.appendChild(foot);

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(event) {
      if (event.key === 'Escape') close(null);
    }

    cancelBtn.addEventListener('click', function () {
      close(null);
    });

    overlay.addEventListener('mousedown', function () {
      close(null);
    });

    document.addEventListener('keydown', onKey);

    createBtn.addEventListener('click', function () {
      if (!state.text.trim()) {
        input.focus();
        return;
      }

      close(ASTERISK + ASTERISK + state.text.trim() + ASTERISK + ASTERISK);
    });

    form.append(label, input, preview);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    input.focus();
  });
};
