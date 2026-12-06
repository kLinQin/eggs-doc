const { Plugin, MarkdownRenderer } = require('obsidian');

module.exports = class SimpleStepsPlugin extends Plugin {
  async onload() {
    this.registerMarkdownCodeBlockProcessor('steps', async (source, el, ctx) => {
      try {
        const events = this.parse(source);
        const wrap = el.createDiv({ cls: 'sst' });
        for (let i = 0; i < events.length; i++) {
          const ev = events[i];
          const row = wrap.createDiv({ cls: 'sst-event' });
          const side = row.createDiv({ cls: 'sst-side' });
          side.createDiv({ cls: 'sst-num', text: String(i + 1) });
          if (i < events.length - 1) side.createDiv({ cls: 'sst-line' });
          const body = row.createDiv({ cls: 'sst-body' });
          if (ev.title) body.createDiv({ cls: 'sst-title', text: ev.title });
          if (ev.content.trim()) {
            const c = body.createDiv({ cls: 'sst-content markdown-rendered' });
            await MarkdownRenderer.render(this.app, ev.content, c, ctx.sourcePath, this);
          }
        }
      } catch (e) {
        console.error('[simple-steps] render error:', e);
      }
    });
    console.log('[simple-steps] loaded');
  }

  parse(src) {
    const events = [];
    let cur = null;
    let state = 0;
    for (const raw of src.split(/\r?\n/)) {
      const m = raw.match(/^\s*\+\s?(.*)$/);
      if (m) {
        if (state === 0 || state === 2) {
          cur = { title: (m[1] || '').trim(), content: '' };
          events.push(cur);
          state = 1;
        } else {
          cur.content = m[1] ? m[1] + '\n' : '';
          state = 2;
        }
      } else if (cur && state === 2) {
        cur.content += raw + '\n';
      }
    }
    for (const ev of events) {
      ev.content = ev.content.replace(/\n+$/, '');
    }
    return events;
  }
};
