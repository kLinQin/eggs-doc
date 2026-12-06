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
    let innerTab = 'diagram';
    let sourceText = '';

    let styleEl = document.getElementById('templater-mmd-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-mmd-style';
      styleEl.textContent = '.templater-mmd { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-tabs { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 14px; } '
        + '.tst-tab { border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); border-radius: 0; padding: 5px 12px; font-size: 12.5px; cursor: pointer; transition: background .15s, border-color .15s, color .15s; } '
        + '.tst-tab:hover { border-color: var(--interactive-accent); } '
        + '.tst-tab.active { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); } '
        + '.tst-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 5px; } '
        + '.tst-inner-tabs { display: flex; border-bottom: 1px solid var(--background-modifier-border); margin-bottom: 12px; } '
        + '.tst-inner-tab { border: none; background: transparent; color: var(--text-muted); font-size: 12px; font-weight: 600; padding: 6px 12px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: color .15s, border-color .15s; } '
        + '.tst-inner-tab:hover { color: var(--text-normal); } '
        + '.tst-inner-tab.active { color: var(--interactive-accent); border-bottom-color: var(--interactive-accent); } '
        + '.tst-body { flex: 1; overflow-y: auto; min-height: 0; scrollbar-width: none; } '
        + '.tst-body::-webkit-scrollbar { display: none; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; font-family: var(--font-monospace); outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-textarea { resize: none; overflow: hidden; } '
        + '.tst-table { border-collapse: collapse; width: 100%; } '
        + '.tst-table td { border: 1px solid var(--background-modifier-border); padding: 4px; } '
        + '.tst-table .tst-delcell { width: 32px; text-align: center; } '
        + '.tst-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.tst-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.tst-rowadd td { text-align: left; padding: 8px 4px; border: none !important; } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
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
      borderRadius: '0', padding: '16px 18px',
      width: '680px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Mermaid';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Pilih tipe · Baris diagram & Sumber';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-mmd';

    const typesWrap = document.createElement('div');
    typesWrap.className = 'tst-tabs';
    const btnMap = {};
    TYPES.forEach(([label, val]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.type = val;
      b.className = 'tst-tab' + (val === tipe ? ' active' : '');
      typesWrap.appendChild(b);
      btnMap[val] = b;
    });

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex', flexDirection: 'column', minHeight: '0', flex: '1'
    });

    const innerTabs = document.createElement('div');
    innerTabs.className = 'tst-inner-tabs';
    [['diagram', 'Diagram'], ['sumber', 'Sumber']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tst-inner-tab' + (innerTab === k ? ' active' : '');
      b.dataset.inner = k;
      b.textContent = label;
      innerTabs.appendChild(b);
    });

    const fBody = document.createElement('div');
    fBody.className = 'tst-body';
    const table = document.createElement('table');
    table.className = 'tst-table';
    const tbody = document.createElement('tbody');
    table.appendChild(tbody);
    const ta = document.createElement('textarea');
    ta.className = 'tst-input tst-textarea';
    if (innerTab === 'kumber') {
      ta.value = sourceText;
      ta.dataset.sumber = '1';
      ta.placeholder = 'Tempel teks sumber di sini…';
    }
    fBody.appendChild(table);
    fBody.appendChild(ta);

    form.append(innerTabs, fBody);
    wrap.append(typesWrap, form);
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
    okBtn.textContent = 'Buat Mermaid';
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function autoGrow(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    function renderDiagram() {
      tbody.innerHTML = '';
      rows.forEach((val, i) => {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        const input = document.createElement('input');
        input.className = 'tst-input';
        input.value = val;
        input.placeholder = 'Baris ' + (i + 1);
        input.dataset.row = String(i);
        td.appendChild(input);
        tr.appendChild(td);

        const tdDel = document.createElement('td');
        tdDel.className = 'tst-delcell';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = '×';
        delBtn.title = 'Hapus baris ' + (i + 1);
        delBtn.className = 'tst-del';
        delBtn.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delBtn);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'tst-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = 2;
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.textContent = '+ Tambah baris';
      addBtn.className = 'tst-btn';
      addBtn.addEventListener('click', addRow);
      tdAdd.appendChild(addBtn);
      trAdd.appendChild(tdAdd);
      tbody.appendChild(trAdd);
    }

    function renderBody() {
      if (innerTab === 'diagram') {
        ta.style.display = 'none';
        table.style.display = '';
        renderDiagram();
      } else {
        table.style.display = 'none';
        ta.style.display = '';
        ta.value = sourceText;
        autoGrow(ta);
      }
      innerTabs.querySelectorAll('.tst-inner-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inner === innerTab);
      });
    }

    function focusCell(i) {
      const el = table.querySelector('tbody tr:nth-child(' + (i + 1) + ') input[data-row]');
      if (el) { el.focus(); el.select(); }
    }

    function addRow() {
      rows.push('');
      renderDiagram();
      focusCell(rows.length - 1);
    }

    function removeRow(i) {
      if (rows.length <= 1) return;
      rows.splice(i, 1);
      renderDiagram();
    }

    function buildResult() {
      const lines = rows.map(s => s.trim()).filter(Boolean);
      if (!lines.length) return '';
      return '```mermaid' + NL + tipe + NL + lines.join(NL) + NL + '```';
    }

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

    typesWrap.addEventListener('click', e => {
      const b = e.target.closest('.tst-tab');
      if (!b) return;
      tipe = b.dataset.type;
      Object.keys(btnMap).forEach(k => {
        btnMap[k].className = 'tst-tab' + (k === tipe ? ' active' : '');
      });
    });

    innerTabs.addEventListener('click', e => {
      const b = e.target.closest('.tst-inner-tab');
      if (!b) return;
      innerTab = b.dataset.inner;
      renderBody();
    });

    box.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('[data-sumber]')) {
        sourceText = el.value;
        autoGrow(el);
      } else if (el.matches('input[data-row]')) {
        rows[+el.dataset.row] = el.value;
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
    renderBody();
  });
};
