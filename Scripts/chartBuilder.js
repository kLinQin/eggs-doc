module.exports = async (tp, type) => {
  return new Promise((resolve) => {
    const chartType = type || 'bar';
    const CT = String(chartType).toLowerCase();
    const SINGLE = ['doughnut', 'pie', 'polararea'].includes(CT);
    const SCATTER = CT === 'scatter';

    let headers = SCATTER ? ['x', 'y'] : (SINGLE ? ['Label 1', 'Label 2'] : ['Kategori 1', 'Kategori 2']);
    let singleColors = SINGLE ? ['', ''] : [];
    let singleVals = SINGLE ? ['', ''] : [];
    let rows = SCATTER ? [{ x: '', y: '' }] : (SINGLE ? [] : [{ title: 'Series 1', data: ['', ''], color: '' }]);
    let scatterTitle = '';
    let scatterColor = '';

    const NL = String.fromCharCode(10);
    const BS = String.fromCharCode(92);

    const TENSION = { bar: 0.2, line: 0.3, radar: 0.2, scatter: 0 }[CT] || 0.2;

    const PALETTE = [
      ['Sky', '#0ea5e9'], ['Emerald', '#10b981'], ['Amber', '#f59e0b'],
      ['Violet', '#8b5cf6'], ['Red', '#ef4444'], ['Blue', '#3b82f6'],
      ['Green', '#22c55e'], ['Yellow', '#eab308'], ['Pink', '#ec4899'],
      ['Cyan', '#06b6d4'], ['Orange', '#f97316'], ['Slate', '#94a3b8']
    ];

    let styleEl = document.getElementById('templater-chart-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'templater-chart-style';
      styleEl.textContent = '.templater-chart table { border-collapse: collapse; width: 100%; min-width: 460px; } '
        + '.templater-chart th, .templater-chart td { border: 1px solid var(--background-modifier-border); padding: 3px; text-align: left; } '
        + '.templater-chart th { background: var(--background-secondary); } '
        + '.templater-chart .tch-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--background-secondary); border: 1px solid transparent; color: var(--text-normal); border-radius: 4px; font-size: 13px; outline: none; } '
        + '.templater-chart .tch-input:hover { border-color: var(--background-modifier-border); } '
        + '.templater-chart .tch-input:focus { border-color: var(--interactive-accent); } '
        + '.templater-chart .tch-del { width: 20px; height: 20px; line-height: 1; padding: 0; border: none; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 13px; } '
        + '.templater-chart .tch-del:hover { color: var(--text-error); background: var(--background-modifier-hover); } '
        + '.templater-chart .tch-plus { font-size: 18px; color: var(--text-accent); } '
        + '.templater-chart .tch-corner { width: 70px; font-size: 12px; color: var(--text-muted); background: var(--background-secondary); } '
        + '.templater-chart .tch-addcol { width: 28px; text-align: center; } '
        + '.templater-chart .tch-seriescell { min-width: 120px; } '
        + '.templater-chart .tch-colorcell { width: 120px; } '
        + '.templater-chart .tch-color { width: 100%; box-sizing: border-box; padding: 5px; background: var(--background-secondary); border: 1px solid var(--background-modifier-border); color: var(--text-normal); border-radius: 4px; font-size: 13px; } '
        + '.templater-chart .tch-rowadd td { text-align: left; padding: 6px; } '
        + '.templater-chart .tch-scattercfg { display: flex; gap: 8px; align-items: center; } '
        + '.templater-chart .tch-scattertitle { flex: 1; }';
      document.head.appendChild(styleEl);
    }

    const lama = document.getElementById('templater-chart-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-chart-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '8px', padding: '16px',
      width: '760px', maxWidth: '92vw', maxHeight: '80vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Buat Chart ' + chartType;
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'templater-chart';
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
      b.className = 'tch-del' + (extra ? ' ' + extra : '');
      return b;
    }

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px'
    });

    const footLeft = document.createElement('div');
    footLeft.className = 'tch-scattercfg';
    Object.assign(footLeft.style, { flex: '1' });
    const footRight = document.createElement('div');
    Object.assign(footRight.style, { display: 'flex', gap: '8px' });

    const cancelBtn = makeBtn('Batal');
    const okBtn = makeBtn('Buat Chart', 'primary');
    footRight.append(cancelBtn, okBtn);

    let scatterTitleInput = null;
    let scatterColorSel = null;
    if (SCATTER) {
      scatterTitleInput = document.createElement('input');
      scatterTitleInput.className = 'tch-input tch-scattertitle';
      scatterTitleInput.placeholder = 'Judul series (mis. Order per Jam)';
      scatterTitleInput.dataset.scatterTitle = '';
      const sel = document.createElement('select');
      sel.className = 'tch-color';
      sel.dataset.scatterColor = '';
      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.textContent = '(Default)';
      sel.appendChild(opt0);
      PALETTE.forEach(([name, hex]) => {
        const opt = document.createElement('option');
        opt.value = hex;
        opt.textContent = name;
        sel.appendChild(opt);
      });
      scatterColorSel = sel;
      footLeft.append(scatterTitleInput, sel);
    }

    foot.append(footLeft, footRight);
    box.appendChild(foot);

    function render() {
      table.innerHTML = '';
      const colCount = headers.length;

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      const corner = document.createElement('th');
      corner.className = 'tch-corner';
      headRow.appendChild(corner);

      if (SCATTER) {
        headers.forEach((h, j) => {
          const th = document.createElement('th');
          th.textContent = h;
          Object.assign(th.style, { minWidth: '120px', fontWeight: '600' });
          headRow.appendChild(th);
        });
      } else {
        headers.forEach((h, j) => {
          const th = document.createElement('th');
          Object.assign(th.style, { position: 'relative', minWidth: '96px' });
          const input = document.createElement('input');
          input.className = 'tch-input';
          input.value = h;
          input.placeholder = 'Label ' + (j + 1);
          input.dataset.label = String(j);
          Object.assign(input.style, { paddingRight: '24px' });
          const del = makeIconBtn('×', 'Hapus label ' + (j + 1));
          Object.assign(del.style, { position: 'absolute', top: '4px', right: '4px' });
          del.addEventListener('click', () => removeLabel(j));
          th.appendChild(input);
          th.appendChild(del);
          headRow.appendChild(th);
        });

        const plusTh = document.createElement('th');
        plusTh.className = 'tch-addcol';
        const plusCol = makeIconBtn('+', 'Tambah kolom di kanan', 'tch-plus');
        plusCol.addEventListener('click', addLabel);
        plusTh.appendChild(plusCol);
        headRow.appendChild(plusTh);
      }

      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');

      if (SCATTER) {
        rows.forEach((row, i) => {
          const tr = document.createElement('tr');
          const tdDel = document.createElement('td');
          tdDel.className = 'tch-corner';
          Object.assign(tdDel.style, { textAlign: 'center' });
          const delRow = makeIconBtn('×', 'Hapus titik ' + (i + 1));
          delRow.addEventListener('click', () => removeRow(i));
          tdDel.appendChild(delRow);
          tr.appendChild(tdDel);

          const tdX = document.createElement('td');
          const inX = document.createElement('input');
          inX.className = 'tch-input';
          inX.value = row.x;
          inX.placeholder = 'x';
          inX.dataset.px = String(i);
          tdX.appendChild(inX);
          tr.appendChild(tdX);

          const tdY = document.createElement('td');
          const inY = document.createElement('input');
          inY.className = 'tch-input';
          inY.value = row.y;
          inY.placeholder = 'y';
          inY.dataset.py = String(i);
          tdY.appendChild(inY);
          tr.appendChild(tdY);

          tbody.appendChild(tr);
        });

        const trAdd = document.createElement('tr');
        trAdd.className = 'tch-rowadd';
        const tdAdd = document.createElement('td');
        tdAdd.colSpan = 3;
        const addRowBtn = makeBtn('+ Tambah titik');
        addRowBtn.addEventListener('click', addRow);
        tdAdd.appendChild(addRowBtn);
        trAdd.appendChild(tdAdd);
        tbody.appendChild(trAdd);
      } else if (SINGLE) {
        const trColor = document.createElement('tr');
        const tdColorLabel = document.createElement('td');
        tdColorLabel.className = 'tch-corner';
        tdColorLabel.textContent = 'Warna';
        trColor.appendChild(tdColorLabel);
        headers.forEach((h, j) => {
          const td = document.createElement('td');
          const sel = document.createElement('select');
          sel.className = 'tch-color';
          sel.dataset.color = String(j);
          const opt0 = document.createElement('option');
          opt0.value = '';
          opt0.textContent = '(Default)';
          sel.appendChild(opt0);
          PALETTE.forEach(([name, hex]) => {
            const opt = document.createElement('option');
            opt.value = hex;
            opt.textContent = name;
            sel.appendChild(opt);
          });
          sel.value = singleColors[j];
          td.appendChild(sel);
          trColor.appendChild(td);
        });
        tbody.appendChild(trColor);

        const trVal = document.createElement('tr');
        const tdValLabel = document.createElement('td');
        tdValLabel.className = 'tch-corner';
        tdValLabel.textContent = 'Data';
        trVal.appendChild(tdValLabel);
        headers.forEach((h, j) => {
          const td = document.createElement('td');
          const input = document.createElement('input');
          input.className = 'tch-input';
          input.value = singleVals[j];
          input.placeholder = '...';
          input.dataset.value = String(j);
          td.appendChild(input);
          trVal.appendChild(td);
        });
        tbody.appendChild(trVal);
      } else {
        rows.forEach((row, i) => {
          const tr = document.createElement('tr');

          const tdTitle = document.createElement('td');
          tdTitle.className = 'tch-seriescell';
          const titleInput = document.createElement('input');
          titleInput.className = 'tch-input';
          titleInput.value = row.title;
          titleInput.placeholder = 'Nama series ' + (i + 1);
          titleInput.dataset.series = String(i);
          tdTitle.appendChild(titleInput);
          tr.appendChild(tdTitle);

          row.data.forEach((val, j) => {
            const td = document.createElement('td');
            const input = document.createElement('input');
            input.className = 'tch-input';
            input.value = val;
            input.placeholder = '...';
            input.dataset.row = String(i);
            input.dataset.col = String(j);
            td.appendChild(input);
            tr.appendChild(td);
          });

          const tdColor = document.createElement('td');
          tdColor.className = 'tch-colorcell';
          const sel = document.createElement('select');
          sel.className = 'tch-color';
          sel.dataset.color = String(i);
          const opt0 = document.createElement('option');
          opt0.value = '';
          opt0.textContent = '(Default)';
          sel.appendChild(opt0);
          PALETTE.forEach(([name, hex]) => {
            const opt = document.createElement('option');
            opt.value = hex;
            opt.textContent = name;
            sel.appendChild(opt);
          });
          sel.value = row.color;
          const delRow = makeIconBtn('×', 'Hapus series ' + (i + 1));
          Object.assign(delRow.style, { marginLeft: '4px' });
          delRow.addEventListener('click', () => removeRow(i));
          tdColor.appendChild(sel);
          tdColor.appendChild(delRow);
          tr.appendChild(tdColor);

          tbody.appendChild(tr);
        });

        const trAdd = document.createElement('tr');
        trAdd.className = 'tch-rowadd';
        const tdAdd = document.createElement('td');
        tdAdd.colSpan = colCount + 3;
        const addRowBtn = makeBtn('+ Tambah series');
        addRowBtn.addEventListener('click', addRow);
        tdAdd.appendChild(addRowBtn);
        trAdd.appendChild(tdAdd);
        tbody.appendChild(trAdd);
      }

      table.appendChild(tbody);
    }

    function focusLabel(j) {
      const el = table.querySelector('input[data-label="' + j + '"]');
      if (el) { el.focus(); el.select(); }
    }

    function focusCell(i, j) {
      const el = table.querySelector('tbody tr:nth-child(' + (i + 1) + ') input[data-col="' + j + '"]');
      if (el) { el.focus(); el.select(); }
    }

    function focusValue(j) {
      const el = table.querySelector('input[data-value="' + j + '"]');
      if (el) { el.focus(); el.select(); }
    }

    function focusPoint(i, axis) {
      const el = SCATTER
        ? table.querySelector('input[data-p' + axis + '="' + i + '"]')
        : null;
      if (el) { el.focus(); el.select(); }
    }

    function addLabel() {
      headers.push('');
      if (SINGLE) {
        singleColors.push('');
        singleVals.push('');
      } else {
        rows.forEach(r => r.data.push(''));
      }
      render();
      focusLabel(headers.length - 1);
    }

    function removeLabel(j) {
      if (headers.length <= 1) return;
      headers.splice(j, 1);
      if (SINGLE) {
        singleColors.splice(j, 1);
        singleVals.splice(j, 1);
      } else {
        rows.forEach(r => r.data.splice(j, 1));
      }
      render();
    }

    function addRow() {
      if (SCATTER) {
        rows.push({ x: '', y: '' });
        render();
        focusPoint(rows.length - 1, 'x');
        return;
      }
      rows.push({ title: '', data: headers.map(() => ''), color: '' });
      render();
      focusCell(rows.length - 1, 0);
    }

    function removeRow(i) {
      if (rows.length <= 1) return;
      rows.splice(i, 1);
      render();
    }

    function submit() {
      if (SCATTER) {
        const pts = [];
        rows.forEach(r => {
          const x = Number(String(r.x).replace(',', '.'));
          const y = Number(String(r.y).replace(',', '.'));
          if (Number.isFinite(x) && Number.isFinite(y)) pts.push({ x, y });
        });
        if (!pts.length) {
          okBtn.textContent = 'Isi minimal 1 titik x, y';
          setTimeout(() => { okBtn.textContent = 'Buat Chart'; }, 1500);
          return;
        }
        const st = (scatterTitle || '').trim() || 'Series';
        let md = '```chart' + NL + 'type: scatter' + NL
          + 'series:' + NL + '  - title: ' + st + NL + '    data:' + NL;
        pts.forEach(p => {
          md += '      - x: ' + p.x + NL + '        y: ' + p.y + NL;
        });
        if (scatterColor) md += '    color: "' + scatterColor + '"' + NL;
        md += 'tension: 0' + NL + 'width: 80%' + NL + 'labelColors: false' + NL
          + 'fill: false' + NL + 'beginAtZero: true' + NL + 'bestFit: false' + NL + '```';
        close(md);
        return;
      }

      if (SINGLE) {
        const lab = [];
        table.querySelectorAll('input[data-label]').forEach(el => lab.push(el.value.trim()));
        const col = [];
        table.querySelectorAll('select[data-color]').forEach(el => col.push(el.value));
        const val = [];
        table.querySelectorAll('input[data-value]').forEach(el => val.push(el.value));

        const items = lab.map((l, i) => ({ l, c: col[i] || '', v: val[i] }));
        const valid = items.filter(it => it.l || String(it.v).trim() !== '');
        if (!valid.length) {
          okBtn.textContent = 'Isi minimal 1 label / data';
          setTimeout(() => { okBtn.textContent = 'Buat Chart'; }, 1500);
          return;
        }
        const labArr = valid.map((it, i) => it.l || 'Item ' + (i + 1));
        const valArr = valid.map(it => {
          const n = Number(String(it.v).replace(',', '.'));
          return Number.isFinite(n) ? n : 0;
        });
        const colArr = valid.map(it => it.c);

        let md = '```chart' + NL + 'type: ' + chartType + NL
          + 'labels: [' + labArr.join(', ') + ']' + NL
          + 'series:' + NL + '  - data: [' + valArr.join(', ') + ']';
        if (colArr.some(c => c)) md += NL + '    color: ["' + colArr.join('", "') + '"]';
        md += NL + 'width: 80%' + NL + 'labelColors: false' + NL + '```';
        close(md);
        return;
      }

      const hs = [];
      table.querySelectorAll('input[data-label]').forEach(el => hs.push(el.value.trim()));
      const rs = [];
      table.querySelectorAll('tbody tr:not(.tch-rowadd)').forEach(tr => {
        const t = (tr.querySelector('input[data-series]') || {}).value || '';
        const vals = [];
        tr.querySelectorAll('input[data-row]').forEach(el => vals.push(el.value));
        const c = (tr.querySelector('select[data-color]') || {}).value || '';
        rs.push({ title: t.trim(), data: vals, color: c });
      });

      const nonEmpty = rs.filter(r => r.title || r.data.some(v => String(v).trim() !== ''));
      if (!hs.length && !nonEmpty.length) {
        okBtn.textContent = 'Isi minimal 1 label / series';
        setTimeout(() => { okBtn.textContent = 'Buat Chart'; }, 1500);
        return;
      }
      if (!hs.length) hs.push('Kategori');

      const seriesLines = nonEmpty.map(r => {
        let line = '  - title: ' + r.title;
        const nums = r.data.map(v => {
          const n = Number(String(v).replace(',', '.'));
          return Number.isFinite(n) ? n : 0;
        });
        line += NL + '    data: [' + nums.join(', ') + ']';
        if (r.color) line += NL + '    color: "' + r.color + '"';
        return line;
      });

      let md = '```chart' + NL + 'type: ' + chartType + NL
        + 'labels: [' + hs.join(', ') + ']' + NL
        + 'series:' + NL + seriesLines.join(NL) + NL
        + 'tension: ' + TENSION + NL + 'width: 80%' + NL + 'labelColors: false' + NL
        + 'fill: false' + NL + 'beginAtZero: true' + NL + 'bestFit: false' + NL
        + 'bestFitTitle: undefined' + NL + 'bestFitNumber: 0' + NL + '```';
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
      if (el.matches('input[data-label]')) {
        headers[+el.dataset.label] = el.value;
      } else if (el.matches('input[data-series]')) {
        rows[+el.dataset.series].title = el.value;
      } else if (el.matches('input[data-row]')) {
        rows[+el.dataset.row].data[+el.dataset.col] = el.value;
      } else if (el.matches('input[data-value]')) {
        singleVals[+el.dataset.value] = el.value;
      } else if (el.matches('select[data-color]')) {
        if (SINGLE) singleColors[+el.dataset.color] = el.value;
        else rows[+el.dataset.color].color = el.value;
      } else if (el.matches('input[data-px]')) {
        rows[+el.dataset.px].x = el.value;
      } else if (el.matches('input[data-py]')) {
        rows[+el.dataset.py].y = el.value;
      } else if (el.matches('input[data-scatter-title]')) {
        scatterTitle = el.value;
      } else if (el.matches('select[data-scatter-color]')) {
        scatterColor = el.value;
      }
    });

    box.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.shiftKey) return;
      if (SCATTER && e.target.matches('input[data-px]')) {
        e.preventDefault();
        focusPoint(+e.target.dataset.px, 'y');
      } else if (SCATTER && e.target.matches('input[data-py]')) {
        e.preventDefault();
        const i = +e.target.dataset.py;
        if (i === rows.length - 1) addRow();
        else focusPoint(i + 1, 'x');
      } else if (e.target.matches('input[data-row]')) {
        e.preventDefault();
        const i = +e.target.dataset.row;
        const j = +e.target.dataset.col;
        if (i === rows.length - 1) addRow();
        else focusCell(i + 1, j);
      } else if (e.target.matches('input[data-value]')) {
        e.preventDefault();
        const j = +e.target.dataset.value;
        if (j === headers.length - 1) addLabel();
        else focusValue(j + 1);
      }
    });

    cancelBtn.addEventListener('click', () => close(null));
    okBtn.addEventListener('click', submit);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render();
    if (SCATTER) focusPoint(0, 'x');
    else if (SINGLE) focusValue(0);
    else focusCell(0, 0);
  });
};
