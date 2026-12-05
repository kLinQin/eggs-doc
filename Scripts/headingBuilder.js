module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    const HASH = String.fromCharCode(35);

    let state = {
      level: 'h2',
      text: ''
    };

    const lama = document.getElementById('templater-heading-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-heading-modal';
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
    title.textContent = 'Buat Heading';
    Object.assign(title.style, {
      fontSize: '15px', fontWeight: '600', marginBottom: '12px'
    });
    box.appendChild(title);

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', gap: '8px', alignItems: 'center'
    });
    box.appendChild(form);

    const select = document.createElement('select');
    Object.assign(select.style, {
      minWidth: '90px', minHeight: '42px',
      padding: '8px 10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none',
      cursor: 'pointer'
    });

    const levels = [
      ['H1', 'h1'],
      ['H2', 'h2'],
      ['H3', 'h3'],
      ['H4', 'h4'],
      ['H5', 'h5'],
      ['H6', 'h6']
    ];

    levels.forEach(function (level) {
      const option = document.createElement('option');
      option.value = level[1];
      option.textContent = level[0];
      select.appendChild(option);
    });

    select.value = state.level;

    select.addEventListener('change', function () {
      state.level = select.value;
    });

    const input = document.createElement('input');
    input.placeholder = 'Judul heading';
    Object.assign(input.style, {
      flex: '1', minWidth: '0',
      padding: '8px 10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none'
    });

    input.addEventListener('input', function () {
      state.text = input.value;
    });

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
    createBtn.textContent = 'Buat Heading';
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

      const level = parseInt(state.level.replace('h', ''), 10);
      const hashes = HASH.repeat(level);

      close(hashes + ' ' + state.text.trim());
    });

    form.append(select, input);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    input.focus();
  });
};
