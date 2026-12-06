module.exports = async (tp) => {
  return new Promise((resolve) => {
    let tabs = [{ title: '', content: '' }];
    const MAX = 6;
    const BT = String.fromCharCode(96);

    let active = 0;
    let innerTab = 'konten';
    let sourceText = '';
    let pendingFocus = 'title';

    let styleEl = document.getElementById('templater-tab-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-tab-style';
      styleEl.textContent = '.templater-tab { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-tabs { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 14px; } '
        + '.tst-tab { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); border-radius: 0; padding: 5px 10px 5px 6px; font-size: 12.5px; cursor: pointer; transition: background .15s, border-color .15s, color .15s; } '
        + '.tst-tab:hover { border-color: var(--interactive-accent); } '
        + '.tst-tab.active { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); } '
        + '.tst-tab-num { width: 18px; height: 18px; border-radius: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; background: rgba(128,128,128,.25); } '
        + '.tst-tab.active .tst-tab-num { background: rgba(255,255,255,.25); } '
        + '.tst-tab-title { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } '
        + '.tst-tab-x { border: none; background: transparent; color: inherit; opacity: .55; cursor: pointer; font-size: 13px; line-height: 1; padding: 0; border-radius: 0; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; } '
        + '.tst-tab-x:hover { opacity: 1; background: rgba(0,0,0,.12); } '
        + '.tst-plus { width: 26px; height: 26px; border-radius: 0; border: 1px dashed var(--background-modifier-border); background: transparent; color: var(--text-muted); cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; transition: color .15s, border-color .15s; } '
        + '.tst-plus:hover { color: var(--interactive-accent); border-color: var(--interactive-accent); } '
        + '.tst-field { margin-bottom: 12px; } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-textarea { resize: none; overflow: hidden; font-family: inherit; line-height: 1.5; } '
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
      borderRadius: '0', padding: '16px 18px',
      width: '680px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Tab (Obsidian Tabs)';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Satu tab per panel · Konten & Sumber bebas markdown · Maks ' + MAX + ' tab';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-tab';

    const tabsEl = document.createElement('div');
    tabsEl.className = 'tst-tabs';
    const editorEl = document.createElement('div');
    Object.assign(editorEl.style, {
      display: 'flex', flexDirection: 'column', minHeight: '0', flex: '1'
    });

    wrap.append(tabsEl, editorEl);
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
    okBtn.textContent = 'Buat Tab';
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function tabTitle(i) {
      const t = (tabs[i].title || '').trim();
      return t ? t.slice(0, 28) : 'Tab ' + (i + 1);
    }

    function renderTabs() {
      tabsEl.innerHTML = '';
      tabs.forEach((s, i) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'tst-tab' + (i === active ? ' active' : '');
        tb.dataset.index = String(i);

        const num = document.createElement('span');
        num.className = 'tst-tab-num';
        num.textContent = String(i + 1);

        const ttl = document.createElement('span');
        ttl.className = 'tst-tab-title';
        ttl.textContent = tabTitle(i);

        tb.append(num, ttl);

        if (tabs.length > 1) {
          const x = document.createElement('span');
          x.className = 'tst-tab-x';
          x.textContent = '×';
          x.title = 'Hapus tab ' + (i + 1);
          tb.appendChild(x);
        }

        tabsEl.appendChild(tb);
      });

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'tst-plus';
      plus.textContent = '+';
      plus.title = 'Tambah tab';
      if (tabs.length >= MAX) plus.style.display = 'none';
      tabsEl.appendChild(plus);
    }

    function renderEditor() {
      editorEl.innerHTML = '';

      const fTitle = document.createElement('div');
      fTitle.className = 'tst-field';
      const lTitle = document.createElement('label');
      lTitle.className = 'tst-label';
      lTitle.textContent = 'Judul Tab';
      const iTitle = document.createElement('input');
      iTitle.className = 'tst-input';
      iTitle.type = 'text';
      iTitle.value = tabs[active].title;
      iTitle.dataset.title = '1';
      iTitle.placeholder = 'Judul tab…';
      fTitle.append(lTitle, iTitle);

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
        ta.value = tabs[active].content;
        ta.dataset.content = '1';
        ta.placeholder = 'Isi tab sebagai markdown (callout, tabel, code block, dll.)…';
      } else {
        ta.value = sourceText;
        ta.dataset.sumber = '1';
        ta.placeholder = 'Tempel teks sumber di sini…';
      }
      fBody.appendChild(ta);

      editorEl.append(fTitle, innerTabs, fBody);

      autoGrow(ta);
      if (pendingFocus === 'title') iTitle.focus();
      else ta.focus();
      pendingFocus = null;
    }

    function render() {
      renderTabs();
      renderEditor();
    }

    function addTab() {
      if (tabs.length >= MAX) return;
      tabs.push({ title: '', content: '' });
      active = tabs.length - 1;
      pendingFocus = 'title';
      render();
    }

    function removeTab(i) {
      if (tabs.length <= 1) return;
      tabs.splice(i, 1);
      if (active >= tabs.length) active = tabs.length - 1;
      else if (active > i) active--;
      pendingFocus = 'title';
      render();
    }

    function encodeTitle(v) {
      return String(v).replace(/\r?\n/g, ' ').trim().split('|').join('-');
    }

    function submit() {
      const out = [];
      tabs.forEach((t, i) => {
        const title = (t.title || '').trim() || 'Tab ' + (i + 1);
        const content = t.content.replace(/^\n+|\n+$/g, '');
        out.push({ title, content });
      });

      if (!out.length) {
        okBtn.textContent = 'Minimal 1 tab';
        setTimeout(() => { okBtn.textContent = 'Buat Tab'; }, 1500);
        return;
      }

      const hasFence = out.some(r => r.content.indexOf(BT + BT + BT) !== -1);
      const fence = hasFence ? BT.repeat(4) : BT.repeat(3);
      const lines = [fence + 'tabs'];
      out.forEach(r => {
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

    tabsEl.addEventListener('click', e => {
      if (e.target.closest('.tst-plus')) {
        addTab();
        return;
      }
      const x = e.target.closest('.tst-tab-x');
      const tb = e.target.closest('.tst-tab');
      if (!tb) return;
      const i = +tb.dataset.index;
      if (x) {
        removeTab(i);
      } else if (i !== active) {
        active = i;
        pendingFocus = 'title';
        render();
      }
    });

    editorEl.addEventListener('click', e => {
      const b = e.target.closest('.tst-inner-tab');
      if (!b) return;
      innerTab = b.dataset.inner;
      pendingFocus = innerTab;
      renderEditor();
    });

    box.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('[data-sumber]')) {
        sourceText = el.value;
        autoGrow(el);
      } else if (el.matches('[data-title]')) {
        tabs[active].title = el.value;
        const tb = tabsEl.querySelector('.tst-tab.active .tst-tab-title');
        if (tb) tb.textContent = tabTitle(active);
      } else if (el.matches('[data-content]')) {
        tabs[active].content = el.value;
        autoGrow(el);
      }
    });

    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('input[data-title]')) {
        e.preventDefault();
        addTab();
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render();
  });
};
