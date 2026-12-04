module.exports = async (tp) => {
  return new Promise((resolve) => {
    let headers = ['Nomor', 'Isi'];
    let rows = [['1', '']];

    const NL = String.fromCharCode(10);

    let styleEl = document.getElementById('templater-fn-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-fn-style';
      styleEl.textContent = '.templater-fn table { border-collapse: collapse; width: 100%; min-width: 420px; } '
        + '.templater-fn th, .templater-fn td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-fn th { background: var(--background-secondary); } '
        + '.templater-fn .tfn-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; outline: none; } '
        + '.templater-fn .tfn-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-fn .tfn-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-fn .tfn-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.templater-fn .tfn-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-fn .tfn-num { width: 80px; } '
        + '.templater-fn .tfn-delcell { width: 32px; text-align: center; } '
        + '.templater-fn .tfn-rowadd td { text-align: left; padding: 6px; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-fn-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-fn-modal';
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
    title.textContent = 'Buat Footnote';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-fn';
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

    function makeIconBtn(label, titleText) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.title = titleText;
      b.className = 'tfn-del';
      return b;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Footnote', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function nextNumber() {
      let max = 0;
      for (const r of rows) {
        const n = parseInt(r[0], 10);
        if (!Number.isNaN(n) && n > max) max = n;
      }
      return max + 1;
    }

    function render() {
      table.innerHTML = '';

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      headers.forEach((h, j) => {
        const th = document.createElement('th');
        if (j === 0) th.className = 'tfn-num';
        const input = document.createElement('input');
        input.className = 'tfn-input';
        input.value = h;
        input.placeholder = 'Kolom ' + (j + 1);
        input.dataset.header = String(j);
        th.appendChild(input);
        headRow.appendChild(th);
      });

      const thDel = document.createElement('th');
      thDel.className = 'tfn-delcell';
      headRow.appendChild(thDel);
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((row, i) => {
        const tr = document.createElement('tr');

        row.forEach((val, j) => {
          const td = document.createElement('td');
          const input = document.createElement('input');
          input.className = 'tfn-input';
          input.value = val;
          input.placeholder = j === 0 ? '1' : 'Isi footnote...';
          input.dataset.row = String(i);
          input.dataset.col = String(j);
          td.appendChild(input);
          tr.appendChild(td);
        });

        const tdDel = document.createElement('td');
        tdDel.className = 'tfn-delcell';
        const delRow = makeIconBtn('×', 'Hapus footnote ' + (i + 1));
        delRow.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delRow);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'tfn-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = headers.length + 1;
      const addRowBtn = makeBtn('+ Tambah footnote');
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

    function addRow() {
      rows.push([String(nextNumber()), '']);
      render();
      focusCell(rows.length - 1, 1);
    }

    function removeRow(i) {
      if (rows.length <= 1) return;
      rows.splice(i, 1);
      render();
    }

    function submit() {
      const fns = [];
      table.querySelectorAll('tbody tr:not(.tfn-rowadd)').forEach(tr => {
        const cells = [];
        tr.querySelectorAll('input[data-row]').forEach(el => cells.push(el.value.trim()));
        const nomor = cells[0] || '';
        const isi = (cells[1] || '').trim();
        if (!isi) return;
        fns.push({ nomor, isi });
      });

      if (!fns.length) {
        okBtn.textContent = 'Isi minimal 1 footnote';
        setTimeout(() => { okBtn.textContent = 'Buat Footnote'; }, 1500);
        return;
      }

      const lines = fns.map(f => {
        let n = parseInt(f.nomor, 10);
        if (Number.isNaN(n) || n < 1) n = 1;
        return '[^' + n + ']: ' + f.isi;
      });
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
    focusCell(0, 1);
  });
};
