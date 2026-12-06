module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    const TICK = String.fromCharCode(96);

    let state = { language: 'text', code: '' };
    let innerTab = 'konten';
    let sourceText = '';
    let pendingFocus = 'code';

    let styleEl = document.getElementById('templater-codeblock-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-codeblock-style';
      styleEl.textContent = '.templater-codeblock { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-field { margin-bottom: 12px; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-textarea { resize: none; overflow: hidden; font-family: var(--font-monospace); line-height: 1.5; } '
        + '.tst-select-wrap { position: relative; } '
        + 'select.tst-input { appearance: none; -webkit-appearance: none; cursor: pointer; padding-right: 28px; } '
        + '.tst-arrow { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid var(--text-muted); } '
        + '.tst-inner-tabs { display: flex; border-bottom: 1px solid var(--background-modifier-border); margin-bottom: 12px; } '
        + '.tst-inner-tab { border: none; background: transparent; color: var(--text-muted); font-size: 12px; font-weight: 600; padding: 6px 12px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: color .15s, border-color .15s; } '
        + '.tst-inner-tab:hover { color: var(--text-normal); } '
        + '.tst-inner-tab.active { color: var(--interactive-accent); border-bottom-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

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
      borderRadius: '0', padding: '16px 18px',
      width: '680px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Code Block';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Fenced code block · Konten & Sumber bebas teks';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-codeblock';

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', minHeight: '0', flex: '1'
    });

    const fieldLang = document.createElement('div');
    fieldLang.className = 'tst-field';
    const labelLang = document.createElement('label');
    labelLang.className = 'tst-label';
    labelLang.textContent = 'Bahasa';
    const langRow = document.createElement('div');
    Object.assign(langRow.style, { display: 'flex', gap: '8px' });

    const selWrap = document.createElement('div');
    selWrap.className = 'tst-select-wrap';
    Object.assign(selWrap.style, { minWidth: '150px' });
    const select = document.createElement('select');
    select.className = 'tst-input';
    const languages = [
      ['Text', 'text'], ['JSON', 'json'], ['YAML', 'yaml'],
      ['Markdown', 'markdown'], ['HTML', 'html'], ['CSS', 'css'],
      ['JavaScript', 'javascript'], ['TypeScript', 'typescript'],
      ['Python', 'python'], ['Bash', 'bash'], ['SQL', 'sql'],
      ['XML', 'xml'], ['Dockerfile', 'dockerfile'], ['Go', 'go'],
      ['Java', 'java'], ['PHP', 'php'], ['Ruby', 'ruby'], ['Rust', 'rust']
    ];
    languages.forEach(([name, val]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = name;
      select.appendChild(opt);
    });
    select.value = state.language;
    const arrow = document.createElement('span');
    arrow.className = 'tst-arrow';
    selWrap.append(select, arrow);

    const langInput = document.createElement('input');
    langInput.className = 'tst-input';
    langInput.type = 'text';
    langInput.placeholder = 'Custom language (opsional)';
    Object.assign(langInput.style, { flex: '1', minWidth: '0' });

    langRow.append(selWrap, langInput);
    fieldLang.append(labelLang, langRow);

    const innerTabs = document.createElement('div');
    innerTabs.className = 'tst-inner-tabs';
    [['konten', 'Konten'], ['sumber', 'Sumber']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tst-inner-tab' + (innerTab === k ? ' active' : '');
      b.dataset.inner = k;
      b.textContent = label;
      innerTabs.appendChild(b);
    });

    const fBody = document.createElement('div');
    fBody.className = 'tst-body';
    const ta = document.createElement('textarea');
    ta.className = 'tst-input tst-textarea';
    if (innerTab === 'konten') {
      ta.value = state.code;
      ta.dataset.code = '1';
      ta.placeholder = 'Tulis kode di sini…';
    } else {
      ta.value = sourceText;
      ta.dataset.sumber = '1';
      ta.placeholder = 'Tempel teks sumber di sini…';
    }
    fBody.appendChild(ta);

    form.append(fieldLang, innerTabs, fBody);
    wrap.appendChild(form);
    box.appendChild(wrap);

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'tst-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    const createBtn = document.createElement('button');
    createBtn.className = 'tst-btn tst-btn-primary';
    createBtn.type = 'button';
    createBtn.textContent = 'Buat Code Block';
    foot.append(cancelBtn, createBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function renderBody() {
      const cur = innerTab === 'konten' ? state.code : sourceText;
      ta.value = cur;
      if (innerTab === 'konten') {
        ta.dataset.code = '1';
        delete ta.dataset.sumber;
        ta.placeholder = 'Tulis kode di sini…';
      } else {
        ta.dataset.sumber = '1';
        delete ta.dataset.code;
        ta.placeholder = 'Tempel teks sumber di sini…';
      }
      innerTabs.querySelectorAll('.tst-inner-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inner === innerTab);
      });
      autoGrow(ta);
      if (pendingFocus === 'code') ta.focus();
      else ta.focus();
      pendingFocus = null;
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(event) {
      if (event.key === 'Escape') close(null);
    }

    innerTabs.addEventListener('click', e => {
      const b = e.target.closest('.tst-inner-tab');
      if (!b) return;
      innerTab = b.dataset.inner;
      pendingFocus = innerTab;
      renderBody();
    });

    box.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('[data-sumber]')) {
        sourceText = el.value;
        autoGrow(el);
      } else if (el.matches('[data-code]')) {
        state.code = el.value;
        autoGrow(el);
      } else if (el === langInput) {
        if (el.value.trim()) state.language = el.value.trim();
        else state.language = select.value;
      }
    });

    box.addEventListener('change', e => {
      if (e.target === select && !langInput.value.trim()) {
        state.language = select.value;
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    createBtn.addEventListener('click', () => {
      if (!state.code.trim()) {
        ta.focus();
        return;
      }
      const language = state.language.trim() || 'text';
      const code = state.code.replace(/\n+$/, '');
      close(
        TICK + TICK + TICK + language + NL +
        code + NL +
        TICK + TICK + TICK
      );
    });
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    renderBody();
  });
};
