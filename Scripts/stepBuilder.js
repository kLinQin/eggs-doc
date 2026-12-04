module.exports = async (tp) => {
  return new Promise((resolve) => {
    let headers = ['Judul', 'Isi', 'Poin 1'];
    let rows = [['', '', '']];

    const NL = String.fromCharCode(10);

    let styleEl = document.getElementById('templater-step-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-step-style';
      styleEl.textContent = '.templater-step table { border-collapse: collapse; width: 100%; min-width: 460px; } '
        + '.templater-step th, .templater-step td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-step th { background: var(--background-secondary); } '
        + '.templater-step .tst-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; outline: none; } '
        + '.templater-step .tst-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-step .tst-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-step .tst-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.templater-step .tst-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-step .tst-plus { font-size: 18px; color: var(--text-accent); } '
        + '.templater-step .tst-addcol { width: 28px; text-align: center; } '
        + '.templater-step .tst-rowadd td { text-align: left; padding: 6px; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-step-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-step-modal';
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
    title.textContent = 'Buat Step';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const hint = document.createElement('div');
    hint.textContent = 'Kolom 1 = Judul, kolom 2 = Isi, kolom 3+ = Poin. + kolom untuk tambah poin, + baris untuk tambah step.';
    Object.assign(hint.style, { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' });
    box.appendChild(hint);

    const wrap = document.createElement('div');
    wrap.className = 'templater-step';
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

    function makeIconBtn(label, titleText, extra) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.title = titleText;
      b.className = 'tst-del' + (extra ? ' ' + extra : '');
      return b;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Step', 'primary');
    foot.append(cancelBtn, okBtn);
    box.appendChild(foot);

    function render() {
      table.innerHTML = '';
      const colCount = headers.length;

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      headers.forEach((h, j) => {
        const th = document.createElement('th');
        Object.assign(th.style, { position: 'relative', minWidth: '100px' });
        const input = document.createElement('input');
        input.className = 'tst-input';
        input.value = h;
        input.placeholder = 'Kolom ' + (j + 1);
        input.dataset.header = String(j);
        Object.assign(input.style, { paddingRight: '24px' });
        const del = makeIconBtn('×', 'Hapus kolom ' + (j + 1));
        Object.assign(del.style, { position: 'absolute', top: '4px', right: '4px' });
        del.addEventListener('click', () => removeColumn(j));
        th.appendChild(input);
        th.appendChild(del);
        headRow.appendChild(th);
      });

      const plusTh = document.createElement('th');
      plusTh.className = 'tst-addcol';
      const plusCol = makeIconBtn('+', 'Tambah kolom (poin) di kanan', 'tst-plus');
      plusCol.addEventListener('click', addColumn);
      plusTh.appendChild(plusCol);
      headRow.appendChild(plusTh);
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      rows.forEach((row, i) => {
        const tr = document.createElement('tr');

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

        const tdDel = document.createElement('td');
        tdDel.className = 'tst-addcol';
        const delRow = makeIconBtn('×', 'Hapus baris ' + (i + 1));
        delRow.addEventListener('click', () => removeRow(i));
        tdDel.appendChild(delRow);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);
      });

      const trAdd = document.createElement('tr');
      trAdd.className = 'tst-rowadd';
      const tdAdd = document.createElement('td');
      tdAdd.colSpan = colCount + 2;
      const addRowBtn = makeBtn('+ Tambah baris (step)');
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
      if (headers.length <= 2) return;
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

    function submit() {
      const hs = [];
      table.querySelectorAll('input[data-header]').forEach(el => hs.push(el.value.trim()));

      const steps = [];
      table.querySelectorAll('tbody tr:not(.tst-rowadd)').forEach(tr => {
        const cells = [];
        tr.querySelectorAll('input[data-row]').forEach(el => cells.push(el.value.trim()));
        const judul = cells[0] || '';
        const isi = (cells[1] || '').trim();
        const poin = cells.slice(2).map(v => v.trim()).filter(Boolean);
        if (!judul && !isi && !poin.length) return;
        steps.push({ judul, isi, poin });
      });

      if (!steps.length) {
        okBtn.textContent = 'Minimal 1 step';
        setTimeout(() => { okBtn.textContent = 'Buat Step'; }, 1500);
        return;
      }

      let hasil = '<ol class="steps">';
      for (const s of steps) {
        hasil += NL + '  <li>' + NL + '    <strong>' + s.judul + '</strong>';
        if (s.isi) hasil += '<br>' + NL + '    ' + s.isi;
        if (s.poin.length) {
          hasil += NL + '    <ul>';
          for (const pt of s.poin) hasil += NL + '      <li>' + pt + '</li>';
          hasil += NL + '    </ul>';
        }
        hasil += NL + '  </li>';
      }
      hasil += NL + '</ol>';
      close(hasil);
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
