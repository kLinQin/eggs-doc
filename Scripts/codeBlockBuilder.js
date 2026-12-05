module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    const TICK = String.fromCharCode(96);

    let state = {
      language: 'text',
      code: ''
    };

    const lama = document.getElementById('templater-codeblock-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-codeblock-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '8px', padding: '16px',
      width: '640px', maxWidth: '94vw',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });

    box.addEventListener('mousedown', function (event) {
      event.stopPropagation();
    });

    const title = document.createElement('div');
    title.textContent = 'Buat Code Block';
    Object.assign(title.style, {
      fontSize: '15px', fontWeight: '600', marginBottom: '12px'
    });
    box.appendChild(title);

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px'
    });
    box.appendChild(form);

    const select = document.createElement('select');
    Object.assign(select.style, {
      minWidth: '130px', minHeight: '42px',
      padding: '8px 10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none',
      cursor: 'pointer'
    });

    const languages = [
      ['Text', 'text'],
      ['JSON', 'json'],
      ['YAML', 'yaml'],
      ['Markdown', 'markdown'],
      ['HTML', 'html'],
      ['CSS', 'css'],
      ['JavaScript', 'javascript'],
      ['TypeScript', 'typescript'],
      ['Python', 'python'],
      ['Bash', 'bash'],
      ['SQL', 'sql'],
      ['XML', 'xml'],
      ['Dockerfile', 'dockerfile'],
      ['Go', 'go'],
      ['Java', 'java'],
      ['PHP', 'php'],
      ['Ruby', 'ruby'],
      ['Rust', 'rust']
    ];

    languages.forEach(function (language) {
      const option = document.createElement('option');
      option.value = language[1];
      option.textContent = language[0];
      select.appendChild(option);
    });

    select.value = state.language;

    select.addEventListener('change', function () {
      state.language = select.value;
    });

    const languageInput = document.createElement('input');
    languageInput.placeholder = 'Custom language (opsional)';
    Object.assign(languageInput.style, {
      flex: '1', minWidth: '0',
      padding: '8px 10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none'
    });

    languageInput.addEventListener('input', function () {
      if (languageInput.value.trim()) {
        state.language = languageInput.value.trim();
      } else {
        state.language = select.value;
      }
    });

    const label = document.createElement('div');
    label.textContent = 'Kode';
    Object.assign(label.style, {
      fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px'
    });

    const textarea = document.createElement('textarea');
    textarea.placeholder = 'Tulis kode di sini';
    Object.assign(textarea.style, {
      width: '100%', boxSizing: 'border-box',
      minHeight: '180px',
      padding: '10px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none',
      fontFamily: 'var(--font-monospace)',
      resize: 'vertical'
    });

    textarea.addEventListener('input', function () {
      state.code = textarea.value;
    });

    const preview = document.createElement('div');
    Object.assign(preview.style, {
      marginTop: '10px',
      padding: '10px 12px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      borderRadius: '6px',
      fontSize: '12px',
      fontFamily: 'var(--font-monospace)',
      whiteSpace: 'pre-wrap',
      color: 'var(--text-normal)',
      maxHeight: '160px',
      overflow: 'auto'
    });

    function renderPreview() {
      const code = state.code.trim();
      preview.textContent = code
        ? TICK + TICK + TICK + state.language + NL + code + NL + TICK + TICK + TICK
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
    createBtn.textContent = 'Buat Code Block';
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
      if (!state.code.trim()) {
        textarea.focus();
        return;
      }

      const language = state.language.trim() || 'text';
      const code = state.code.trim();

      close(
        TICK + TICK + TICK + language + NL +
        code + NL +
        TICK + TICK + TICK
      );
    });

    form.append(select, languageInput);
    box.append(label, textarea, preview);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    textarea.focus();
  });
};
