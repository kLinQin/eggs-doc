module.exports = async (tp) => {
  return new Promise((resolve) => {
    let headers = ['', ''];
    let rows = [['', '']];

    const NL = String.fromCharCode(10);
    const BS = String.fromCharCode(92);

    let styleEl = document.getElementById('templater-tbl-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-tbl-style';
      styleEl.textContent = '.templater-tbl { font-family: inherit; display: flex; flex-direction: column; min-height: 0; flex: 1; } '
        + '.tst-table-wrap { flex: 1; overflow: auto; min-height: 0; scrollbar-width: none; border: 1px solid var(--background-modifier-border); } '
        + '.tst-table-wrap::-webkit-scrollbar { display: none; } '
        + '.tst-table { border-collapse: collapse; width: 100%; min-width: 420px; } '
        + '.tst-table th, .tst-table td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.tst-table th { background: var(--background-secondary); position: sticky; top: 0; z-index: 2; } '
        + '.tst-table .tst-corner { width: 28px; text-align: center; } '
        + '.tst-table .tst-addcol { width: 28px; text-align: center; } '
        + '.tst-table .tst-rowadd td { text-align: left; padding: 6px; } '
        + '.tst-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 0; font-size: 13px; outline: none; transition: border-color .15s; } '
        + '.tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.tst-input:focus { border-color: var(--interactive-accent); } '
        + '.tst-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 0; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.tst-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.tst-plus { font-size: 17px; color: var(--text-accent); } '
        + '.tst-foot { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; } '
        + '.tst-btn { padding: 7px 14px; border-radius: 0; cursor: pointer; font-size: 13px; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); color: var(--text-normal); transition: filter .15s; } '
        + '.tst-btn:hover { filter: brightness(1.08); } '
        + '.tst-btn-primary { background: var(--interactive-accent); border-color: var(--interactive-accent); color: var(--text-on-accent); }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-tbl-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-tbl-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '0', padding: '16px 18px',
      width: '720px', maxWidth: '92vw', maxHeight: '84vh',
      display: 'flex', flexDirection: 'column'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Tabel';
    Object.assign(title.style, { fontSize: '14px', fontWeight: '600', marginBottom: '4px' });
    box.appendChild(title);

    const sub = document.createElement('div');
    sub.textContent = 'Kolom bebas · tambah/hapus baris & kolom';
    Object.assign(sub.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' });
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'templater-tbl';

    const tableWrap = document.createElement('div');
    tableWrap.className = 'tst-table-wrap';
    const table = document.createElement('table');
    table.className = 'tst-table';
    tableWrap.appendChild(table);
    wrap.appendChild(tableWrap);
    box.appendChild(wrap);

    function makeBtn(label, kind) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.className = 'tst-btn' + (kind === 'primary' ? ' tst-btn-primary' : '');
      return b;
    }

    function makeIconBtn(label, titleText, extra) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.title = titleText;
      b.className = 'tst-del' + (extra ? ' ' + extra : '');
      return b;
    }

    const foot = document.createElement('div');
    foot.className = 'tst-foot';
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Tabel', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function render() {
      table.innerHTML = '';
      const colCount = headers.length;

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      const corner = document.createElement('th');
      corner.className = 'tst-corner';
      headRow.appendChild(corner);

      headers.forEach((h, j) => {
        const th = document.createElement('th');
        Object.assign(th.style, { position: 'relative', minWidth: '80px' });
        const input = document.createElement('input');
        input.className = 'tst-input';
        input.value = h;
        input.placeholder = 'Kolom ' + (j + 1);
        input.dataset.header = String(j);
        Object.assign(input.style, { paddingRight: '24px' });
        const del = makeIconBtn('×', 'Hapus kolom ' + (j + 1));
        Object.assign(del.style, { position: 'absolute', top: '3px', right: '3px', width: '18px', height: '18px', fontSize: '12px' });
        del.addEventListener('click', () => removeColumn(j));
        th.appendChild(input);
        th.appendChild(del);
        headRow.appendChild(th);
      });

      const plusTh = document.createElement('th');
      plusTh.className = 'tst-addcol';
      const plusCol = makeIconBtn('+', 'Tambah kolom di kanan', 'tst-plus');
      plusCol.addEventListener('click', addColumn);
      plusTh.appendChild(plusCol);
      headRow.appendChild(plusTh);
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((row, i) => {
        const tr = document.createElement('tr');
        const tdDel = document.createElement('td');
        tdDel.className = 'tst-corner';
        const delRow = makeIconBtn('×', 'Hapus baris ' + (i + 1));
        delRow.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delRow);
        tr.appendChild(tdDel);

        row.forEach((val, j) => {
          const td = document.createElement('td');
          const input = document.createElement('input');
          input.className = 'tst-input';
          input.value = val;
          input.placeholder = '...';
          input.dataset.row = String(i);
          input.dataset.col = String(j);
          td.appendChild(input);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'tst-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = colCount + 2;
      const addRowBtn = makeBtn('+ Tambah baris di bawah');
      addRowBtn.addEventListener('click', addRow);
      tdAdd.appendChild(addRowBtn);
      trAdd.appendChild(tdAdd);
      tbody.appendChild(trAdd);

      table.appendChild(tbody);
    }

    function focusCell(i, j) {
      const el = table.querySelector('tbody tr:nth-child(' + (i + 1) + ') input[data-col="' + j + '"]');
      if (el) { el.focus(); el.select(); }
    }

    function focusHeader(j) {
      const el = table.querySelector('input[data-header="' + j + '"]');
      if (el) { el.focus(); el.select(); }
    }

    function addColumn() {
      headers.push('');
      rows.forEach(r => r.push(''));
      render();
      focusHeader(headers.length - 1);
    }

    function removeColumn(j) {
      if (headers.length <= 1) return;
      headers.splice(j, 1);
      rows.forEach(r => r.splice(j, 1));
      render();
    }

    function addRow() {
      rows.push(headers.map(() => ''));
      render();
      focusCell(rows.length - 1, 0);
    }

    function removeRow(i) {
      if (rows.length <= 1) return;
      rows.splice(i, 1);
      render();
    }

    function esc(v) {
      return String(v).split('|').join(BS + '|');
    }

    function submit() {
      const hs = [];
      table.querySelectorAll('input[data-header]').forEach(el => hs.push(el.value || ''));
      const rs = [];
      table.querySelectorAll('tbody tr:not(.tst-rowadd)').forEach(tr => {
        const vals = [];
        tr.querySelectorAll('input[data-row]').forEach(el => vals.push(el.value || ''));
        if (vals.length) rs.push(vals);
      });
      if (!hs.length) {
        okBtn.textContent = 'Minimal 1 kolom';
        setTimeout(() => { okBtn.textContent = 'Buat Tabel'; }, 1500);
        return;
      }
      let md = '| ' + hs.map(esc).join(' | ') + ' |' + NL + '| ' + hs.map(() => '---').join(' | ') + ' |';
      for (const r of rs) md += NL + '| ' + r.map(esc).join(' | ') + ' |';
      close(md);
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
      if (el.matches('input[data-header]')) {
        headers[+el.dataset.header] = el.value;
      } else if (el.matches('input[data-row]')) {
        rows[+el.dataset.row][+el.dataset.col] = el.value;
      }
    });

    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && e.target.matches('input[data-row]')) {
        e.preventDefault();
        const i = +e.target.dataset.row;
        const j = +e.target.dataset.col;
        if (i === rows.length - 1) {
          addRow();
        } else {
          focusCell(i + 1, j);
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
    focusCell(0, 0);
  });
};
