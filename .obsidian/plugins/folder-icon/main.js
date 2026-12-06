const { Plugin, Notice, Modal } = require('obsidian');

const SNIPPET = '.obsidian/snippets/folder-icon.css';
const ICON_MAP_FILE = 'public/icon-map.json';
const ICON_DIR = 'public/icons';

const EXCLUDED_DIRS = ['node_modules', 'Templates', 'Scripts', '.vitepress'];

const NL = String.fromCharCode(10);
const CR = String.fromCharCode(13);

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
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'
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
  check: '<path d="M20 6 9 17l-5-5"/>'
};

const COLORS = ['#d97757', '#5e9be1', '#46ac79', '#ffc21f', '#b278f2', '#d07a40', '#d23838', '#e0607f', '#23a7a0', '#6b7280', '#000000', '#ffffff'];

const TEMPLATE_SVG_INNER = '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
const IMAGES_SVG_INNER = '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>';

function normalizeInner(inner) {
  return String(inner).replace(/\s+</g, '<').replace(/>\s+/g, '>').trim();
}

function isFolderLike(f) {
  if (typeof f.isFolder === 'function') return f.isFolder();
  return Array.isArray(f.children);
}

function escAttr(s) { return s.split('"').join('\\"'); }

function svgMarkup(inner) {
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner.replace(/"/g, "'") + "</svg>";
}

function makeBlock(kind, path, inner, color) {
  inner = normalizeInner(inner);
  const icKey = kind === 'folder' ? 'folder' : 'file';
  const lines = [];
  lines.push('.nav-' + kind + '-title[data-path="' + escAttr(path) + '"] {');
  lines.push('  --' + icKey + '-icon: url("data:image/svg+xml,' + svgMarkup(inner) + '");');
  if (kind === 'folder' && color) lines.push('  color: ' + color + ';');
  lines.push('}');
  return lines;
}

function baseBlock(kind) {
  const icKey = kind === 'folder' ? 'folder' : 'file';
  return [
    '.nav-' + kind + '-title-content {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 6px;',
    '}',
    '.nav-' + kind + '-title-content::before {',
    "  content: '';",
    '  width: 16px;',
    '  height: 16px;',
    '  flex-shrink: 0;',
    '  background-color: currentColor;',
    '  -webkit-mask: var(--' + icKey + '-icon) no-repeat center / contain;',
    '  mask: var(--' + icKey + '-icon) no-repeat center / contain;',
    '}'
  ];
}

async function generateCss(map, vault) {
  const lines = [];
  lines.push('/* Folder icons from VitePress public/icons */');

  const pub = {};
  const iconFolder = vault.getFolderByPath(ICON_DIR);
  if (iconFolder) {
    for (const f of iconFolder.children) {
      if (f.extension !== 'svg') continue;
      try {
        const raw = await vault.adapter.read(f.path);
        const m = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
        if (m) pub[f.basename] = normalizeInner(m[1]);
      } catch (e) {}
    }
  }

  const FOLDER_FALLBACK = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
  const FILE_FALLBACK = '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>';

  const FOLDER_DEFAULT_COLORS = {
    'fb': '#d97757',
    'fb/beverage': '#5e9be1',
    'fb/food': '#46ac79',
    'fb/meals': '#ffc21f',
    'section': '#b278f2',
    'section/banquet': '#d07a40',
    'section/bar': '#d23838',
    'section/restaurant': '#5e9be1'
  };

  const seenF = new Set();
  seenF.add('Templates');
  seenF.add('images');
  for (const key of Object.keys(map).sort()) {
    const e = map[key];
    if (e && e.kind === 'folder') {
      seenF.add(key);
      lines.push(...makeBlock('folder', key, e.inner || FOLDER_FALLBACK, e.color || ''));
    }
  }
  for (const p of collectFolders(vault.getRoot()).sort()) {
    if (seenF.has(p)) continue;
    const name = p.split('/').pop();
    const inner = pub[name] || FOLDER_FALLBACK;
    const color = FOLDER_DEFAULT_COLORS[p] || '';
    lines.push(...makeBlock('folder', p, inner, color));
  }
  lines.push('.nav-folder-title[data-path="Templates"] {');
  lines.push('  --folder-icon: url("data:image/svg+xml,' + svgMarkup(TEMPLATE_SVG_INNER) + '");');
  lines.push('  color: #23a7a0;');
  lines.push('}');
  lines.push('.nav-folder-title[data-path="images"] {');
  lines.push('  --folder-icon: url("data:image/svg+xml,' + svgMarkup(IMAGES_SVG_INNER) + '");');
  lines.push('  color: #e0607f;');
  lines.push('}');
  lines.push(...baseBlock('folder'));
  lines.push('');
  lines.push('/* File icons from VitePress public/icons */');

  const seenFile = new Set();
  for (const key of Object.keys(map).sort()) {
    const e = map[key];
    if (e && e.kind === 'file') {
      seenFile.add(key);
      lines.push(...makeBlock('file', key, e.inner || FILE_FALLBACK, null));
    }
  }
  for (const p of collectFiles(vault).sort()) {
    if (p.startsWith('Templates/') || p.startsWith('images/')) continue;
    if (seenFile.has(p)) continue;
    const name = p.split('/').pop().replace(/\.md$/, '');
    const inner = pub[name] || FILE_FALLBACK;
    lines.push(...makeBlock('file', p, inner, null));
  }
  lines.push(...baseBlock('file'));
  lines.push('');
  lines.push('/* Generic template file icons */');
  lines.push('.nav-file-title[data-path^="Templates/"] {');
  lines.push('  --file-icon: url("data:image/svg+xml,' + svgMarkup(TEMPLATE_SVG_INNER) + '");');
  lines.push('}');
  lines.push('.nav-file-title[data-path^="images/"] {');
  lines.push('  --file-icon: url("data:image/svg+xml,' + svgMarkup(IMAGES_SVG_INNER) + '");');
  lines.push('}');
  return lines.join(NL);
}

function collectFolders(dir) {
  const out = [];
  for (const child of dir.children) {
    if (child.children) {
      if (child.name.startsWith('.') || EXCLUDED_DIRS.includes(child.name)) continue;
      out.push(child.path);
      out.push(...collectFolders(child));
    }
  }
  return out;
}

function collectFiles(vault) {
  return vault.getFiles()
    .filter(f => f.extension === 'md')
    .filter(f => !f.path.split('/').some(s => s.startsWith('.') || EXCLUDED_DIRS.includes(s)))
    .map(f => f.path)
    .sort();
}

module.exports = class FolderIconPlugin extends Plugin {
  async onload() {
    this.registerEvent(this.app.vault.on('create', () => this.scheduleRegen()));
    this.registerEvent(this.app.vault.on('rename', () => this.scheduleRegen()));
    this.registerEvent(this.app.vault.on('delete', () => this.scheduleRegen()));
    this.regenTimer = null;

    this.app.workspace.onLayoutReady(() => this.init());

    this.addCommand({
      id: 'open-icon-manager',
      name: 'Kelola ikon folder & file',
      callback: () => this.openManager()
    });

    this.registerEvent(this.app.workspace.on('file-menu', (menu, file) => {
      const isFolder = isFolderLike(file);
      menu.addItem((item) => {
        item.setTitle('Ganti Ikon...').setIcon('image').onClick(() => this.openQuickPicker(file, 'icon'));
      });
      if (isFolder) {
        menu.addItem((item) => {
          item.setTitle('Ganti Warna...').setIcon('palette').onClick(() => this.openQuickPicker(file, 'color'));
        });
      }
    }));
  }

  scheduleRegen() {
    if (this.regenTimer) clearTimeout(this.regenTimer);
    this.regenTimer = setTimeout(() => {
      this.regenTimer = null;
      this.regen().catch((e) => console.error('folder-icon regen error', e));
    }, 800);
  }

  async regen() {
    const map = await this.readMap();
    const pruned = await this.pruneMap(map);
    if (pruned) await this.writeMap(map);
    await this.writeCss(await generateCss(map, this.app.vault));
  }

  async pruneMap(map) {
    let changed = false;
    const validFiles = new Set(this.app.vault.getFiles().map((f) => f.path));
    const validFolders = new Set();
    (function walk(node) {
      if (!node.children) return;
      for (const c of node.children) {
        if (c.children) { validFolders.add(c.path); walk(c); }
      }
    })(this.app.vault.getRoot());
    for (const key of Object.keys(map)) {
      const e = map[key];
      if (!e) { delete map[key]; changed = true; continue; }
      if (e.kind === 'file' && !validFiles.has(key)) { delete map[key]; changed = true; }
      else if (e.kind === 'folder' && !validFolders.has(key)) { delete map[key]; changed = true; }
    }
    return changed;
  }

  async init() {
    const map = await this.readMap();
    const pruned = await this.pruneMap(map);
    if (pruned) await this.writeMap(map);
    await this.writeCss(await generateCss(map, this.app.vault));
  }

  async openManager() {
    const map = await this.readMap();
    const publicIcons = await this.loadPublicIcons();
    const modal = new IconManagerModal(this.app, {
      map,
      publicIcons,
      save: (target, entry) => this.saveEntry(target, entry),
      remove: target => this.removeEntry(target)
    });
    modal.open();
  }

  async openQuickPicker(file, mode) {
    const map = await this.readMap();
    const publicIcons = await this.loadPublicIcons();
    const qp = new IconQuickPicker(this.app, {
      file, mode, map, publicIcons,
      save: (target, entry) => this.saveEntry(target, entry),
      remove: (target) => this.removeEntry(target)
    });
    qp.open();
  }

  async readMap() {
    try { return JSON.parse(await this.app.vault.adapter.read(ICON_MAP_FILE)); }
    catch (e) { return {}; }
  }

  async writeMap(map) {
    await this.app.vault.adapter.write(ICON_MAP_FILE, JSON.stringify(map, null, 2) + NL);
  }

  async readCssText() {
    try { return await this.app.vault.adapter.read(SNIPPET); }
    catch (e) { return ''; }
  }

  async writeCss(text) {
    const cur = await this.readCssText();
    const crlf = cur.includes(CR + NL);
    await this.app.vault.adapter.write(SNIPPET, crlf ? text.split(NL).join(CR + NL) : text);
  }

  async saveEntry(target, entry) {
    entry.inner = normalizeInner(entry.inner);
    const map = await this.readMap();
    map[target] = entry;
    await this.writeMap(map);
    await this.writeCss(await generateCss(map, this.app.vault));
    new Notice('Ikon ' + entry.kind + ' disimpan: ' + target);
  }

  async removeEntry(target) {
    const map = await this.readMap();
    delete map[target];
    await this.writeMap(map);
    await this.writeCss(await generateCss(map, this.app.vault));
    new Notice('Ikon dihapus: ' + target);
  }

  async loadPublicIcons() {
    const folder = this.app.vault.getFolderByPath(ICON_DIR);
    if (!folder) return [];
    const icons = [];
    for (const f of folder.children) {
      if (f.extension === 'svg') {
        try {
          const raw = await this.app.vault.adapter.read(f.path);
          const m = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
          if (m) icons.push({ name: f.basename, markup: m[1].trim() });
        } catch (e) {}
      }
    }
    return icons;
  }
};

class IconManagerModal extends Modal {
  constructor(app, ctx) {
    super(app);
    this.ctx = ctx;
    this.kind = 'folder';
    this.folderPath = '';
    this.filePath = '';
    this.pickedIcon = FOLDER_ICONS.folder;
    this.pickedIconName = 'folder';
    this.pickedColor = '#d97757';
  }

  onOpen() {
    this.titleEl.setText('Kelola Ikon');
    this.contentEl.empty();
    this.root = this.contentEl.createDiv({ cls: 'im-root' });

    this.tabs = this.root.createDiv({ cls: 'im-tabs' });
    this.tabFolder = this.tabs.createEl('button', { text: 'Folder', cls: 'im-tab', attr: { type: 'button' } });
    this.tabFile = this.tabs.createEl('button', { text: 'File', cls: 'im-tab', attr: { type: 'button' } });
    this.tabFolder.addEventListener('click', () => this.setTab('folder'));
    this.tabFile.addEventListener('click', () => this.setTab('file'));

    const selField = this.root.createDiv({ cls: 'im-field' });
    selField.createEl('label', { text: 'Target' });
    this.select = selField.createEl('select', { cls: 'dropdown im-select' });
    this.select.addEventListener('change', () => {
      if (this.kind === 'folder') this.folderPath = this.select.value;
      else this.filePath = this.select.value;
      this.loadExisting();
    });

    const iconField = this.root.createDiv({ cls: 'im-field' });
    iconField.createEl('label', { text: 'Pilih Ikon' });
    this.grid = iconField.createDiv({ cls: 'im-grid' });

    this.colorWrap = this.root.createDiv({ cls: 'im-field' });
    this.colorWrap.createEl('label', { text: 'Warna Folder' });
    this.colors = this.colorWrap.createDiv({ cls: 'im-colors' });

    const foot = this.root.createDiv({ cls: 'im-foot' });
    const removeBtn = foot.createEl('button', { text: 'Hapus Ikon', cls: 'mod-warning' });
    const cancelBtn = foot.createEl('button', { text: 'Batal' });
    const saveBtn = foot.createEl('button', { text: 'Simpan', cls: 'mod-cta' });
    removeBtn.addEventListener('click', () => this.remove());
    cancelBtn.addEventListener('click', () => this.close());
    saveBtn.addEventListener('click', () => this.save());

    this.setTab('folder');
  }

  onClose() {}

  setTab(kind) {
    this.kind = kind;
    this.tabFolder.toggleClass('is-active', kind === 'folder');
    this.tabFile.toggleClass('is-active', kind === 'file');
    this.colorWrap.style.display = kind === 'folder' ? '' : 'none';
    this.populateSelect();
    this.loadExisting();
  }

  populateSelect() {
    this.select.empty();
    const items = this.kind === 'folder'
      ? collectFolders(this.app.vault.getRoot())
      : collectFiles(this.app.vault);
    if (!items.length) {
      this.select.createEl('option', { text: '(tidak ada target)', value: '' });
      return;
    }
    const cur = this.kind === 'folder' ? this.folderPath : this.filePath;
    const chosen = items.includes(cur) ? cur : items[0];
    if (this.kind === 'folder') this.folderPath = chosen;
    else this.filePath = chosen;
    for (const p of items) {
      const opt = this.select.createEl('option', { text: p, value: p });
      if (p === chosen) opt.setAttribute('selected', '');
    }
  }

  loadExisting() {
    const target = this.kind === 'folder' ? this.folderPath : this.filePath;
    if (!target) return;
    const entry = this.ctx.map[target];
    if (entry) {
      this.pickedIcon = entry.inner || (this.kind === 'folder' ? FOLDER_ICONS.folder : FILE_ICONS.file);
      this.pickedColor = entry.color || '#d97757';
      this.pickedIconName = entry.icon || this.matchIconName(entry.inner);
    } else {
      this.pickedIcon = this.kind === 'folder' ? FOLDER_ICONS.folder : FILE_ICONS.file;
      this.pickedColor = '#d97757';
      this.pickedIconName = this.kind === 'folder' ? 'folder' : 'file';
    }
    this.renderIcons();
    this.renderColors();
  }

  matchIconName(inner) {
    const norm = inner.replace(/"/g, "'").trim();
    for (const ic of this.ctx.publicIcons) {
      if (ic.markup.replace(/"/g, "'").trim() === norm) return ic.name;
    }
    return null;
  }

  renderIcons() {
    this.grid.empty();
    let items;
    if (this.ctx.publicIcons.length) {
      items = this.ctx.publicIcons;
    } else {
      const src = this.kind === 'folder' ? FOLDER_ICONS : FILE_ICONS;
      items = Object.entries(src).map(([name, markup]) => ({ name, markup }));
    }
    for (const ic of items) {
      const b = this.grid.createEl('button', { cls: 'im-icon', attr: { type: 'button', title: ic.name } });
      b.innerHTML = svgMarkup(ic.markup);
      if (ic.markup === this.pickedIcon) b.addClass('is-active');
      b.addEventListener('click', () => {
        this.pickedIcon = ic.markup;
        this.pickedIconName = ic.name;
        this.renderIcons();
      });
    }
  }

  renderColors() {
    this.colors.empty();
    const custom = this.colors.createEl('input', {
      cls: 'im-custom',
      attr: { type: 'color', value: /^#[0-9a-fA-F]{6}$/.test(this.pickedColor) ? this.pickedColor : '#d97757' }
    });
    custom.addEventListener('input', () => { this.pickedColor = custom.value; this.renderColors(); });

    const hex = this.colors.createEl('input', { cls: 'im-hex', attr: { type: 'text', value: this.pickedColor } });
    hex.addEventListener('input', () => {
      const v = hex.value.trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(v)) this.pickedColor = v;
    });

    for (const c of COLORS) {
      const sw = this.colors.createEl('button', { cls: 'im-swatch', attr: { type: 'button', style: 'background:' + c } });
      if (c === this.pickedColor) sw.addClass('is-active');
      sw.addEventListener('click', () => { this.pickedColor = c; this.renderColors(); });
    }
  }

  save() {
    const target = this.kind === 'folder' ? this.folderPath : this.filePath;
    if (!target) { new Notice('Pilih target dulu'); return; }
    const entry = {
      kind: this.kind,
      icon: this.pickedIconName || null,
      inner: this.pickedIcon,
      color: this.kind === 'folder' ? this.pickedColor : null
    };
    this.ctx.save(target, entry).then(() => this.close());
  }

  remove() {
    const target = this.kind === 'folder' ? this.folderPath : this.filePath;
    if (!target) return;
    this.ctx.remove(target).then(() => this.close());
  }
};

class IconQuickPicker {
  constructor(app, ctx) {
    this.app = app;
    this.ctx = ctx;
    this.file = ctx.file;
    this.mode = ctx.mode;
    this.target = ctx.file.path;
    this.kind = isFolderLike(this.file) ? 'folder' : 'file';
    this.pickedIcon = this.kind === 'folder' ? FOLDER_ICONS.folder : FILE_ICONS.file;
    this.pickedIconName = this.kind === 'folder' ? 'folder' : 'file';
    this.pickedColor = '#d97757';
    this.filter = '';
    const entry = ctx.map[this.target];
    if (entry) {
      this.pickedIcon = entry.inner || this.pickedIcon;
      this.pickedColor = entry.color || '#d97757';
      this.pickedIconName = entry.icon || this.matchIconName(entry.inner);
    }
  }

  matchIconName(inner) {
    const norm = inner.replace(/"/g, "'").trim();
    for (const ic of this.ctx.publicIcons) {
      if (ic.markup.replace(/"/g, "'").trim() === norm) return ic.name;
    }
    return null;
  }

  open() {
    this.build();
    this._onKey = (e) => { if (e.key === 'Escape') this.close(); };
    document.addEventListener('keydown', this._onKey);
  }

  build() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'qp-overlay';

    this.panel = document.createElement('div');
    this.panel.className = 'qp-panel';

    const head = document.createElement('div');
    head.className = 'qp-head';
    const title = document.createElement('div');
    title.className = 'qp-title';
    title.textContent = (this.mode === 'color' ? 'Warna' : 'Ikon') + ' — ' + this.target;
    head.appendChild(title);
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qp-close';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => this.close());
    head.appendChild(closeBtn);
    this.panel.appendChild(head);

    if (this.kind === 'folder') {
      const tabs = document.createElement('div');
      tabs.className = 'qp-tabs';
      this.tabIcon = this.makeTab(tabs, 'Ikon', 'icon');
      this.tabColor = this.makeTab(tabs, 'Warna', 'color');
      this.panel.appendChild(tabs);
    }

    this.searchWrap = document.createElement('div');
    this.searchWrap.className = 'qp-search';
    this.search = document.createElement('input');
    this.search.type = 'search';
    this.search.placeholder = 'Cari ikon... (mis. wine, food, star)';
    this.search.value = this.filter;
    this.search.addEventListener('input', () => {
      this.filter = this.search.value.trim().toLowerCase();
      this.renderGrid();
    });
    this.searchWrap.appendChild(this.search);
    this.panel.appendChild(this.searchWrap);

    this.grid = document.createElement('div');
    this.grid.className = 'qp-grid';
    this.panel.appendChild(this.grid);

    this.colorsWrap = document.createElement('div');
    this.colorsWrap.className = 'qp-colors-wrap';
    this.colorsWrap.style.display = 'none';
    this.colors = document.createElement('div');
    this.colors.className = 'qp-colors';
    this.colorsWrap.appendChild(this.colors);
    this.panel.appendChild(this.colorsWrap);

    const foot = document.createElement('div');
    foot.className = 'qp-foot';
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Hapus Ikon';
    removeBtn.className = 'qp-btn qp-danger';
    removeBtn.addEventListener('click', () => this.remove());
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    cancelBtn.className = 'qp-btn';
    cancelBtn.addEventListener('click', () => this.close());
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.textContent = 'Simpan';
    saveBtn.className = 'qp-btn qp-primary';
    saveBtn.addEventListener('click', () => this.save());
    foot.append(removeBtn, cancelBtn, saveBtn);
    this.panel.appendChild(foot);

    this.overlay.appendChild(this.panel);
    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close();
    });
    document.body.appendChild(this.overlay);

    this.renderColors();
    this.renderGrid();
    this.setMode(this.mode || 'icon');
    setTimeout(() => this.search.focus(), 50);
  }

  makeTab(parent, label, mode) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.className = 'qp-tab';
    b.addEventListener('click', () => this.setMode(mode));
    parent.appendChild(b);
    return b;
  }

  setMode(mode) {
    this.mode = mode;
    const isColor = mode === 'color';
    if (this.tabIcon) this.tabIcon.classList.toggle('is-active', !isColor);
    if (this.tabColor) this.tabColor.classList.toggle('is-active', isColor);
    this.searchWrap.style.display = isColor ? 'none' : '';
    this.grid.style.display = isColor ? 'none' : '';
    this.colorsWrap.style.display = isColor ? '' : 'none';
  }

  renderGrid() {
    this.grid.empty();
    let items = this.ctx.publicIcons.length ? this.ctx.publicIcons
      : Object.entries(this.kind === 'folder' ? FOLDER_ICONS : FILE_ICONS).map(([name, markup]) => ({ name, markup }));
    if (this.filter) items = items.filter((ic) => ic.name.toLowerCase().includes(this.filter));
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'qp-empty';
      empty.textContent = 'Tidak ada ikon cocok';
      this.grid.appendChild(empty);
      return;
    }
    for (const ic of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'qp-icon';
      b.title = ic.name;
      b.innerHTML = svgMarkup(ic.markup);
      if (ic.markup === this.pickedIcon) b.classList.add('is-active');
      b.addEventListener('click', () => {
        this.pickedIcon = ic.markup;
        this.pickedIconName = ic.name;
        this.renderGrid();
      });
      this.grid.appendChild(b);
    }
  }

  renderColors() {
    this.colors.empty();
    const custom = document.createElement('input');
    custom.type = 'color';
    custom.className = 'qp-custom';
    custom.value = /^#[0-9a-fA-F]{6}$/.test(this.pickedColor) ? this.pickedColor : '#d97757';
    custom.addEventListener('input', () => { this.pickedColor = custom.value; this.renderColors(); });
    this.colors.appendChild(custom);

    const hex = document.createElement('input');
    hex.type = 'text';
    hex.className = 'qp-hex';
    hex.value = this.pickedColor;
    hex.addEventListener('input', () => {
      const v = hex.value.trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(v)) this.pickedColor = v;
    });
    this.colors.appendChild(hex);

    for (const c of COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'qp-swatch';
      sw.style.background = c;
      if (c === this.pickedColor) sw.classList.add('is-active');
      sw.addEventListener('click', () => { this.pickedColor = c; this.renderColors(); });
      this.colors.appendChild(sw);
    }
  }

  save() {
    const entry = {
      kind: this.kind,
      icon: this.pickedIconName,
      inner: this.pickedIcon,
      color: this.kind === 'folder' ? this.pickedColor : null
    };
    this.ctx.save(this.target, entry).then(() => this.close());
  }

  remove() {
    this.ctx.remove(this.target).then(() => this.close());
  }

  close() {
    if (this.overlay) this.overlay.remove();
    if (this._onKey) document.removeEventListener('keydown', this._onKey);
  }
}
