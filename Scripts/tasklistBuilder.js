module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    let rows = [{ teks: '', status: false }];

    let styleEl = document.getElementById('templater-task-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-task-style';
      styleEl.textContent = '.templater-task { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-list-head { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; } '
        + '.tst-list-head .tst-label-check { width: 34px; } '
        + '.tst-list-head .tst-label-task { flex: 1; } '
        + '.tst-label { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); } '
        + '.tst-list { display: flex; flex-direction: column; gap: 8px; } '
        + '.tst-row { display: flex; gap: 8px; align-items: center; } '
        + '.tst-check { width: 18px; height: 18px; flex: none; appearance: none; -webkit-appearance: none; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; } '
        + '.tst-check:hover { border-color: var(--interactive-accent); } '
        + '.tst-check:checked { background: var(--interactive-accent); border-color: var(--interactive-accent); } '
        + '.tst-check:checked::after { content: ""; width: 10px; height: 10px; background: var(--text-on-accent); clip-path: polygon(14% 44%, 0 62%, 40% 100%, 100% 16%, 80% 0%, 38% 60%); } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-row-del { width: 26px; height: 26px; flex: none; border: none; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 15px; line-height: 1; border-radius: 0; } '
        + '.tst-row-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.tst-addrow { align-self: flex-start; margin-top: 4px; padding: 6px 12px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px dashed var(--background-modifier-border); background: transparent; color: var(--text-muted); transition: color .15s, border-color .15s; } '
        + '.tst-addrow:hover { color: var(--interactive-accent); border-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-task-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-task-modal';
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
    title.textContent = 'Buat Tasklist';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Satu tugas per baris · centang untuk selesai';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-task';

    const listHead = document.createElement('div');
    listHead.className = 'tst-list-head';
    const lCheck = document.createElement('span');
    lCheck.className = 'tst-label tst-label-check';
    lCheck.textContent = 'Selesai';
    const lTask = document.createElement('span');
    lTask.className = 'tst-label tst-label-task';
    lTask.textContent = 'Tugas';
    listHead.append(lCheck, lTask);

    const body = document.createElement('div');
    body.className = 'tst-body';

    const list = document.createElement('div');
    list.className = 'tst-list';
    body.appendChild(list);

    wrap.append(listHead, body);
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
    okBtn.textContent = 'Buat Tasklist';
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function render() {
      list.innerHTML = '';
      rows.forEach((row, i) => {
        const rowEl = document.createElement('div');
        rowEl.className = 'tst-row';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'tst-check';
        cb.checked = row.status;
        cb.dataset.status = String(i);
        cb.title = 'Tandai selesai';

        const input = document.createElement('input');
        input.className = 'tst-input';
        input.value = row.teks;
        input.placeholder = 'Tugas ' + (i + 1);
        input.dataset.row = String(i);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'tst-row-del';
        del.textContent = '×';
        del.title = 'Hapus tugas ' + (i + 1);
        del.addEventListener('click', () => removeRow(i));

        rowEl.append(cb, input, del);
        list.appendChild(rowEl);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'tst-addrow';
      addBtn.textContent = '+ Tambah baris';
      addBtn.addEventListener('click', addRow);
      list.appendChild(addBtn);
    }

    function focusCell(i) {
      const el = list.querySelectorAll('.tst-input')[i];
      if (el) { el.focus(); el.select(); }
    }

    function addRow() {
      rows.push({ teks: '', status: false });
      render();
      focusCell(rows.length - 1);
    }

    function removeRow(i) {
      if (rows.length <= 1) return;
      rows.splice(i, 1);
      render();
    }

    function submit() {
      const lines = [];
      for (const r of rows) {
        const teks = r.teks.trim();
        if (!teks) continue;
        lines.push('- [' + (r.status ? 'x' : ' ') + '] ' + teks);
      }
      if (!lines.length) {
        okBtn.textContent = 'Isi minimal 1 tugas';
        setTimeout(() => { okBtn.textContent = 'Buat Tasklist'; }, 1500);
        return;
      }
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
      if (el.matches('input[data-row]')) {
        rows[+el.dataset.row].teks = el.value;
      }
    });

    box.addEventListener('change', e => {
      const el = e.target;
      if (el.matches('input[data-status]')) {
        rows[+el.dataset.status].status = el.checked;
      }
    });

    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && e.target.matches('input[data-row]')) {
        e.preventDefault();
        const i = +e.target.dataset.row;
        if (i === rows.length - 1) {
          addRow();
        } else {
          focusCell(i + 1);
        }
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render();
    focusCell(0);
  });
};
