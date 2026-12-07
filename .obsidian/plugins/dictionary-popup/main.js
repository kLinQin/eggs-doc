const { Plugin, Modal, MarkdownView } = require('obsidian');
const { ViewPlugin, Decoration } = require('@codemirror/view');
const KAMUS_PATH = 'kamus/kamus.md';

function dictEditorExtension(getTerms, getVersion) {
  const mark = Decoration.mark({ class: 'dict-word-cm' });
  let lastVersion = -1;

  function build(view, terms) {
    const sorted = [...terms].sort((a, b) => b.length - a.length);
    if (!sorted.length) return Decoration.none;
    const escaped = sorted.map((t) => t.split('').map((ch) => '\\.[]{}()*+-?^$|'.includes(ch) ? '\\' + ch : ch).join(''));
    const re = new RegExp('\\b(?:' + escaped.join('|') + ')\\b', 'gi');
    const ranges = [];
    for (let i = 1; i <= view.state.doc.lines; i++) {
      const line = view.state.doc.line(i);
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line.text)) !== null) {
        ranges.push(mark.range(line.from + m.index, line.from + m.index + m[0].length));
      }
    }
    return Decoration.set(ranges, true);
  }

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view, getTerms());
        lastVersion = getVersion();
      }

      update(update) {
        const ver = getVersion();
        if (update.docChanged || update.viewportChanged || ver !== lastVersion) {
          lastVersion = ver;
          this.decorations = build(update.view, getTerms());
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

class DictionaryPopupPlugin extends Plugin {
  async onload() {
    this.dictionary = new Map();
    this.dictVersion = 0;
    this.popupEl = null;
    await this.reloadDictionary();

    this.registerEvent(this.app.vault.on('modify', (file) => {
      if (file.path === KAMUS_PATH) {
        this.reloadDictionary().then(() => this.refreshOpenViews());
      }
    }));

    this.addCommand({
      id: 'open-dictionary-manager',
      name: 'Buka Dictionary Manager',
      callback: () => new DictionaryManagerModal(this.app, this).open()
    });

    this.addRibbonIcon('book-open', 'Dictionary Manager', () => new DictionaryManagerModal(this.app, this).open());

    this.registerEditorExtension(dictEditorExtension(() => Array.from(this.dictionary.keys()), () => this.dictVersion));

    const style = document.createElement('style');
    style.textContent = '.dict-word,.dict-word-cm{color:var(--text-accent);border-bottom:1px dashed var(--text-accent);cursor:pointer}.dict-popup{position:fixed;z-index:9999;max-width:320px;background:var(--background-primary);border:1px solid var(--background-modifier-border);padding:10px 12px;font-size:14px}.dict-popup-term{font-weight:600;margin-bottom:4px}.dict-popup-def{color:var(--text-muted);line-height:1.5}.dict-mgr-modal{border-radius:0!important;box-shadow:none!important}.dictionary-manager .dict-mgr-header{margin-bottom:12px}.dictionary-manager .dict-mgr-header h3{margin:0}.dict-mgr-toolbar{display:flex;gap:8px;margin-bottom:12px}.dict-mgr-toolbar input{flex:1}.dict-mgr-list{max-height:280px;overflow-y:auto;border:1px solid var(--background-modifier-border);border-radius:0;padding:4px}.dict-mgr-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-bottom:1px solid var(--background-modifier-border)}.dict-mgr-row:last-child{border-bottom:none}.dict-mgr-info{min-width:0}.dict-mgr-term{font-weight:600}.dict-mgr-def{color:var(--text-muted);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:340px}.dict-mgr-actions{display:flex;gap:6px;flex-shrink:0}.dict-mgr-form{display:flex;flex-direction:column;gap:8px;margin-top:12px}.dict-mgr-form textarea{resize:vertical}.dict-mgr-auto{display:flex;flex-wrap:wrap;gap:6px}.dict-mgr-label{font-weight:600;margin-bottom:8px;font-size:13px;color:var(--text-muted)}.dict-mgr-empty{color:var(--text-faint);padding:12px;text-align:center;font-size:13px}';
    document.head.appendChild(style);

    this.registerMarkdownPostProcessor((el) => {
      if (!this.dictionary.size) return;
      this.markElement(el);
    });

    this.registerDomEvent(document, 'mousedown', (evt) => {
      if (this.popupEl) {
        const t = evt.target;
        const insidePopup = this.popupEl.contains(t);
        const onWord = !!(t.closest && t.closest('.dict-word, .dict-word-cm'));
        if (!insidePopup && !onWord) this.hidePopup();
      }
    }, true);

    this.registerDomEvent(document, 'click', (evt) => {
      const target = evt.target.closest('.dict-word, .dict-word-cm');
      if (target) {
        evt.preventDefault();
        this.showPopup(target);
      } else {
        this.hidePopup();
      }
    });

    this.registerDomEvent(document, 'wheel', () => this.hidePopup(), true);
    this.registerDomEvent(document, 'scroll', () => this.hidePopup(), true);

    this.registerDomEvent(document, 'keydown', (evt) => {
      if (evt.key === 'Escape') this.hidePopup();
    });

    this.registerDomEvent(document, 'blur', () => this.hidePopup(), true);
  }

  async readDictionary() {
    const dict = new Map();
    try {
      const content = await this.app.vault.adapter.read(KAMUS_PATH);
      content.split(/\r?\n/).forEach((line) => {
        const i = line.indexOf('::');
        if (i < 1) return;
        const term = line.slice(0, i).trim();
        const def = line.slice(i + 2).trim();
        if (term && def && !dict.has(term)) dict.set(term, def);
      });
    } catch (e) {
      console.warn('[DictionaryPopup] gagal baca kamus:', e.message);
    }
    return dict;
  }

  async writeDictionary(dict) {
    const lines = [];
    const entries = Array.from(dict.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    for (const entry of entries) {
      lines.push(entry[0] + ':: ' + entry[1]);
    }
    const content = lines.join('\n') + (lines.length ? '\n' : '');
    await this.app.vault.adapter.write(KAMUS_PATH, content);
  }

  async reloadDictionary() {
    this.dictionary = await this.readDictionary();
    this.dictVersion++;
  }

  async setEntry(term, def, oldTerm) {
    const dict = await this.readDictionary();
    if (oldTerm && dict.has(oldTerm)) {
      dict.delete(oldTerm);
    }
    dict.set(term, def);
    await this.writeDictionary(dict);
    this.dictionary = dict;
    this.dictVersion++;
    this.refreshOpenViews();
  }

  async removeEntry(term) {
    const dict = await this.readDictionary();
    dict.delete(term);
    await this.writeDictionary(dict);
    this.dictionary = dict;
    this.dictVersion++;
    this.refreshOpenViews();
  }

  refreshOpenViews() {
    const leaves = this.app.workspace.getLeavesOfType('markdown');
    for (const leaf of leaves) {
      const view = leaf.view;
      if (!view) continue;
      try {
        const isPreview = typeof view.getMode === 'function' ? view.getMode() === 'preview' : view.mode === 'preview';
        if (isPreview) {
          if (view.previewMode && view.previewMode.containerEl) {
            this.markElement(view.previewMode.containerEl);
          }
          if (view.previewMode && typeof view.previewMode.rerender === 'function') {
            view.previewMode.rerender();
          }
        } else if (view.editor && view.editor.cm && typeof view.editor.cm.requestMeasure === 'function') {
          view.editor.cm.requestMeasure();
        }
      } catch (e) {
        console.warn('[DictionaryPopup] refresh gagal:', e.message);
      }
    }
  }

  markElement(root) {
    if (!root) return;
    root.querySelectorAll('.dict-word').forEach((sp) => {
      sp.replaceWith(document.createTextNode(sp.textContent || ''));
    });
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.parentElement && node.parentElement.closest('pre, code, .dict-word')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => this.markNode(node));
  }

  markNode(node) {
    const text = node.nodeValue;
    const terms = Array.from(this.dictionary.keys()).sort((a, b) => b.length - a.length);
    if (!terms.length) return;
    const pattern = terms.map((t) => t.split('').map((ch) => '\\.[]{}()*+-?^$|'.includes(ch) ? '\\' + ch : ch).join('')).join('|');
    const regex = new RegExp('\\b(?:' + pattern + ')\\b', 'gi');
    let last = 0;
    let m;
    const frag = document.createDocumentFragment();
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const span = document.createElement('span');
      span.className = 'dict-word';
      const hit = m[0];
      const def = this.dictionary.get(hit) || this.dictionary.get(hit.toLowerCase());
      span.textContent = hit;
      span.title = def || '';
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last === 0) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }

  showPopup(wordEl) {
    this.hidePopup();
    const term = wordEl.textContent;
    const def = this.dictionary.get(term) || this.dictionary.get(term.toLowerCase());
    if (!def) return;
    const popup = document.createElement('div');
    popup.className = 'dict-popup';
    const title = document.createElement('div');
    title.className = 'dict-popup-term';
    title.textContent = term;
    const body = document.createElement('div');
    body.className = 'dict-popup-def';
    body.textContent = def;
    popup.append(title, body);
    document.body.appendChild(popup);

    const pRect = popup.getBoundingClientRect();
    const wRect = wordEl.getBoundingClientRect();
    const margin = 6;
    const left = Math.min(Math.max(wRect.left, 8), window.innerWidth - pRect.width - 8);
    const spaceBelow = window.innerHeight - (wRect.bottom + margin);
    const top = spaceBelow >= pRect.height
      ? wRect.bottom + margin
      : Math.max(wRect.top - pRect.height - margin, 8);
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';
    this.popupEl = popup;
  }

  hidePopup() {
    if (this.popupEl) {
      this.popupEl.remove();
      this.popupEl = null;
    }
  }
}

class DictionaryManagerModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.editKey = null;
    this.filter = '';
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass('dictionary-manager');
    this.modalEl.addClass('dict-mgr-modal');

    const header = contentEl.createDiv({ cls: 'dict-mgr-header' });
    header.createEl('h3', { text: 'Dictionary Manager' });

    const toolbar = contentEl.createDiv({ cls: 'dict-mgr-toolbar' });
    this.searchEl = toolbar.createEl('input', { type: 'text', placeholder: 'Cari istilah...' });
    const autoBtn = toolbar.createEl('button', { text: 'Auto Detect', cls: 'mod-cta' });

    this.listEl = contentEl.createDiv({ cls: 'dict-mgr-list' });
    this.formWrap = contentEl.createDiv({ cls: 'dict-mgr-form' });

    this.searchEl.addEventListener('input', () => {
      this.filter = this.searchEl.value;
      this.renderList();
    });
    autoBtn.addEventListener('click', () => this.renderAutoDetect());

    this.renderList();
    this.renderForm();
  }

  onClose() {}

  renderList() {
    this.listEl.empty();
    const filter = this.filter.toLowerCase();
    const entries = Array.from(this.plugin.dictionary.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    for (const entry of entries) {
      const term = entry[0];
      const def = entry[1];
      if (filter && !term.toLowerCase().includes(filter) && !def.toLowerCase().includes(filter)) continue;
      const row = this.listEl.createDiv({ cls: 'dict-mgr-row' });
      const info = row.createDiv({ cls: 'dict-mgr-info' });
      info.createDiv({ cls: 'dict-mgr-term', text: term });
      info.createDiv({ cls: 'dict-mgr-def', text: def });
      const actions = row.createDiv({ cls: 'dict-mgr-actions' });
      const editBtn = actions.createEl('button', { text: 'Edit' });
      const delBtn = actions.createEl('button', { text: 'Hapus' });
      editBtn.addEventListener('click', () => {
        this.editKey = term;
        this.renderForm(term, def);
      });
      delBtn.addEventListener('click', async () => {
        await this.plugin.removeEntry(term);
        this.renderList();
        this.renderForm();
      });
    }
    if (!entries.length) this.listEl.createDiv({ cls: 'dict-mgr-empty', text: 'Belum ada istilah.' });
  }

  renderForm(term = '', def = '') {
    this.formWrap.empty();
    const tInput = this.formWrap.createEl('input', { type: 'text', placeholder: 'Istilah', attr: { value: term } });
    const dInput = this.formWrap.createEl('textarea', { placeholder: 'Penjelasan', attr: { rows: '3' } });
    dInput.value = def;
    const saveBtn = this.formWrap.createEl('button', { text: this.editKey ? 'Simpan Perubahan' : 'Tambah', cls: 'mod-cta' });
    const cancelBtn = this.formWrap.createEl('button', { text: 'Batal' });
    cancelBtn.addEventListener('click', () => {
      this.editKey = null;
      this.renderForm();
    });
    saveBtn.addEventListener('click', async () => {
      const t = tInput.value.trim();
      const d = dInput.value.trim();
      if (!t || !d) return;
      await this.plugin.setEntry(t, d, this.editKey);
      this.editKey = null;
      this.renderList();
      this.renderForm();
    });
  }

  async renderAutoDetect() {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) {
      this.formWrap.empty();
      this.formWrap.createDiv({ cls: 'dict-mgr-empty', text: 'Buka dokumen markdown dulu.' });
      return;
    }
    const text = view.editor ? view.editor.getValue() : view.data;
    const raw = text.match(/[A-Za-z]{3,}/g) || [];
    const seen = new Set(raw.map((w) => w.toLowerCase()));
    const stop = new Set(['the','and','for','are','but','not','you','all','any','can','her','was','one','our','out','day','get','has','him','his','how','man','new','now','old','see','two','way','who','boy','did','its','let','put','say','she','too','use','that','with','have','this','will','your','from','they','know','want','been','good','much','some','time','very','when','come','here','just','like','long','make','many','more','only','over','other','such','take','than','then','them','well','were','would','about','after','again','away','back','because','before','between','could','every','first','found','great','might','must','never','number','once','people','said','should','still','their','there','these','things','three','through','under','where','while','years']);
    const candidates = [];
    for (const w of seen) {
      if (stop.has(w)) continue;
      if (this.plugin.dictionary.has(w)) continue;
      candidates.push(w);
    }
    candidates.sort();
    this.formWrap.empty();
    if (!candidates.length) {
      this.formWrap.createDiv({ cls: 'dict-mgr-empty', text: 'Tidak ada kata baru yang terdeteksi.' });
      return;
    }
    this.formWrap.createDiv({ cls: 'dict-mgr-label', text: 'Kata baru terdeteksi (klik untuk auto-fill istilah):' });
    const grid = this.formWrap.createDiv({ cls: 'dict-mgr-auto' });
    const slice = candidates.slice(0, 40);
    for (const w of slice) {
      const chip = grid.createEl('button', { text: w });
      chip.addEventListener('click', () => {
        this.editKey = null;
        this.renderForm(w, '');
      });
    }
  }
}

module.exports = DictionaryPopupPlugin;
