module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);
    let rows = [{ teks: '', status: false }];

    let styleEl = document.getElementById('templater-task-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-task-style';
      styleEl.textContent = '.templater-task table { border-collapse: collapse; width: 100%; min-width: 420px; } '
        + '.templater-task th, .templater-task td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-task th { background: var(--background-secondary); } '
        + '.templater-task .ttsk-check { width: 44px; text-align: center; } '
        + '.templater-task .ttsk-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; outline: none; } '
        + '.templater-task .ttsk-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-task .ttsk-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-task .ttsk-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.templater-task .ttsk-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-task .ttsk-delcell { width: 32px; text-align: center; } '
        + '.templater-task .ttsk-rowadd td { text-align: left; padding: 6px; } '
        + '.templater-task .ttsk-preview { margin-top: 10px; font-size: 12px; color: var(--text-muted); white-space: pre-wrap; background: var(--background-secondary); border: 1px dashed var(--background-modifier-border); border-radius: 6px; padding: 8px; max-height: 160px; overflow: auto; }';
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
      borderRadius: '8px', padding: '16px',
      width: '640px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Tasklist';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-task';
    box.appendChild(wrap);

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const thCheck = document.createElement('th');
    thCheck.className = 'ttsk-check';
    thCheck.textContent = 'Selesai';
    const thText = document.createElement('th');
    thText.textContent = 'Tugas';
    const thDel = document.createElement('th');
    thDel.className = 'ttsk-delcell';
    headRow.appendChild(thCheck);
    headRow.appendChild(thText);
    headRow.appendChild(thDel);
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    table.appendChild(tbody);

    const preview = document.createElement('div');
    preview.className = 'ttsk-preview';

    wrap.appendChild(table);
    wrap.appendChild(preview);

    function buildResult() {
      const lines = [];
      for (const r of rows) {
        const teks = r.teks.trim();
        if (!teks) continue;
        lines.push('- [' + (r.status ? 'x' : ' ') + '] ' + teks);
      }
      return lines.join(NL);
    }

    function updatePreview() {
      const r = buildResult();
      preview.textContent = r ? 'Pratinjau:\n' + r : '';
    }

    function render() {
      tbody.innerHTML = '';
      rows.forEach((row, i) => {
        const tr = document.createElement('tr');

        const tdCheck = document.createElement('td');
        tdCheck.className = 'ttsk-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = row.status;
        cb.dataset.status = String(i);
        tdCheck.appendChild(cb);
        tr.appendChild(tdCheck);

        const tdText = document.createElement('td');
        const input = document.createElement('input');
        input.className = 'ttsk-input';
        input.value = row.teks;
        input.placeholder = 'Tugas ' + (i + 1);
        input.dataset.row = String(i);
        tdText.appendChild(input);
        tr.appendChild(tdText);

        const tdDel = document.createElement('td');
        tdDel.className = 'ttsk-delcell';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = '×';
        delBtn.title = 'Hapus tugas ' + (i + 1);
        delBtn.className = 'ttsk-del';
        delBtn.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delBtn);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'ttsk-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = 3;
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.textContent = '+ Tambah baris';
      Object.assign(addBtn.style, {
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
        border: '1px solid var(--background-modifier-border)',
        background: 'var(--background-secondary)', color: 'var(--text-normal)'
      });
      addBtn.addEventListener('click', addRow);
      tdAdd.appendChild(addBtn);
      trAdd.appendChild(tdAdd);
      tbody.appendChild(trAdd);
    }

    function focusCell(i) {
      const el = table.querySelector('tbody tr:nth-child(' + (i + 1) + ') input[data-row]');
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

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Tasklist', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function submit() {
      const r = buildResult();
      if (!r) {
        okBtn.textContent = 'Isi minimal 1 tugas';
        setTimeout(() => { okBtn.textContent = 'Buat Tasklist'; }, 1500);
        return;
      }
      close(r);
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
        updatePreview();
      }
    });

    box.addEventListener('change', e => {
      const el = e.target;
      if (el.matches('input[data-status]')) {
        rows[+el.dataset.status].status = el.checked;
        updatePreview();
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
