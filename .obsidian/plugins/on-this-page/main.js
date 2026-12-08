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
    for (const line of src.split('\n')) {
      const m = line.match(/^(#{1,6})\s+(.+?)\s*$/);
      if (!m) continue;
      const level = m[1].length;
      const title = m[2].trim();
      const node = { level, title, children: [], element: null };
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

  scrollToHeading(view, node) {
    const el = (node && node.element) || this.findHeadingEl(view, node.title);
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
    const preview = view.contentEl.querySelector('.markdown-preview-view');
    if (preview) {
      const els = Array.from(preview.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      const items = [];
      const stack = [];
      for (const el of els) {
        const level = Number(el.tagName[1]);
        const title = (el.dataset.heading || el.textContent || '').trim();
        if (!title) continue;
        const node = { level, title, children: [], element: el };
        while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
        const parent = stack[stack.length - 1];
        if (parent) parent.children.push(node);
        else items.push(node);
        stack.push(node);
      }
      return this.filterTree(items, 2, 3);
    }

    const src = (view.editor && view.editor.getValue()) || '';
    const parsed = this.parseHeadings(src);
    const cm = view.contentEl.querySelector('.cm-content');
    const headingEls = cm ? Array.from(cm.querySelectorAll('.cm-line.HyperMD-header')) : [];
    const flat = [];
    const walk = (list) => {
      for (const n of list) {
        flat.push(n);
        walk(n.children);
      }
    };
    walk(parsed);
    const maxLen = Math.min(flat.length, headingEls.length);
    for (let i = 0; i < maxLen; i++) {
      flat[i].element = headingEls[i];
    }
    return this.filterTree(parsed, 2, 3);
  }

  findHeadingEl(view, title) {
    const preview = view.contentEl.querySelector('.markdown-preview-view');
    if (preview) {
      const els = preview.querySelectorAll('h1, h2, h3, h4, h5, h6');
      for (const el of els) {
        if ((el.dataset.heading || el.textContent || '').trim() === title) return el;
      }
    }
    const cm = view.contentEl.querySelector('.cm-content');
    if (cm) {
      const lines = cm.querySelectorAll('.cm-line.HyperMD-header');
      for (const line of lines) {
        const headerSpan = line.querySelector('span:not(.cm-formatting)');
        const txt = headerSpan ? headerSpan.textContent.trim() : '';
        if (txt === title) return line;
      }
    }
    return null;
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
