module.exports = async (tp) => {
  const vault = tp.app.vault;
  const SNIPPET = '.obsidian/snippets/folder-icon.css';
  const ICON_MAP = 'public/icon-map.json';
  const NL = String.fromCharCode(10);

  const ICON_DIR = 'public/icons';

  async function loadIconList() {
    const folder = vault.getFolderByPath('public/icons');
    if (!folder) return [];
    const icons = [];
    for (const f of folder.children) {
      if (f.extension === 'svg') {
        try {
          const raw = await vault.adapter.read(f.path);
          const m = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
          if (m) icons.push({ name: f.basename, markup: m[1].trim() });
        } catch (e) {}
      }
    }
    return icons;
  }

    let publicIcons = null;

    async function ensureIconsLoaded() {
      if (!publicIcons) publicIcons = await loadIconList();
      return publicIcons;
    }

  const FOLDER_ICONS = {
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  };

  const FILE_ICONS = {
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    pen: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    table: '<path d="M12 3v18"/><path d="M3 12h18"/><rect width="18" height="18" x="3" y="3" rx="2"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 13v4"/><path d="M11 9v8"/><path d="M15 5v12"/><path d="M19 9v8"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    note: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5Z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };

  

  const COLORS = ['#d97757', '#5e9be1', '#46ac79', '#ffc21f', '#b278f2', '#d07a40', '#d23838', '#e0607f', '#23a7a0', '#6b7280', '#000000', '#ffffff'];

  function escAttr(s) {
    return s.split('"').join('\\"');
  }

  function svgMarkup(inner) {
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner.replace(/"/g, "'") + "</svg>";
  }

  function makeBlock(kind, path, inner, color) {
    const lines = [];
    const icKey = kind === 'folder' ? 'folder' : 'file';
    lines.push('.nav-' + kind + '-title[data-path="' + escAttr(path) + '"] {');
    lines.push("  --" + icKey + "-icon: url(\"data:image/svg+xml," + svgMarkup(inner) + "\");");
    if (kind === 'folder' && color) lines.push('  color: ' + color + ';');
    lines.push('}');
    return lines;
  }

  async function readCss() {
    try {
      const raw = await vault.adapter.read(SNIPPET);
      return { text: raw.replace(/\r\n/g, NL), crlf: raw.includes('\r\n') };
    } catch (e) {
      return { text: '', crlf: false };
    }
  }

  async function readMap() {
    try {
      const raw = await vault.adapter.read(ICON_MAP);
      return JSON.parse(raw);
    } catch (e) {
      return {};
    }
  }

  async function writeMap(map) {
    await vault.adapter.write(ICON_MAP, JSON.stringify(map, null, 2) + NL);
  }

  async function setMapEntry(key, value) {
    const map = await readMap();
    if (value === null) delete map[key];
    else map[key] = value;
    await writeMap(map);
  }

  async function writeCss(text, crlf) {
    const out = crlf ? text.split(NL).join('\r\n') : text;
    await vault.adapter.write(SNIPPET, out);
  }

  function findBlock(lines, kind, path) {
    const sel = '.nav-' + kind + '-title[data-path="' + escAttr(path) + '"]';
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith(sel)) {
        let j = i;
        while (j < lines.length && lines[j].trim() !== '}') j++;
        if (j < lines.length) return { start: i, end: j };
      }
    }
    return null;
  }

  function extractExisting(lines, kind, path) {
    const blk = findBlock(lines, kind, path);
    if (!blk) return null;
    let inner = '';
    let color = '';
    for (let i = blk.start; i <= blk.end; i++) {
      const l = lines[i];
      const mIcon = l.match(/svg\+xml,(?:<svg[^>]*>)?([\s\S]*?)<\/svg>/);
      if (mIcon) inner = mIcon[1];
      const mColor = l.match(/color:\s*(#[0-9a-fA-F]{3,8});/);
      if (mColor) color = mColor[1];
    }
    return { inner: inner || '', color: color || '' };
  }

  const EXCLUDED_DIRS = ['node_modules', 'Templates', 'Scripts', '.vitepress'];
  function collectFolders(dir) {
    const out = [];
    for (const child of dir.children) {
      if (child.children) {
        const name = child.name;
        if (name.startsWith('.') || EXCLUDED_DIRS.includes(name)) continue;
        out.push(child.path);
        out.push(...collectFolders(child));
      }
    }
    return out;
  }

  function collectFiles() {
    return vault.getFiles()
      .filter(f => f.extension === 'md')
      .filter(f => !f.path.split('/').some(s => s.startsWith('.') || EXCLUDED_DIRS.includes(s)))
      .map(f => f.path)
      .sort();
  }

  return new Promise((resolve) => {
    let kind = 'folder';
    let folderPath = '';
    let filePath = '';
    let pickedIcon = FOLDER_ICONS.folder;
    let pickedIconName = 'folder';
    let pickedColor = '#d97757';

    const lama = document.getElementById('templater-icon-modal');
    if (lama) lama.remove();

    const overlay = document.createElement('div');
    overlay.id = 'templater-icon-modal';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '1000',
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    });

    const box = document.createElement('div');
    Object.assign(box.style, {
      background: 'var(--background-primary)', color: 'var(--text-normal)',
      borderRadius: '8px', padding: '16px',
      width: '640px', maxWidth: '92vw', maxHeight: '82vh',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    });
    box.addEventListener('mousedown', e => e.stopPropagation());

    const title = document.createElement('div');
    title.textContent = 'Kelola Ikon';
    Object.assign(title.style, { fontSize: '15px', fontWeight: '600', marginBottom: '12px' });
    box.appendChild(title);

    const tabs = document.createElement('div');
    Object.assign(tabs.style, { display: 'flex', gap: '6px', marginBottom: '10px' });
    const tabF = document.createElement('button');
    const tabFile = document.createElement('button');
    tabF.type = 'button'; tabFile.type = 'button';
    tabF.textContent = 'Folder';
    tabFile.textContent = 'File';
    for (const b of [tabF, tabFile]) {
      Object.assign(b.style, {
        padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
        border: '1px solid var(--background-modifier-border)',
        background: 'var(--background-secondary)', color: 'var(--text-normal)'
      });
    }
    tabs.append(tabF, tabFile);
    box.appendChild(tabs);

    const selRow = document.createElement('div');
    Object.assign(selRow.style, { marginBottom: '10px' });
    const selLabel = document.createElement('label');
    selLabel.textContent = 'Target: ';
    Object.assign(selLabel.style, { fontSize: '13px', marginRight: '6px' });
    const select = document.createElement('select');
    Object.assign(select.style, {
      width: '100%', padding: '6px', borderRadius: '6px', fontSize: '13px',
      background: 'var(--background-secondary)', color: 'var(--text-normal)',
      border: '1px solid var(--background-modifier-border)'
    });
    selRow.append(selLabel, select);
    box.appendChild(selRow);

    const iconLabel = document.createElement('div');
    iconLabel.textContent = 'Pilih Ikon:';
    Object.assign(iconLabel.style, { fontSize: '13px', marginBottom: '6px', fontWeight: '500' });
    box.appendChild(iconLabel);

    const iconGrid = document.createElement('div');
    Object.assign(iconGrid.style, {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))',
      gap: '6px', overflow: 'auto', maxHeight: '28vh',
      border: '1px solid var(--background-modifier-border)', borderRadius: '6px', padding: '8px'
    });
    box.appendChild(iconGrid);

    const colorWrap = document.createElement('div');
    colorWrap.style.display = 'none';
    const colorLabel = document.createElement('div');
    colorLabel.textContent = 'Warna Folder:';
    Object.assign(colorLabel.style, { fontSize: '13px', marginBottom: '6px', fontWeight: '500' });
    const colorRow = document.createElement('div');
    Object.assign(colorRow.style, { display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' });
    colorWrap.append(colorLabel, colorRow);
    box.appendChild(colorWrap);

    const foot = document.createElement('div');
    Object.assign(foot.style, {
      display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end'
    });
    const removeBtn = document.createElement('button');
    const cancelBtn = document.createElement('button');
    const saveBtn = document.createElement('button');
    removeBtn.type = 'button'; cancelBtn.type = 'button'; saveBtn.type = 'button';
    removeBtn.textContent = 'Hapus Ikon';
    cancelBtn.textContent = 'Batal';
    saveBtn.textContent = 'Simpan';
    for (const b of [removeBtn, cancelBtn]) {
      Object.assign(b.style, {
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
        border: '1px solid var(--background-modifier-border)',
        background: 'var(--background-secondary)', color: 'var(--text-normal)'
      });
    }
    Object.assign(saveBtn.style, {
      padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
      border: '1px solid var(--interactive-accent)',
      background: 'var(--interactive-accent)', color: 'var(--text-on-accent)'
    });
    foot.append(removeBtn, cancelBtn, saveBtn);
    box.appendChild(foot);

    function renderIcons() {
      iconGrid.innerHTML = '';
      let items;
      if (publicIcons && publicIcons.length) {
        items = publicIcons;
      } else {
        const src = kind === 'folder' ? FOLDER_ICONS : FILE_ICONS;
        items = Object.entries(src).map(([name, markup]) => ({ name, markup }));
      }
      for (const ic of items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.title = ic.name;
        btn.setAttribute('data-iconname', ic.name);
        Object.assign(btn.style, {
          width: '44px', height: '44px', padding: '6px', cursor: 'pointer',
          borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '2px solid transparent',
          background: 'var(--background-secondary)'
        });
        btn.innerHTML = svgMarkup(ic.markup);
        if (ic.markup === pickedIcon) btn.style.borderColor = 'var(--interactive-accent)';
        btn.addEventListener('click', () => {
          pickedIcon = ic.markup;
          pickedIconName = ic.name;
          renderIcons();
        });
        iconGrid.appendChild(btn);
      }
    }

    function renderColors() {
      colorRow.innerHTML = '';
      const custom = document.createElement('input');
      custom.type = 'color';
      custom.value = /^#[0-9a-fA-F]{6}$/.test(pickedColor) ? pickedColor : '#d97757';
      Object.assign(custom.style, {
        width: '36px', height: '30px', padding: '0', cursor: 'pointer',
        border: '1px solid var(--background-modifier-border)', borderRadius: '6px',
        background: 'transparent'
      });
      custom.addEventListener('input', () => { pickedColor = custom.value; renderColors(); });
      colorRow.appendChild(custom);

      const hexInput = document.createElement('input');
      hexInput.type = 'text';
      hexInput.value = pickedColor;
      Object.assign(hexInput.style, {
        width: '90px', padding: '5px 6px', borderRadius: '6px', fontSize: '13px',
        background: 'var(--background-secondary)', color: 'var(--text-normal)',
        border: '1px solid var(--background-modifier-border)'
      });
      hexInput.addEventListener('input', () => {
        const v = hexInput.value.trim();
        if (/^#[0-9a-fA-F]{3,8}$/.test(v)) pickedColor = v;
      });
      colorRow.appendChild(hexInput);

      for (const c of COLORS) {
        const sw = document.createElement('button');
        sw.type = 'button';
        Object.assign(sw.style, {
          width: '28px', height: '28px', cursor: 'pointer', borderRadius: '6px', padding: '0',
          border: '2px solid ' + (c === pickedColor ? 'var(--interactive-accent)' : 'var(--background-modifier-border)'),
          background: c
        });
        sw.addEventListener('click', () => { pickedColor = c; renderColors(); });
        colorRow.appendChild(sw);
      }
    }

    function populateSelect() {
      select.innerHTML = '';
      if (kind === 'folder') {
        const folders = collectFolders(vault.getRoot());
        if (!folders.length) {
          const opt = document.createElement('option');
          opt.textContent = '(tidak ada folder)';
          opt.value = '';
          select.appendChild(opt);
          return;
        }
        folderPath = folders.includes(folderPath) ? folderPath : folders[0];
        for (const p of folders) {
          const opt = document.createElement('option');
          opt.value = p;
          opt.textContent = p;
          if (p === folderPath) opt.selected = true;
          select.appendChild(opt);
        }
      } else {
        const files = collectFiles();
        if (!files.length) {
          const opt = document.createElement('option');
          opt.textContent = '(tidak ada file)';
          opt.value = '';
          select.appendChild(opt);
          return;
        }
        filePath = files.includes(filePath) ? filePath : files[0];
        for (const p of files) {
          const opt = document.createElement('option');
          opt.value = p;
          opt.textContent = p;
          if (p === filePath) opt.selected = true;
          select.appendChild(opt);
        }
      }
    }

    function loadExisting() {
      const target = kind === 'folder' ? folderPath : filePath;
      if (!target) return;
      readCss().then(({ text }) => {
        const ext = extractExisting(text.split(NL), kind, target);
        if (ext) {
          pickedIcon = ext.inner || (kind === 'folder' ? FOLDER_ICONS.folder : FILE_ICONS.file);
          pickedColor = ext.color || '#d97757';
          readMap().then(m => { if (m[target] && m[target].icon) pickedIconName = m[target].icon; });
        } else {
          pickedIcon = kind === 'folder' ? FOLDER_ICONS.folder : FILE_ICONS.file;
          pickedColor = '#d97757';
        }
        renderIcons();
        renderColors();
      });
    }

    function setTab(k) {
      kind = k;
      tabF.style.background = k === 'folder' ? 'var(--interactive-accent)' : 'var(--background-secondary)';
      tabF.style.color = k === 'folder' ? 'var(--text-on-accent)' : 'var(--text-normal)';
      tabFile.style.background = k === 'file' ? 'var(--interactive-accent)' : 'var(--background-secondary)';
      tabFile.style.color = k === 'file' ? 'var(--text-on-accent)' : 'var(--text-normal)';
      colorWrap.style.display = k === 'folder' ? 'block' : 'none';
      populateSelect();
      ensureIconsLoaded().then(() => {
        loadExisting();
      });
    }

    function save() {
      const target = kind === 'folder' ? folderPath : filePath;
      if (!target) {
        saveBtn.textContent = 'Pilih target dulu';
        setTimeout(() => { saveBtn.textContent = 'Simpan'; }, 1500);
        return;
      }
      readCss().then(async ({ text, crlf }) => {
        const lines = text ? text.split(NL) : [];
        const blk = findBlock(lines, kind, target);
        const block = makeBlock(kind, target, pickedIcon, pickedColor);
        if (blk) {
          lines.splice(blk.start, blk.end - blk.start + 1, ...block);
        } else {
          if (lines.length && lines[lines.length - 1].trim() !== '') lines.push('');
          lines.push(...block);
          lines.push('');
        }
        await writeCss(lines.join(NL), crlf);
        await setMapEntry(target, { kind, icon: pickedIconName || null, inner: pickedIcon, color: kind === 'folder' ? pickedColor : null });
        new Notice('Ikon ' + kind + ' ' + target + ' disimpan. Reload Obsidian agar snippet aktif.');
        close(null);
      });
    }

    function remove() {
      const target = kind === 'folder' ? folderPath : filePath;
      if (!target) return;
      readCss().then(async ({ text, crlf }) => {
        const lines = text ? text.split(NL) : [];
        const blk = findBlock(lines, kind, target);
        if (blk) {
          lines.splice(blk.start, blk.end - blk.start + 1);
          await writeCss(lines.join(NL), crlf);
          await setMapEntry(target, null);
          new Notice('Aturan ikon ' + kind + ' ' + target + ' dihapus.');
        close(null);
        } else {
          new Notice('Tidak ada aturan untuk ' + target + '.');
        close(null);
        }
      });
    }

    function close(result) {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    select.addEventListener('change', () => {
      if (kind === 'folder') folderPath = select.value; else filePath = select.value;
      loadExisting();
    });

    tabF.addEventListener('click', () => setTab('folder'));
    tabFile.addEventListener('click', () => setTab('file'));
    removeBtn.addEventListener('click', remove);
    cancelBtn.addEventListener('click', () => close(null));
    saveBtn.addEventListener('click', save);
    overlay.addEventListener('mousedown', () => close(null));
    document.addEventListener('keydown', onKey);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    setTab('folder');
  });
};
