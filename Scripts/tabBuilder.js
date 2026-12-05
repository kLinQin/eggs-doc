module.exports = async (tp) => {
  return new Promise((resolve) => {
    let tabs = [{ title: '', content: '' }];
    const MAX = 6;
    const BT = String.fromCharCode(96);

    const styleEl = document.getElementById('templater-tab-style');
    if (!styleEl) {
      const s = document.createElement('style');
      s.id = 'templater-tab-style';
      s.textContent = '.templater-tab .tab-card { border: 1px solid var(--background-modifier-border); border-radius: 6px; margin-bottom: 10px; overflow: hidden; } '
        + '.templater-tab .tab-head { display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: var(--background-secondary); } '
        + '.templater-tab .tab-label { font-size: 12px; color: var(--text-muted); white-space: nowrap; } '
        + '.templater-tab .tab-title { flex: 1; min-width: 0; background: var(--background-primary); border: 1px solid transparent; border-radius: 4px; padding: 4px 8px; color: var(--text-normal); font-size: 13px; outline: none; } '
        + '.templater-tab .tab-title:focus { border-color: var(--interactive-accent); } '
        + '.templater-tab .tab-del { width: 22px; height: 22px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 14px; } '
        + '.templater-tab .tab-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-tab .tab-content { display: block; width: 100%; box-sizing: border-box; border: none; border-top: 1px solid var(--background-modifier-border); background: var(--background-primary); color: var(--text-normal); font-size: 13px; line-height: 1.5; padding: 8px; resize: vertical; outline: none; min-height: 90px; font-family: inherit; } '
        + '.templater-tab .tab-content:focus { background: var(--background-primary); } '
        + '.templater-tab .tab-add { margin-top: 4px; } '
        + '.templater-tab .tab-hint { font-size: 12px; color: var(--text-muted); align-self: center; }';
      document.head.appendChild(s);
    }

    const lama = document.getElementById('templater-tab-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-tab-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '8px', padding: '16px',
      width: '720px', maxWidth: '92vw', maxHeight: '82vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Tab (Obsidian Tabs)';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-tab';
    Object.assign(wrap.style, {
      overflow: 'auto', maxHeight: '58vh', paddingRight: '4px'
    });
    box.appendChild(wrap);

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end', alignItems: 'center'
    });
    const hint = document.createElement('span');
    hint.className = 'tab-hint';
    hint.textContent = 'Maks ' + MAX + ' tab';
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Tab', 'primary');
    foot.append(hint, cancelBtn, okBtn);
    box.appendChild(foot);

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

    function getTabId(i) {
      return 'tab-' + i;
    }

    function render() {
      wrap.innerHTML = '';
      tabs.forEach((t, i) => {
        const card = document.createElement('div');
        card.className = 'tab-card';
        card.dataset.idx = String(i);

        const head = document.createElement('div');
        head.className = 'tab-head';

        const label = document.createElement('span');
        label.className = 'tab-label';
        label.textContent = 'Tab ' + (i + 1);

        const input = document.createElement('input');
        input.className = 'tab-title';
        input.placeholder = 'Judul tab';
        input.value = t.title;
        input.dataset.idx = String(i);
        input.id = getTabId(i);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'tab-del';
        del.textContent = '×';
        del.title = 'Hapus tab ' + (i + 1);
        del.addEventListener('click', () => removeTab(i));

        head.append(label, input, del);
        card.appendChild(head);

        const area = document.createElement('textarea');
        area.className = 'tab-content';
        area.placeholder = 'Isi tab sebagai markdown (callout, tabel, code block, dll.)';
        area.value = t.content;
        area.dataset.idx = String(i);

        card.appendChild(area);
        wrap.appendChild(card);
      });

      const addWrap = document.createElement('div');
      addWrap.className = 'tab-add';
      const addBtn = makeBtn('+ Tambah tab');
      addBtn.addEventListener('click', addTab);
      addWrap.appendChild(addBtn);
      wrap.appendChild(addWrap);
    }

    function addTab() {
      if (tabs.length >= MAX) return;
      tabs.push({ title: '', content: '' });
      render();
      const el = document.getElementById(getTabId(tabs.length - 1));
      if (el) el.focus();
    }

    function removeTab(i) {
      if (tabs.length <= 1) return;
      tabs.splice(i, 1);
      render();
    }

    function encodeTitle(v) {
      return String(v).replace(/\r?\n/g, ' ').trim().split('|').join('-');
    }

    function submit() {
      const rows = [];
      tabs.forEach((t, i) => {
        const titleEl = document.getElementById(getTabId(i));
        const contentEl = document.querySelector('.tab-card[data-idx="' + i + '"] .tab-content');
        const title = titleEl ? titleEl.value : '';
        const content = contentEl ? contentEl.value : '';
        rows.push({ title: title || 'Tab ' + (i + 1), content: content.replace(/^\s+|\s+$/g, '') });
      });

      const hasFence = rows.some(r => r.content.indexOf(BT + BT + BT) !== -1);
      const fence = hasFence ? BT.repeat(4) : BT.repeat(3);
      const NL = String.fromCharCode(10);
      const lines = [fence + 'tabs'];
      rows.forEach(r => {
        lines.push('tab: ' + encodeTitle(r.title));
        if (r.content.length) lines.push(r.content);
        lines.push('');
      });
      lines.push(fence);
      close(lines.join(NL));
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
      const el = e.target;
      if (!el.dataset.idx) return;
      const i = +el.dataset.idx;
      if (el.matches('.tab-title')) {
        tabs[i].title = el.value;
      } else if (el.matches('.tab-content')) {
        tabs[i].content = el.value;
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render();
    document.getElementById(getTabId(0)).focus();
  });
};
