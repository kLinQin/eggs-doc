import { defineConfig } from 'vitepress'
import markdownSteps from 'markdown-it-steps'


function mdTabsPlugin(md) {
  const COLONS = /^:{3,}/;
  console.log('[tabs-plugin] terdaftar');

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
    if (line.indexOf(':::') === 0) console.log('[tabs-rule] cek:', JSON.stringify(line));
    const info = findOpening(line);
    if (info === null) return false;
    if (silent) return true;

    console.log('[tabs-rule] BUKA tabs startLine=' + startLine + ' info=' + JSON.stringify(info));

    const tabs = [];
    let current = null;
    let openTabs = 1;
    let cur = startLine + 1;

    while (cur < endLine) {
      const ln = state.getLines(cur, cur + 1, 0, true).trim();
      if (/^:{3,}$/.test(ln)) {
        if (current) {
          current.end = cur;
          tabs.push(current);
          current = null;
        } else {
          openTabs--;
          if (openTabs === 0) break;
        }
      } else if (/^:{3,}/.test(ln)) {
        if (findOpening(ln) !== null) {
          openTabs++;
        } else if (findTab(ln) !== null) {
          if (current) { current.end = cur; tabs.push(current); }
          current = { start: cur + 1, label: findTab(ln) };
        }
      }
      cur++;
    }

    if (current) { current.end = cur; tabs.push(current); }
    console.log('[tabs-rule] tab ditemukan:', tabs.length, tabs.map(t => t.label).join(' | '));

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
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kLinQin/eggs-doc' }
    ]
  }
})
