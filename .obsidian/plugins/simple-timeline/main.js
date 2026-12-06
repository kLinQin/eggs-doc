const { Plugin, MarkdownRenderer } = require('obsidian');

module.exports = class SimpleTimelinePlugin extends Plugin {
  async onload() {
    this.registerMarkdownCodeBlockProcessor('timeline', async (source, el, ctx) => {
      const events = this.parse(source);
      const wrap = el.createDiv({ cls: 'stl' });
      for (let i = 0; i < events.length; i++) {
        const ev = events[i];
        const row = wrap.createDiv({ cls: 'stl-event' });
        const side = row.createDiv({ cls: 'stl-side' });
        side.createDiv({ cls: 'stl-dot' });
        if (i < events.length - 1) side.createDiv({ cls: 'stl-line' });
        const body = row.createDiv({ cls: 'stl-body' });
        if (ev.date) body.createDiv({ cls: 'stl-date', text: ev.date });
        if (ev.title) body.createDiv({ cls: 'stl-title', text: ev.title });
        const content = body.createDiv({ cls: 'stl-content markdown-rendered' });
        await MarkdownRenderer.render(this.app, ev.content, content, ctx.sourcePath, this);
      }
    });
    console.log('[simple-timeline] loaded');
  }

  parse(src) {
    const events = [];
    let cur = null;
    let state = 0;
    for (const raw of src.split(/\r?\n/)) {
      const m = raw.match(/^\s*\+\s?(.*)$/);
      if (m) {
        if (state === 1) {
          cur.title = (m[1] || '').trim();
          state = 2;
        } else if (state === 2) {
          cur.content = m[1] ? m[1] + '\n' : '';
          state = 3;
        } else {
          cur = { date: (m[1] || '').trim(), title: '', content: '' };
          events.push(cur);
          state = 1;
        }
      } else if (cur && state === 3) {
        cur.content += raw + '\n';
      }
    }
    for (const ev of events) {
      ev.content = ev.content.replace(/\n+$/, '');
    }
    return events;
  }
};
