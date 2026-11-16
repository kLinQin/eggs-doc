import { defineConfig } from 'vitepress'
import markdownSteps from 'markdown-it-steps'


function mdTabsPlugin(md) {
  const COLONS = /^:{3,}/;

  function findOpening(line) {
    const m = line.replace(COLONS, '').trim().match(/^tabs(?:\s+(.+))?$/);
    return m ? (m[1] || '').trim() : null;
  }
  function findTab(line) {
    const m = line.replace(COLONS, '').trim().match(/^tab(?:\s+(.*))?$/);
    return m ? (m[1] || '').trim() : null;
  }

  function rule(state, startLine, endLine, silent) {
    const line = state.getLines(startLine, startLine + 1, 0, true).trim();
    const info = findOpening(line);
    if (info === null) return false;
    if (silent) return true;


    const tabs = [];
    let current = null;
    let depth = 1;
    let tabDepth = 0;
    let inFence = false;
    let cur = startLine + 1;

    while (cur < endLine) {
      const ln = state.getLines(cur, cur + 1, 0, true).trim();

      if (/^ {0,3}`{3,}/.test(ln)) {
        if (!inFence) {
          inFence = ln.match(/^ {0,3}(`+)/)[1].length;
        } else {
          const mm = ln.match(/^ {0,3}(`+)s*$/);
          if (mm && mm[1].length >= inFence) inFence = false;
        }
        cur++;
        continue;
      }
      if (inFence) { cur++; continue; }

      if (/^:{3,}$/.test(ln)) {
        if (tabDepth > 0) {
          tabDepth--;
        } else if (depth > 1) {
          depth--;
        } else if (current) {
          current.end = cur;
          tabs.push(current);
          current = null;
        } else {
          depth--;
          if (depth === 0) break;
        }
      } else if (/^:{3,}/.test(ln)) {
        const isTabs = findOpening(ln) !== null;
        const isTab = findTab(ln) !== null;
        if (isTab && tabDepth === 0 && depth === 1) {
          if (current) { current.end = cur; tabs.push(current); }
          current = { start: cur + 1, label: findTab(ln) };
        } else if (isTabs) {
          depth++;
        } else if (current) {
          tabDepth++;
        }
      }
      cur++;
    }

    if (current) { current.end = cur; tabs.push(current); }

    if (!tabs.length) return false;

    const tOpen = state.push('container_md_tabs_open', 'div', 1);
    tOpen.info = info;

    for (const tb of tabs) {
      const o = state.push('container_md_tab_open', 'div', 1);
      o.info = tb.label;
      state.md.block.tokenize(state, tb.start, tb.end);
      state.push('container_md_tab_close', 'div', -1);
    }

    state.push('container_md_tabs_close', 'div', -1);
    state.line = cur + 1;
    return true;
  }

  md.block.ruler.before('fence', 'md_tabs', rule);

  md.renderer.rules.container_md_tabs_open = function (tokens, idx) {
    const color = (tokens[idx].info.match(/\b(tip|info|warning|danger)\b/) || [])[1] || 'tip';
    return '<div class="md-tabs c-' + color + '">\n';
  };
  md.renderer.rules.container_md_tabs_close = function () { return '</div>\n'; };
  md.renderer.rules.container_md_tab_open = function (tokens, idx) {
    const label = tokens[idx].info.replace(/"/g, '&quot;');
    return '<div class="md-tabs-panel" data-label="' + label + '">\n';
  };
  md.renderer.rules.container_md_tab_close = function () { return '</div>\n'; };
}
export default defineConfig({
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]],
  markdown: {
    config: (md) => {
      md.use(markdownSteps)
      md.use(mdTabsPlugin)
    }
  },
  
  title: "Hotel Knowledge",
  description: "Hotel Knowledge Base",
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Section', link: '/section/restaurant/overview' },
      { text: 'Food and Beverages', link: '/fb/food/appetizer' }
    ],
    sidebar: [
      {
        text: 'Section',
        items: [
          {
            text: 'Restaurant',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/restaurant/overview' },
              { text: 'Operations', link: '/section/restaurant/operations' }
            ]
          },
          {
            text: 'Banquet',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/banquet/overview' },
              { text: 'Operations', link: '/section/banquet/operations' }
            ]
          },
          {
            text: 'Bar',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/bar/overview' },
              { text: 'Operations', link: '/section/bar/operations' }
            ]
          }
        ]
      },
      {
        text: 'Food and Beverages',
        items: [
          {
            text: 'Food',
            collapsed: false,
            items: [
              { text: 'Appetizer', link: '/fb/food/appetizer' },
              { text: 'Soup', link: '/fb/food/soup' },
              { text: 'Main Course', link: '/fb/food/main-course' },
              { text: 'Dessert', link: '/fb/food/dessert' }
            ]
          },
          {
            text: 'Beverage',
            collapsed: false,
            items: [
              { text: 'Wine', link: '/fb/beverage/wine' },
              { text: 'Spirits', link: '/fb/beverage/spirits' },
              { text: 'Beer & Cider', link: '/fb/beverage/beer' },
              { text: 'Non-Alcohol', link: '/fb/beverage/non-alcohol' }
            ]
          },
          {
            text: 'Meals',
            collapsed: false,
            items: [
              { text: 'Breakfast', link: '/fb/meals/breakfast' },
              { text: 'Lunch', link: '/fb/meals/lunch' },
              { text: 'Dinner', link: '/fb/meals/dinner' }
            ]
          }
        ]
      },
      {
        text: 'Other',
        items: [
          { text: 'Tabs Template', link: '/other/tabs-template' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kLinQin/eggs-doc' }
    ]
  }
})
