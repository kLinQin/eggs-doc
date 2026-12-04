module.exports = async (tp) => {
  return new Promise((resolve) => {
    const NL = String.fromCharCode(10);

    const TYPES = [
      ['Flowchart', 'graph TD'],
      ['Sequence', 'sequenceDiagram'],
      ['Class', 'classDiagram'],
      ['State', 'stateDiagram-v2'],
      ['ER', 'erDiagram'],
      ['Gantt', 'gantt'],
      ['Pie', 'pie'],
      ['Journey', 'journey'],
      ['Timeline', 'timeline']
    ];
    let tipe = 'graph TD';
    let rows = [''];

    let styleEl = document.getElementById('templater-mmd-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-mmd-style';
      styleEl.textContent = '.templater-mmd .tmmd-types { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; } '
        + '.templater-mmd .tmmd-type { padding: 5px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); } '
        + '.templater-mmd .tmmd-type.active { background: var(--interactive-accent); color: var(--text-on-accent); border-color: var(--interactive-accent); } '
        + '.templater-mmd table { border-collapse: collapse; width: 100%; min-width: 420px; } '
        + '.templater-mmd th, .templater-mmd td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-mmd th { background: var(--background-secondary); } '
        + '.templater-mmd .tmmd-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; font-family: var(--font-monospace); outline: none; } '
        + '.templater-mmd .tmmd-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-mmd .tmmd-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-mmd .tmmd-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.templater-mmd .tmmd-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-mmd .tmmd-delcell { width: 32px; text-align: center; } '
        + '.templater-mmd .tmmd-rowadd td { text-align: left; padding: 6px; } '
        + '.templater-mmd .tmmd-preview { margin-top: 10px; font-size: 12px; color: var(--text-muted); white-space: pre-wrap; background: var(--background-secondary); border: 1px dashed var(--background-modifier-border); border-radius: 6px; padding: 8px; max-height: 160px; overflow: auto; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-mmd-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-mmd-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '8px', padding: '16px',
      width: '680px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Mermaid';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-mmd';
    box.appendChild(wrap);

    const typesWrap = document.createElement('div');
    typesWrap.className = 'tmmd-types';
    const btnMap = {};
    TYPES.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.type = val;
      b.className = 'tmmd-type';
      b.addEventListener('click', () => setType(val));
      typesWrap.appendChild(b);
      btnMap[val] = b;
    });

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = 'Baris diagram';
    const thDel = document.createElement('th');
    thDel.className = 'tmmd-delcell';
    headRow.appendChild(th);
    headRow.appendChild(thDel);
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    table.appendChild(tbody);

    const preview = document.createElement('div');
    preview.className = 'tmmd-preview';

    wrap.appendChild(typesWrap);
    wrap.appendChild(table);
    wrap.appendChild(preview);

    function setType(t) {
      tipe = t;
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tmmd-type' + (k === tipe ? ' active' : '');
      });
      updatePreview();
    }

    function buildResult() {
      const lines = rows.map(s => s.trim()).filter(Boolean);
      if (!lines.length) return '';
      return '```mermaid' + NL + tipe + NL + lines.join(NL) + NL + '```';
    }

    function updatePreview() {
      const r = buildResult();
      preview.textContent = r ? 'Pratinjau:\n' + r : '';
    }

    function render() {
      tbody.innerHTML = '';
      rows.forEach((val, i) => {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        const input = document.createElement('input');
        input.className = 'tmmd-input';
        input.value = val;
        input.placeholder = 'Baris ' + (i + 1);
        input.dataset.row = String(i);
        td.appendChild(input);
        tr.appendChild(td);

        const tdDel = document.createElement('td');
        tdDel.className = 'tmmd-delcell';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = '×';
        delBtn.title = 'Hapus baris ' + (i + 1);
        delBtn.className = 'tmmd-del';
        delBtn.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delBtn);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'tmmd-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = 2;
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
      rows.push('');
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
    const okBtn = makeBtn('Buat Mermaid', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function submit() {
      const r = buildResult();
      if (!r) {
        okBtn.textContent = 'Isi minimal 1 baris';
        setTimeout(() => { okBtn.textContent = 'Buat Mermaid'; }, 1500);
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
        rows[+el.dataset.row] = el.value;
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
