const { Plugin, MarkdownView, setIcon } = require('obsidian');

class OnThisPagePlugin extends Plugin {
  onload() {
    this.dropdown = null;
    const decorate = () => this.decorateViews();
    this.app.workspace.onLayoutReady(decorate);
    this.registerEvent(this.app.workspace.on('layout-change', decorate));
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.closeDropdown()));
  }

  decorateViews() {
    this.app.workspace.iterateRootLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;

      const actions = view.containerEl.querySelector('.view-actions');
      if (!actions || actions.querySelector('.otp-toggle')) return;

      const btn = actions.createEl('button', {
        cls: 'clickable-icon view-action otp-toggle',
        attr: { 'aria-label': 'On this page' }
      });
      setIcon(btn, 'list');

      actions.insertBefore(btn, actions.firstChild);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown(btn, view);
      });
    });
  }

  toggleDropdown(btn, view) {
    if (this.dropdown && this.dropdown.isConnected) {
      this.closeDropdown();
      return;
    }
    this.openDropdown(btn, view);
  }

  openDropdown(btn, view) {
    this.closeDropdown();
    const dd = document.body.createDiv({ cls: 'otp-dropdown' });
    const rect = btn.getBoundingClientRect();
    dd.style.top = (rect.bottom + 6) + 'px';
    dd.style.right = Math.max(6, window.innerWidth - rect.right) + 'px';
    dd.style.maxHeight = 'calc(100vh - ' + (rect.bottom + 12) + 'px)';

    const headings = this.collectHeadings(view);

    const header = dd.createDiv({ cls: 'otp-header' });
    const topLink = header.createEl('a', { text: 'Return to top', href: '#', cls: 'otp-link-top' });
    topLink.addEventListener('click', (e) => {
      e.preventDefault();
      this.scrollNote(view, 'top');
      this.closeDropdown();
    });

    if (headings.length) {
      const ul = dd.createEl('ul', { cls: 'otp-list' });
      this.renderItems(ul, headings, view);
    } else {
      dd.createDiv({ cls: 'otp-empty', text: 'No headings found' });
    }

    const footer = dd.createDiv({ cls: 'otp-footer' });
    const bottomLink = footer.createEl('a', { text: 'Go to bottom', href: '#', cls: 'otp-link-bottom' });
    bottomLink.addEventListener('click', (e) => {
      e.preventDefault();
      this.scrollNote(view, 'bottom');
      this.closeDropdown();
    });

    document.body.appendChild(dd);
    this.dropdown = dd;

    this.onClickOutside = (e) => {
      if (!dd.contains(e.target) && !btn.contains(e.target)) this.closeDropdown();
    };
    window.setTimeout(() => document.addEventListener('click', this.onClickOutside), 0);

    this.onKey = (e) => {
      if (e.key === 'Escape') this.closeDropdown();
    };
    document.addEventListener('keydown', this.onKey, true);
  }

  closeDropdown() {
    if (this.onClickOutside) document.removeEventListener('click', this.onClickOutside);
    if (this.onKey) document.removeEventListener('keydown', this.onKey, true);
    this.onClickOutside = null;
    this.onKey = null;
    if (this.dropdown) {
      this.dropdown.remove();
      this.dropdown = null;
    }
  }

  parseHeadings(src) {
    const items = [];
    const stack = [];
    const lines = src.split('\n');
    for (let idx = 0; idx < lines.length; idx++) {
      const m = lines[idx].match(/^(#{1,6})\s+(.+?)\s*$/);
      if (!m) continue;
      const level = m[1].length;
      const title = m[2].trim();
      const node = { level, title, children: [], element: null, line: idx };
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) parent.children.push(node);
      else items.push(node);
      stack.push(node);
    }
    return items;
  }

  filterTree(items, min, max) {
    const out = [];
    for (const it of items) {
      const node = {
        level: it.level,
        title: it.title,
        element: it.element,
        line: it.line,
        children: this.filterTree(it.children, min, max)
      };
      if (it.level < min) {
        out.push(...node.children);
      } else if (it.level <= max) {
        out.push(node);
      }
    }
    return out;
  }

  filterTreeSmart(items) {
    const filtered = this.filterTree(items, 2, 3);
    if (filtered.length) return filtered;
    return this.filterTree(items, 1, 6);
  }

  renderItems(parentUl, items, view) {
    for (const it of items) {
      const li = parentUl.createEl('li', { cls: 'otp-item' });
      const a = li.createEl('a', { text: it.title, cls: 'otp-link', attr: { title: it.title } });
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.scrollToHeading(view, it);
        this.closeDropdown();
      });
      if (it.children.length) {
        const sub = li.createEl('ul', { cls: 'otp-children' });
        this.renderItems(sub, it.children, view);
      }
    }
  }

  normalizeTitle(t) {
    return String(t || '').replace(/\s+/g, ' ').trim();
  }

  findHeadingEl(view, title) {
    const want = this.normalizeTitle(title);
    const preview = view.contentEl.querySelector('.markdown-preview-view');
    if (preview) {
      const els = preview.querySelectorAll('h1, h2, h3, h4, h5, h6');
      for (const el of els) {
        const got = this.normalizeTitle(el.dataset.heading || el.textContent);
        if (got === want) return el;
      }
      for (const el of els) {
        if (this.normalizeTitle(el.textContent).includes(want)) return el;
      }
    }
    return null;
  }

  scrollToHeading(view, node) {
    const preview = view.contentEl.querySelector('.markdown-preview-view');
    let el = (node && node.element) || null;
    if (!el) el = this.findHeadingEl(view, node.title);

    if (preview) {
      const scroller = preview.scrollHeight > preview.clientHeight ? preview : this.getScroller(view);
      if (el && scroller) {
        const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 14;
        this.applyScroll(scroller, Math.max(0, top));
        return;
      }
      if (view.editor && typeof node.line === 'number' && node.line >= 0) {
        try {
          view.editor.scrollIntoView({ from: { line: node.line, ch: 0 }, to: { line: node.line, ch: 0 } }, true);
          return;
        } catch (e) {}
      }
      return;
    }

    if (view.editor && typeof node.line === 'number' && node.line >= 0) {
      try {
        view.editor.scrollIntoView({ from: { line: node.line, ch: 0 }, to: { line: node.line, ch: 0 } }, true);
        return;
      } catch (e) {}
    }

    if (!el) return;
    const scroller = this.getScroller(view);
    if (scroller) {
      const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 14;
      this.applyScroll(scroller, Math.max(0, top));
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  collectHeadings(view) {
    const src = (view.editor && view.editor.getValue()) || '';
    const parsed = this.parseHeadings(src);

    const preview = view.contentEl.querySelector('.markdown-preview-view');
    if (preview) {
      const els = Array.from(preview.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      const flat = [];
      const walk = (list) => {
        for (const n of list) {
          flat.push(n);
          walk(n.children);
        }
      };
      walk(parsed);
      for (const n of flat) {
        const el = els.find(e =>
          Number(e.tagName[1]) === n.level &&
          this.normalizeTitle(e.dataset.heading || e.textContent) === this.normalizeTitle(n.title)
        );
        if (el) n.element = el;
      }
    }

    return this.filterTreeSmart(parsed);
  }

  getScroller(view) {
    const candidates = [
      view.contentEl.querySelector('.cm-scroller'),
      view.contentEl.querySelector('.markdown-preview-view'),
      view.contentEl.querySelector('.markdown-reading-view'),
      view.contentEl.querySelector('.view-content'),
      view.contentEl
    ];
    for (const c of candidates) {
      if (c && c.scrollHeight > c.clientHeight + 50) return c;
    }
    return candidates.find(Boolean) || view.contentEl;
  }

  applyScroll(scroller, top) {
    try {
      scroller.scrollTo({ top, behavior: 'smooth' });
    } catch (e) {
      scroller.scrollTop = top;
    }
  }

  scrollNote(view, where) {
    const scroller = this.getScroller(view);
    if (!scroller) return;
    if (where === 'top') {
      this.applyScroll(scroller, 0);
    } else {
      this.applyScroll(scroller, Math.max(0, scroller.scrollHeight - scroller.clientHeight));
    }
  }

  onunload() {
    this.closeDropdown();
  }
}

module.exports = OnThisPagePlugin;
