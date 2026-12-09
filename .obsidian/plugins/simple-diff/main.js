const { Plugin, MarkdownRenderer } = require('obsidian');

module.exports = class SimpleDiffPlugin extends Plugin {
  async onload() {
    this.registerMarkdownCodeBlockProcessor('diff', async (source, el, ctx) => {
      try {
        const items = this.parse(source);
        const wrap = el.createDiv({ cls: 'sdf' });
        for (const item of items) {
          if (item.type === 'title') {
            wrap.createDiv({ cls: 'sdf-title', text: item.text });
            continue;
          }
          if (item.type === 'code') {
            const box = wrap.createDiv({ cls: 'sdf-code' });
            await MarkdownRenderer.render(this.app, item.text, box, ctx.sourcePath, this);
            continue;
          }
          const line = wrap.createDiv({ cls: 'sdf-line sdf-' + item.type });
          line.createSpan({ cls: 'sdf-sign', text: item.sign });
          const body = line.createDiv({ cls: 'sdf-text markdown-rendered' });
          await MarkdownRenderer.render(this.app, item.text, body, ctx.sourcePath, this);
        }
      } catch (e) {
        console.error('[simple-diff] render error:', e);
      }
    });
    console.log('[simple-diff] loaded');
  }

  parse(src) {
    const items = [];
    const lines = src.split(/\r?\n/);
    const BT = String.fromCharCode(96);
    const TL = String.fromCharCode(126);
    let i = 0;
    while (i < lines.length) {
      const raw = lines[i];
      const line = raw.replace(/\s+$/, '');
      if (!line.trim()) { i++; continue; }
      const t = line.trim();
      const isFence = t.startsWith(BT.repeat(3)) || t.startsWith(TL.repeat(3));
      if (isFence) {
        let block = line + '\n';
        i++;
        while (i < lines.length) {
          const l = lines[i].replace(/\s+$/, '');
          block += l + '\n';
          i++;
          const ct = l.trim();
          if ((ct.startsWith(BT.repeat(3)) || ct.startsWith(TL.repeat(3))) && !ct.slice(3).trim()) break;
        }
        items.push({ type: 'code', sign: '', text: block.replace(/\n+$/, '') });
        continue;
      }
      const m = line.match(/^\s*(\+|-)?\s?(.*)$/);
      const marker = m[1] || '';
      let text = m[2].trim();
      if (!marker && /^#+\s/.test(text)) {
        items.push({ type: 'title', text: text.replace(/^#+\s*/, ''), sign: '' });
      } else if (marker === '+') {
        items.push({ type: 'add', sign: '+', text });
      } else if (marker === '-') {
        items.push({ type: 'del', sign: '-', text });
      } else {
        items.push({ type: 'ctx', sign: '', text });
      }
      i++;
    }
    return items;
  }
};
