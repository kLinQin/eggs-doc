module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);

    let state = {
      title: '',
      description: '',
      type: 'bullet',
      items: ['']
    };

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
      borderRadius: '8px', padding: '16px',
      width: '560px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });

    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat List';
    Object.assign(title.style, {
      fontSize: '15px', fontWeight: '600', marginBottom: '12px'
    });
    box.appendChild(title);

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', gap: '10px'
    });
    box.appendChild(form);

    function field(label, input) {
      const wrap = document.createElement('div');
      const text = document.createElement('div');
      text.textContent = label;
      Object.assign(text.style, {
        fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px'
      });
      wrap.append(text, input);
      return wrap;
    }

    function makeInput(placeholder, value, onChange) {
      const input = document.createElement('input');
      input.placeholder = placeholder;
      input.value = value || '';
      Object.assign(input.style, {
        width: '100%', boxSizing: 'border-box',
        padding: '8px 10px',
        background: 'var(--background-secondary)',
        border: '1px solid var(--background-modifier-border)',
        color: 'var(--text-normal)',
        borderRadius: '6px', fontSize: '13px', outline: 'none'
      });
      input.addEventListener('input', onChange);
      return input;
    }

    const inputTitle = makeInput('Judul', state.title, function () {
      state.title = inputTitle.value;
    });

    const areaDescription = document.createElement('textarea');
    areaDescription.placeholder = 'Deskripsi';
    areaDescription.value = state.description || '';
    Object.assign(areaDescription.style, {
      width: '100%', boxSizing: 'border-box', minHeight: '80px',
      padding: '8px 10px', resize: 'vertical',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      color: 'var(--text-normal)',
      borderRadius: '6px', fontSize: '13px', outline: 'none'
    });
    areaDescription.addEventListener('input', function () {
      state.description = areaDescription.value;
    });

    const typeWrap = document.createElement('div');
    Object.assign(typeWrap.style, {
      display: 'flex', gap: '8px'
    });

    const bulletBtn = document.createElement('button');
    bulletBtn.type = 'button';
    bulletBtn.textContent = 'Bullet';

    const numberBtn = document.createElement('button');
    numberBtn.type = 'button';
    numberBtn.textContent = 'Numbering';

    function styleTypeButtons() {
      [bulletBtn, numberBtn].forEach(function (button) {
        const active = button === (state.type === 'bullet' ? bulletBtn : numberBtn);
        Object.assign(button.style, {
          padding: '6px 12px', borderRadius: '6px', cursor: 'pointer',
          fontSize: '13px',
          border: '1px solid var(--background-modifier-border)',
          background: active ? 'var(--interactive-accent)' : 'var(--background-secondary)',
          color: active ? 'var(--text-on-accent)' : 'var(--text-normal)'
        });
      });
    }

    bulletBtn.addEventListener('click', function () {
      state.type = 'bullet';
      styleTypeButtons();
      renderItems();
    });

    numberBtn.addEventListener('click', function () {
      state.type = 'number';
      styleTypeButtons();
      renderItems();
    });

    styleTypeButtons();
    typeWrap.append(bulletBtn, numberBtn);

    const itemsWrap = document.createElement('div');
    Object.assign(itemsWrap.style, {
      display: 'flex', flexDirection: 'column', gap: '6px',
      maxHeight: '240px', overflow: 'auto',
      padding: '8px',
      background: 'var(--background-secondary)',
      border: '1px solid var(--background-modifier-border)',
      borderRadius: '6px'
    });

    function renderItems() {
      itemsWrap.innerHTML = '';

      state.items.forEach(function (value, index) {
        const row = document.createElement('div');
        Object.assign(row.style, {
          display: 'flex', gap: '6px', alignItems: 'center'
        });

        const prefix = document.createElement('div');
        prefix.textContent = state.type === 'bullet' ? '-' : (index + 1) + '.';
        Object.assign(prefix.style, {
          minWidth: '24px', textAlign: 'center',
          color: 'var(--text-muted)', fontSize: '13px'
        });

        const input = makeInput('Isi list', value, function () {
          state.items[index] = input.value;
        });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = '×';
        Object.assign(removeBtn.style, {
          width: '28px', height: '28px', lineHeight: '1',
          borderRadius: '6px', cursor: 'pointer',
          border: '1px solid var(--background-modifier-border)',
          background: 'var(--background-secondary)',
          color: 'var(--text-muted)'
        });

        removeBtn.addEventListener('click', function () {
          if (state.items.length <= 1) return;
          state.items.splice(index, 1);
          renderItems();
        });

        row.append(prefix, input, removeBtn);
        itemsWrap.appendChild(row);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.textContent = '+ Tambah item';
      Object.assign(addBtn.style, {
        marginTop: '4px', padding: '6px 10px',
        borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
        border: '1px solid var(--background-modifier-border)',
        background: 'var(--background-secondary)',
        color: 'var(--text-normal)'
      });

      addBtn.addEventListener('click', function () {
        state.items.push('');
        renderItems();
      });

      itemsWrap.appendChild(addBtn);
    }

    renderItems();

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
    createBtn.textContent = 'Buat List';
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

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    cancelBtn.addEventListener('click', function () {
      close(null);
    });

    overlay.addEventListener('mousedown', function () {
      close(null);
    });

    document.addEventListener('keydown', onKey);

    createBtn.addEventListener('click', function () {
      const items = state.items
        .map(function (item) {
          return item.trim();
        })
        .filter(function (item) {
          return item.length > 0;
        });

      let md = '';

      if (state.title.trim()) {
        md += '### ' + state.title.trim() + NL + NL;
      }

      if (state.description.trim()) {
        md += state.description.trim() + NL + NL;
      }

      if (items.length) {
        if (state.type === 'bullet') {
          md += items.map(function (item) {
            return '- ' + item;
          }).join(NL);
        } else {
          md += items.map(function (item, index) {
            return (index + 1) + '. ' + item;
          }).join(NL);
        }
      }

      close(md.trim());
    });

    form.append(
      field('Judul', inputTitle),
      field('Deskripsi', areaDescription),
      field('Tipe list', typeWrap),
      field('Item list', itemsWrap)
    );

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    inputTitle.focus();
  });
};
