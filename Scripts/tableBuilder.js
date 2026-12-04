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
      styleEl.textContent = '.templater-tbl table { border-collapse: collapse; width: 100%; min-width: 420px; } '
        + '.templater-tbl th, .templater-tbl td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-tbl th { background: var(--background-secondary); } '
        + '.templater-tbl .tbl-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; outline: none; } '
        + '.templater-tbl .tbl-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-tbl .tbl-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-tbl .tbl-del { width: 24px; height: 24px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 14px; } '
        + '.templater-tbl .tbl-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-tbl .tbl-plus { font-size: 18px; color: var(--text-accent); } '
        + '.templater-tbl .tbl-corner { width: 28px; } '
        + '.templater-tbl .tbl-addcol { width: 28px; text-align: center; } '
        + '.templater-tbl .tbl-rowadd td { text-align: left; padding: 6px; }';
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
      borderRadius: '8px', padding: '16px',
      width: '720px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Tabel';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-tbl';
    Object.assign(wrap.style, {
      overflow: 'auto', maxHeight: '52vh',
      border: '1px solid var(--background-modifier-border)', borderRadius: '6px'
    });
    const table = document.createElement('table');
    wrap.appendChild(table);
    box.appendChild(wrap);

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

    function makeIconBtn(label, title, extra) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.title = title;
      b.className = 'tbl-del' + (extra ? ' ' + extra : '');
      return b;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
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
      corner.className = 'tbl-corner';
      headRow.appendChild(corner);

      headers.forEach((h, j) => {
        const th = document.createElement('th');
        Object.assign(th.style, { position: 'relative', minWidth: '80px' });
        const input = document.createElement('input');
        input.className = 'tbl-input';
        input.value = h;
        input.placeholder = 'Kolom ' + (j + 1);
        input.dataset.header = String(j);
        Object.assign(input.style, { paddingRight: '24px' });
        const del = makeIconBtn('×', 'Hapus kolom ' + (j + 1));
        Object.assign(del.style, { position: 'absolute', top: '4px', right: '4px', width: '18px', height: '18px', fontSize: '12px' });
        del.addEventListener('click', () => removeColumn(j));
        th.appendChild(input);
        th.appendChild(del);
        headRow.appendChild(th);
      });

      const plusTh = document.createElement('th');
      plusTh.className = 'tbl-addcol';
      const plusCol = makeIconBtn('+', 'Tambah kolom di kanan', 'tbl-plus');
      plusCol.addEventListener('click', addColumn);
      plusTh.appendChild(plusCol);
      headRow.appendChild(plusTh);
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((row, i) => {
        const tr = document.createElement('tr');
        const tdDel = document.createElement('td');
        tdDel.className = 'tbl-corner';
        Object.assign(tdDel.style, { textAlign: 'center' });
        const delRow = makeIconBtn('×', 'Hapus baris ' + (i + 1));
        delRow.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delRow);
        tr.appendChild(tdDel);

        row.forEach((val, j) => {
          const td = document.createElement('td');
          const input = document.createElement('input');
          input.className = 'tbl-input';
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
      trAdd.className = 'tbl-rowadd';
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
      table.querySelectorAll('tbody tr:not(.tbl-rowadd)').forEach(tr => {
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
