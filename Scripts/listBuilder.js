module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);

    let state = {
      title: '',
      description: '',
      type: 'bullet',
      items: ['']
    };
    let innerTab = 'item';
    let sourceText = '';
    let pendingFocus = 'judul';

    let styleEl = document.getElementById('templater-list-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-list-style';
      styleEl.textContent = '.templater-list { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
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
        + '.tst-type { display: flex; gap: 8px; } '
        + '.tst-type-btn { padding: 6px 12px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: background .15s, color .15s, border-color .15s; } '
        + '.tst-type-btn.active { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); } '
        + '.tst-items { display: flex; flex-direction: column; gap: 6px; padding: 8px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); } '
        + '.tst-item-row { display: flex; gap: 6px; align-items: center; } '
        + '.tst-item-prefix { min-width: 24px; text-align: center; color: var(--text-muted); font-size: 13px; } '
        + '.tst-del-btn { width: 28px; height: 28px; line-height: 1; border-radius: 0; cursor: pointer; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-muted); font-size: 15px; flex: none; } '
        + '.tst-del-btn:hover { color: var(--text-error); border-color: var(--text-error); } '
        + '.tst-add-item { margin-top: 4px; display: block; width: 100%; text-align: left; padding: 6px 10px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px dashed var(--background-modifier-border); background: transparent; color: var(--text-muted); transition: color .15s, border-color .15s; } '
        + '.tst-add-item:hover { color: var(--interactive-accent); border-color: var(--interactive-accent); } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-list-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-list-modal';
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
    title.textContent = 'Buat List';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'List bullet/numbering · Item & Sumber bebas markdown';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-list';

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', minHeight: '0', flex: '1'
    });

    function field(label, control) {
      const f = document.createElement('div');
      f.className = 'tst-field';
      const l = document.createElement('label');
      l.className = 'tst-label';
      l.textContent = label;
      f.append(l, control);
      return f;
    }

    const inputTitle = document.createElement('input');
    inputTitle.className = 'tst-input';
    inputTitle.type = 'text';
    inputTitle.placeholder = 'Judul list…';
    inputTitle.value = state.title;
    inputTitle.dataset.judul = '1';

    const areaDescription = document.createElement('textarea');
    areaDescription.className = 'tst-input tst-textarea';
    areaDescription.placeholder = 'Deskripsi (opsional)…';
    areaDescription.value = state.description;
    areaDescription.dataset.deskripsi = '1';

    const typeWrap = document.createElement('div');
    typeWrap.className = 'tst-type';
    const bulletBtn = document.createElement('button');
    bulletBtn.type = 'button';
    bulletBtn.className = 'tst-type-btn';
    bulletBtn.textContent = 'Bullet';
    const numberBtn = document.createElement('button');
    numberBtn.type = 'button';
    numberBtn.className = 'tst-type-btn';
    numberBtn.textContent = 'Numbering';

    function styleTypeButtons() {
      bulletBtn.classList.toggle('active', state.type === 'bullet');
      numberBtn.classList.toggle('active', state.type === 'number');
    }

    bulletBtn.addEventListener('click', () => {
      state.type = 'bullet';
      styleTypeButtons();
      renderItems();
    });

    numberBtn.addEventListener('click', () => {
      state.type = 'number';
      styleTypeButtons();
      renderItems();
    });

    styleTypeButtons();
    typeWrap.append(bulletBtn, numberBtn);

    const innerTabs = document.createElement('div');
    innerTabs.className = 'tst-inner-tabs';
    [['item', 'Item'], ['sumber', 'Sumber']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tst-inner-tab' + (innerTab === k ? ' active' : '');
      b.dataset.inner = k;
      b.textContent = label;
      innerTabs.appendChild(b);
    });

    const fBody = document.createElement('div');
    fBody.className = 'tst-body';

    const itemsWrap = document.createElement('div');
    itemsWrap.className = 'tst-items';

    const taSumber = document.createElement('textarea');
    taSumber.className = 'tst-input tst-textarea';
    taSumber.placeholder = 'Tempel teks sumber di sini…';

    function renderItems() {
      itemsWrap.innerHTML = '';

      state.items.forEach((value, index) => {
        const row = document.createElement('div');
        row.className = 'tst-item-row';

        const prefix = document.createElement('div');
        prefix.className = 'tst-item-prefix';
        prefix.textContent = state.type === 'bullet' ? '-' : (index + 1) + '.';

        const input = document.createElement('input');
        input.className = 'tst-input';
        input.placeholder = 'Isi item';
        input.value = value;
        input.dataset.item = String(index);
        input.addEventListener('input', () => {
          state.items[index] = input.value;
        });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'tst-del-btn';
        removeBtn.textContent = '×';
        removeBtn.title = 'Hapus item ' + (index + 1);
        removeBtn.addEventListener('click', () => {
          if (state.items.length <= 1) return;
          state.items.splice(index, 1);
          renderItems();
        });

        row.append(prefix, input, removeBtn);
        itemsWrap.appendChild(row);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'tst-add-item';
      addBtn.textContent = '+ Tambah item';
      addBtn.addEventListener('click', () => {
        state.items.push('');
        renderItems();
      });

      itemsWrap.appendChild(addBtn);
    }

    function renderBody() {
      fBody.innerHTML = '';
      if (innerTab === 'item') {
        renderItems();
        fBody.appendChild(itemsWrap);
      } else {
        taSumber.value = sourceText;
        fBody.appendChild(taSumber);
      }
      innerTabs.querySelectorAll('.tst-inner-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inner === innerTab);
      });
      if (innerTab === 'item') {
        if (pendingFocus === 'judul') inputTitle.focus();
        else {
          const first = itemsWrap.querySelector('input[data-item]');
          if (first) first.focus();
        }
      } else {
        taSumber.focus();
      }
      pendingFocus = null;
    }

    form.append(
      field('Judul', inputTitle),
      field('Deskripsi', areaDescription),
      field('Tipe list', typeWrap),
      innerTabs,
      fBody
    );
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
    createBtn.textContent = 'Buat List';
    foot.append(cancelBtn, createBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function submit() {
      const items = state.items.map(i => i.trim()).filter(Boolean);

      let md = '';
      if (state.title.trim()) md += '### ' + state.title.trim() + NL + NL;
      if (state.description.trim()) md += state.description.trim() + NL + NL;
      if (items.length) {
        if (state.type === 'bullet') {
          md += items.map(i => '- ' + i).join(NL);
        } else {
          md += items.map((i, idx) => (idx + 1) + '. ' + i).join(NL);
        }
      }
      close(md.trim());
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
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
      } else if (el.matches('[data-judul]')) {
        state.title = el.value;
      } else if (el.matches('[data-deskripsi]')) {
        state.description = el.value;
        autoGrow(el);
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    createBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    renderBody();
    autoGrow(areaDescription);
  });
};
