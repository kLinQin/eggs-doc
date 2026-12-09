import { defineConfig } from 'vitepress'
import markdownSteps from 'markdown-it-steps'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import markdownItSub from 'markdown-it-sub'
import markdownItSup from 'markdown-it-sup'
import markdownItMark from 'markdown-it-mark'
import markdownItFootnote from 'markdown-it-footnote'
import markdownItTaskLists from 'markdown-it-task-lists'
import { katex } from '@mdit/plugin-katex'


function obsidianEmbedPlugin(md) {
  md.inline.ruler.before('image', 'obsidian_embed', (state, silent) => {
    const src = state.src;
    if (src[state.pos] !== '!' || src[state.pos + 1] !== '[' || src[state.pos + 2] !== '[') return false;
    const close = src.indexOf(']]', state.pos + 3);
    if (close === -1) return false;
    let content = src.slice(state.pos + 3, close).trim();
    if (!content || content.includes('[') || content.includes(']')) return false;
    let width = null;
    const bar = content.indexOf('|');
    if (bar !== -1) {
      const tail = content.slice(bar + 1).trim();
      content = content.slice(0, bar).trim();
      const wm = tail.match(/^(\d+)/);
      if (wm) width = parseInt(wm[1], 10);
    }
    if (!content) return false;
    if (!silent) {
      const token = state.push('image', 'img', 0);
      token.attrs = [['src', '/images/' + encodeURIComponent(content)], ['alt', content]];
      if (width) token.attrs.push(['width', String(width)]);
      token.children = [];
      const t = new state.Token('text', '', 0);
      t.content = content;
      token.children.push(t);
    }
    state.pos = close + 2;
    return true;
  });
}

function obsidianCalloutPlugin(md) {
  const LABELS = { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution', danger: 'Danger' };
  md.core.ruler.after('github-alerts', 'obsidian-callouts', (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type !== 'github_alert_open') continue;
      const meta = tok.meta || {};
      const m = String(meta.title || '').match(/^([+-])\s*(.*)$/);
      if (!m) continue;
      let depth = 1;
      for (let j = i + 1; j < tokens.length; j++) {
        const t = tokens[j];
        if (t.type === 'github_alert_open' && t.level === tok.level) depth++;
        else if (t.type === 'github_alert_close' && t.level === tok.level) {
          depth--;
          if (depth === 0) {
            tok.type = 'obsidian_callout_open';
            t.type = 'obsidian_callout_close';
            meta.collapsed = m[1] === '-';
            meta.title = m[2].trim() || LABELS[meta.type] || meta.type;
            break;
          }
        }
      }
    }
  });
  md.renderer.rules.obsidian_callout_open = (tokens, idx) => {
    const { title, type, collapsed } = tokens[idx].meta;
    if (type === 'quote') {
      return '<div class="custom-block quote"><p class="custom-block-title">' + title + '</p>\n';
    }
    return '<details class="custom-block ' + type + ' vp-callout"' + (collapsed ? '' : ' open') + '><summary class="custom-block-title">' + title + '</summary><div class="details-content">\n';
  };
  md.renderer.rules.obsidian_callout_close = () => '</div></details>\n';
  md.renderer.rules.obsidian_quote_open = (tokens, idx) => '<div class="custom-block quote"><p class="custom-block-title">' + tokens[idx].meta.title + '</p>\n';
  md.renderer.rules.obsidian_quote_close = () => '</div>\n';
}

function kamusPlugin() {
  const src = path.join(ROOT, 'kamus', 'kamus.md');
  const dest = path.join(ROOT, 'public', 'kamus', 'kamus.md');
  const copy = () => {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  };
  return {
    name: 'vitepress-kamus',
    buildStart: copy,
    configureServer(server) {
      copy();
      server.watcher.add(src);
      server.watcher.on('change', (file) => {
        if (path.resolve(file) === path.resolve(src)) copy();
      });
    }
  };
}

function rootImagesPlugin() {
  const imgDir = path.join(ROOT, 'images');
  const mime = {
    '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.ico': 'image/x-icon'
  };
  return {
    name: 'vitepress-root-images',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/images/')) return next();
    if (req.url.includes('?import')) return next();
        const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        const file = path.join(imgDir, pathname.replace(/^\/images\//, ''));
        if (fs.existsSync(file) && fs.statSync(file).isFile()) {
          res.statusCode = 200;
          res.setHeader('Content-Type', mime[path.extname(file).toLowerCase()] || 'application/octet-stream');
          fs.createReadStream(file).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      if (!fs.existsSync(imgDir)) return;
      const dest = path.join(ROOT, '.vitepress/dist/images');
      fs.cpSync(imgDir, dest, { recursive: true });
    }
  };
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function splitNum(name) {
  const m = name.match(/^(\d+)[-_]?(.*)$/)
  return m ? [parseInt(m[1], 10), m[2]] : [Infinity, name]
}
function cmp(a, b) {
  if (a[0] !== b[0]) return a[0] - b[0]
  return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0
}
function humanize(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
function readTitle(file) {
  try {
    const s = fs.readFileSync(file, 'utf-8')
    const m = s.match(/^#\s+(.+?)\s*$/m)
    return m ? m[1].trim() : null
  } catch {
    return null
  }
}
const ICONS_DIR = path.join(ROOT, 'public/icons')
const ICON_MAP_FILE = path.join(ROOT, 'public/icon-map.json')
function loadIconMap() {
  try { return JSON.parse(fs.readFileSync(ICON_MAP_FILE, 'utf-8')) } catch { return {} }
}
const ICON_MAP = loadIconMap()
function iconImgDataUri(name) {
  const fp = path.join(ICONS_DIR, name + '.svg')
  if (!fs.existsSync(fp)) return ''
  return '<img class="sidebar-icon" src="data:image/svg+xml,' + encodeURIComponent(fs.readFileSync(fp, 'utf-8')) + '" alt="" />'
}
function iconFor(name, key, kind) {
  const keys = Array.isArray(key) ? key : (key ? [key] : [])
  let entry = null
  for (const k of keys) { if (ICON_MAP[k]) { entry = ICON_MAP[k]; break } }
  if (entry && entry.icon) {
    const im1 = iconImgDataUri(entry.icon)
    if (im1) return im1
  }
  if (entry && entry.inner) {
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + entry.inner + '</svg>'
    return '<img class="sidebar-icon" src="data:image/svg+xml,' + encodeURIComponent(svg) + '" alt="" />'
  }
  const im2 = iconImgDataUri(name)
  if (im2) return im2
  const fallback = kind === 'folder' ? 'folder' : 'file'
  const im3 = iconImgDataUri(fallback)
  if (im3) return im3
  const inner = kind === 'folder'
    ? '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
    : '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'
  const svg2 = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner + '</svg>'
  return '<img class="sidebar-icon" src="data:image/svg+xml,' + encodeURIComponent(svg2) + '" alt="" />'
}
function pageItem(abs, rel) {
  const title = readTitle(abs) || humanize(path.basename(abs, '.md'))
  const base = path.basename(abs, '.md')
  const relFull = rel.replace(/\\/g, '/')
  const relKey = relFull.replace(/\.md$/, '')
  return { text: iconFor(base, [relFull, relKey], 'file') + title, link: '/' + relKey }
}
const SKIP_DIRS = new Set(['node_modules', 'public', '.git', '.vitepress', 'Templates', 'images', 'Scripts', 'kamus'])
const LABELS = { fb: 'Food and Beverages' }

function buildItems(absDir, relDir) {
  let entries = []
  try {
    entries = fs.readdirSync(absDir, { withFileTypes: true })
  } catch {
    return []
  }
  const dirs = entries.filter(e => e.isDirectory() && !e.name.startsWith('.') && !SKIP_DIRS.has(e.name)).map(e => e.name)
    .sort((a, b) => cmp(splitNum(a), splitNum(b)))
  const files = entries.filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name)
    .sort((a, b) => cmp(splitNum(a), splitNum(b)))
  const items = []
  for (const d of dirs) {
    const children = buildItems(path.join(absDir, d), path.join(relDir, d))
    items.push({ text: iconFor(d, path.join(relDir, d).replace(/\\/g, '/'), 'folder') + humanize(d), collapsed: false, items: children })
  }
  for (const f of files) {
    items.push(pageItem(path.join(absDir, f), path.join(relDir, f)))
  }
  return items
}

function buildSidebar(root) {
  const dirs = fs.readdirSync(root, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && !SKIP_DIRS.has(e.name))
    .map(e => e.name).sort((a, b) => cmp(splitNum(a), splitNum(b)))
  return dirs.map(d => ({
    text: LABELS[d] || humanize(d),
    items: buildItems(path.join(root, d), d)
  }))
}

function firstPage(absDir) {
  const entry = fs.readdirSync(absDir, { withFileTypes: true })
    .filter(e => (e.isDirectory() && !e.name.startsWith('.') && !SKIP_DIRS.has(e.name)) || (e.isFile() && e.name.endsWith('.md')))
    .sort((a, b) => cmp(splitNum(a.name), splitNum(b.name)))
  for (const e of entry) {
    if (e.isFile()) return e.name.replace(/\.md$/, '')
    const sub = firstPage(path.join(absDir, e.name))
    if (sub !== null) return e.name + '/' + sub
  }
  return null
}

function buildNav(root) {
  const dirs = fs.readdirSync(root, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && !SKIP_DIRS.has(e.name))
    .map(e => e.name).sort((a, b) => cmp(splitNum(a), splitNum(b)))
  const items = [{ text: 'Home', link: '/' }]
  for (const d of dirs) {
    const page = firstPage(path.join(root, d))
    if (page !== null) items.push({ text: LABELS[d] || humanize(d), link: '/' + d + '/' + page })
  }
  return items
}

function extractSummary(src) {
  const lines = src.split('\n')
  let inFence = false
  const parts = []
  for (const line of lines) {
    const t = line.trim()
    if (/^ {0,3}`{3,}/.test(t)) { inFence = !inFence; continue }
    if (inFence) continue
    if (/^#/.test(t)) { if (parts.length) break; continue }
    if (!t) { if (parts.length) break; continue }
    if (/^([-*_])\s*\1\s*\1/.test(t)) continue
    if (/^!$/.test(t)) continue
    parts.push(t.replace(/[#*_`>[$()]/g, ' ').replace(/\s+/g, ' ').trim())
    if (parts.join(' ').length >= 200) break
  }
  return parts.join(' ').slice(0, 200)
}


function obsidianBlockquoteCalloutPlugin(md) {
  md.core.ruler.push('obsidian-blockquote-callouts', (state) => {
    const tokens = state.tokens;
    const LABELS = { quote: 'Quote', abstract: 'Abstract', summary: 'Summary', todo: 'Todo', success: 'Success', question: 'Question', failure: 'Failure', example: 'Example', cite: 'Cite', bug: 'Bug' };
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type !== 'blockquote_open') continue;
      let depth = 1;
      let j = i + 1;
      for (; j < tokens.length; j++) {
        if (tokens[j].type === 'blockquote_open') depth++;
        else if (tokens[j].type === 'blockquote_close') {
          depth--;
          if (depth === 0) break;
        }
      }
      const closeIdx = j;
      if (closeIdx >= tokens.length) continue;
      let firstInline = -1;
      for (let k = i + 1; k < closeIdx; k++) {
        const tk = tokens[k];
        if (tk.type === 'inline' && tk.content) { firstInline = k; break; }
      }
      if (firstInline === -1) continue;
      const full = tokens[firstInline].content;
      const nl = full.indexOf('\n');
      const firstLine = nl === -1 ? full : full.slice(0, nl);
      const m = firstLine.match(/^\s*\u005b!([A-Za-z]+)([+-]?)\u005d\s*(.*)$/);
      if (!m) continue;
      const type = m[1].toLowerCase();
      if (!LABELS[type]) continue;
      const collapsed = m[2] === '-';
      if (type === 'quote') {
        const rest = nl === -1 ? '' : full.slice(nl + 1);
        const children = [];
        state.md.inline.parse(rest, state.md, state.env, children);
        const newTok = new state.Token('inline', '', 0);
        newTok.content = rest;
        newTok.children = children;
        tokens[firstInline] = newTok;
        tok.type = 'obsidian_quote_open';
        tok.meta = { title: (m[3] || '').trim() || 'Quote' };
        tokens[closeIdx].type = 'obsidian_quote_close';
        i = closeIdx;
        continue;
      }
      const rest = nl === -1 ? '' : full.slice(nl + 1);
      const children = [];
      state.md.inline.parse(rest, state.md, state.env, children);
      const newTok = new state.Token('inline', '', 0);
      newTok.content = rest;
      newTok.children = children;
      tokens[firstInline] = newTok;
      if (m[2]) {
        tok.type = 'obsidian_callout_open';
        tok.meta = { title: (m[3] || '').trim() || LABELS[type] || type, type, collapsed };
        tokens[closeIdx].type = 'obsidian_callout_close';
      } else {
        tok.type = 'obsidian_callout_box_open';
        tok.meta = { title: (m[3] || '').trim() || LABELS[type] || type, type };
        tokens[closeIdx].type = 'obsidian_callout_box_close';
      }
      i = closeIdx;
    }
  });

  md.renderer.rules.obsidian_callout_box_open = (tokens, idx) => {
    const meta = tokens[idx].meta;
    return '<div class="custom-block ' + meta.type + '"><p class="custom-block-title">' + meta.title + '</p>\n';
  };
  md.renderer.rules.obsidian_callout_box_close = () => '</div>\n';
}

function obsidianCommentPlugin(md) {
  md.inline.ruler.before('emphasis', 'obsidian_comment', (state, silent) => {
    if (state.src.slice(state.pos, state.pos + 2) !== '%%') return false;
    const end = state.src.indexOf('%%', state.pos + 2);
    if (end === -1) return false;
    state.pos = end + 2;
    return true;
  });
}

function mermaidFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info === 'mermaid') {
      const body = tokens[idx].content;
      return '<div class="mermaid" data-src="' + encodeURIComponent(body) + '"></div>\n';
    }
    return origFence(tokens, idx, options, env, self);
  };
}


function yamlParse(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const toks = [];
  for (const l of lines) {
    if (!l.trim() || l.trim()[0] === '#') continue;
    const indent = l.match(/^ */)[0].length;
    toks.push({ indent, text: l.slice(indent) });
  }
  let pos = 0;

  function parseScalar(s) {
    const v = s.trim();
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v === 'null' || v === '~') return null;
    if (v === 'undefined') return undefined;
    if (v === '') return '';
    if (v[0] === '[') return parseInlineArray(v);
    if ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'")) {
      try { return JSON.parse(v); } catch { return v.slice(1, -1); }
    }
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    return v;
  }

  function parseInlineArray(s) {
    const inner = s.slice(1, -1);
    const parts = [];
    let cur = '', depth = 0, q = null;
    for (const ch of inner) {
      if (q) { cur += ch; if (ch === q) q = null; }
      else if (ch === '"' || ch === "'") { q = ch; cur += ch; }
      else if (ch === '[' || ch === '(') { depth++; cur += ch; }
      else if (ch === ']' || ch === ')') { depth--; cur += ch; }
      else if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts.map(p => parseScalar(p));
  }

  function parseChildren(indent) {
    if (pos >= toks.length) return null;
    if (toks[pos].indent < indent) return null;
    const real = toks[pos].indent;
    return toks[pos].text.startsWith('- ') ? parseSeq(real) : parseMap(real);
  }

  function parseMap(indent) {
    const obj = {};
    while (pos < toks.length && toks[pos].indent === indent) {
      const t = toks[pos];
      const m = t.text.match(/^([A-Za-z_][\w.-]*):(?:\s+(.*))?$/);
      if (!m) { pos++; continue; }
      const rest = m[2];
      if (rest !== undefined && rest.trim() !== '') { obj[m[1]] = parseScalar(rest); pos++; }
      else { pos++; obj[m[1]] = parseChildren(indent + 1); }
    }
    return obj;
  }

  function parseSeq(indent) {
    const arr = [];
    while (pos < toks.length && toks[pos].indent === indent && toks[pos].text.startsWith('- ')) {
      const m = toks[pos].text.slice(2).match(/^([A-Za-z_][\w.-]*):(?:\s+(.*))?$/);
      if (!m) { arr.push(parseScalar(toks[pos].text.slice(2))); pos++; continue; }
      const item = {};
      const rest = m[2];
      if (rest !== undefined && rest.trim() !== '') { item[m[1]] = parseScalar(rest); pos++; }
      else { pos++; item[m[1]] = parseChildren(indent + 2); }
      while (pos < toks.length && toks[pos].indent > indent) {
        const t = toks[pos];
        if (t.indent !== indent + 2) { pos++; continue; }
        const mm = t.text.match(/^([A-Za-z_][\w.-]*):(?:\s+(.*))?$/);
        if (!mm) { pos++; continue; }
        const r2 = mm[2];
        if (r2 !== undefined && r2.trim() !== '') { item[mm[1]] = parseScalar(r2); pos++; }
        else { pos++; item[mm[1]] = parseChildren(indent + 3); }
      }
      arr.push(item);
    }
    return arr;
  }

  return parseMap(0);
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const CHART_PALETTE = ['#0ea5e9', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444', '#3b82f6'];

function hexToRgba(hex, a) {
  const h = String(hex || '').replace('#', '');
  if (!h || !/^[0-9a-fA-F]+$/.test(h) || (h.length !== 3 && h.length !== 6)) return hex;
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + a + ')';
}

function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '');
  if (!h || !/^[0-9a-fA-F]+$/.test(h) || (h.length !== 3 && h.length !== 6)) return null;
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function softenHex(hex, amt) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const k = Math.max(0, Math.min(1, amt));
  const mixed = rgb.map(v => Math.round(v + (255 - v) * k));
  return 'rgb(' + mixed.join(', ') + ')';
}

function rgbaOf(hex, a) {
  const base = softenHex(hex, 0.35);
  const rgb = base.match(/\d+/g);
  return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + a + ')';
}

function obsidianChartConfig(yaml) {
  const type = String(yaml.type || 'bar').toLowerCase();
  const labels = yaml.labels || [];
  const series = yaml.series || [];
  const datasets = [];
  const opts = { responsive: true, maintainAspectRatio: true };
  const scales = {};
  const isFlat = type === 'pie' || type === 'doughnut' || type === 'polararea' || type === 'polar-area';

  if (isFlat) {
    const s = series[0] || {};
    const rawColors = Array.isArray(s.color) && s.color.length ? s.color : (s.color ? [s.color] : CHART_PALETTE);
    const colors = rawColors.map((c, i) => c || CHART_PALETTE[i % CHART_PALETTE.length]);
    datasets.push({
      data: s.data || [],
      backgroundColor: colors.map(c => rgbaOf(c, 0.8)),
      borderColor: colors.map(c => softenHex(c, 0.1)),
      borderWidth: 2
    });
  } else if (type === 'scatter') {
    for (const s of series) {
      const color = s.color || CHART_PALETTE[0];
      datasets.push({
        label: s.title,
        data: s.data || [],
        showLine: false,
        pointRadius: 4,
        pointBackgroundColor: rgbaOf(color, 0.85),
        pointBorderColor: rgbaOf(color, 0.85)
      });
    }
  } else {
    for (let i = 0; i < series.length; i++) {
      const s = series[i];
      const color = s.color || CHART_PALETTE[i % CHART_PALETTE.length];
      const ds = {
        label: s.title,
        data: s.data || [],
        tension: yaml.tension !== undefined ? yaml.tension : (type === 'line' ? 0.3 : 0),
        fill: s.fill !== undefined ? s.fill : (yaml.fill !== undefined ? yaml.fill : false),
        borderWidth: 2
      };
      if (type === 'bar') {
        ds.backgroundColor = rgbaOf(color, 0.5);
        ds.borderColor = rgbaOf(color, 0.85);
      } else {
        ds.borderColor = rgbaOf(color, 0.9);
        ds.pointBackgroundColor = rgbaOf(color, 0.9);
        ds.pointBorderColor = rgbaOf(color, 0.9);
        ds.backgroundColor = rgbaOf(color, 0.25);
      }
      datasets.push(ds);
    }
  }

  if (yaml.beginAtZero) {
    scales.y = { beginAtZero: true };
    if (type === 'radar') scales.r = { beginAtZero: true };
  }
  if (Object.keys(scales).length) opts.scales = scales;
  if (datasets.length > 1 || (datasets[0] && datasets[0].label)) {
    opts.plugins = { legend: { display: true } };
  }

  return { type: type === 'polararea' ? 'polarArea' : type, data: { labels, datasets }, options: opts, width: yaml.width || '80%' };
}

function chartFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info !== 'chart') return origFence(tokens, idx, options, env, self);
    let yaml;
    try {
      yaml = yamlParse(tokens[idx].content);
      if (!yaml || typeof yaml !== 'object' || Array.isArray(yaml)) throw new Error('bad yaml');
    } catch (e) {
      return '<pre class="chart-block chart-error"><code>' + escHtml(tokens[idx].content) + '</code></pre>\n';
    }
    const cfg = obsidianChartConfig(yaml);
    return '<div class="chart-block" data-chart="' + escHtml(JSON.stringify(cfg)) + '"><canvas></canvas></div>\n';
  };
}

function smartImgPlugin(md) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  md.renderer.rules.image = function (tokens, idx, options, env, self) {
    const token = tokens[idx];
    const src = token.attrGet('src') || '';
    const alt = token.attrGet('alt') || '';
    const width = token.attrGet('width');
    let html = '<SmartImg src="' + esc(src) + '" alt="' + esc(alt) + '"';
    if (width) html += ' width="' + esc(width) + '"';
    html += '></SmartImg>';
    return html;
  };
}

function obsidianTabsFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info !== 'tabs') return origFence(tokens, idx, options, env, self);
    const src = tokens[idx].content.replace(/\r/g, '').split('\n');
    const tabs = [];
    let cur = null;
    for (const line of src) {
      const m = line.match(/^tab:\s*(.*)$/);
      if (m) {
        if (cur) tabs.push(cur);
        cur = { label: (m[1] || '').trim() || 'Tab', body: [] };
      } else if (cur) {
        cur.body.push(line);
      }
    }
    if (cur) tabs.push(cur);
    if (!tabs.length) return '<pre><code>' + escHtml(tokens[idx].content) + '</code></pre>\n';
    const payload = tabs.map(t => ({ label: t.label, html: md.render(t.body.join('\n')) }));
    let json = JSON.stringify(payload);
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
    return '<Tabs :tabs=\'' + json + '\' />\n';
  };
}


function parseTimeline(src) {
  const events = [];
  let cur = null;
  let state = 0;
  for (const raw of src.replace(/\r/g, '').split('\n')) {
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

function timelineFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info !== 'timeline') return origFence(tokens, idx, options, env, self);
    const events = parseTimeline(tokens[idx].content);
    if (!events.length) return '<pre class="timeline-error"><code>' + escHtml(tokens[idx].content) + '</code></pre>\n';
    let out = '<div class="timeline">';
    events.forEach((ev, idx) => {
      out += '<div class="timeline-event">';
      out += '<div class="timeline-side"><div class="timeline-dot"></div>';
      if (idx < events.length - 1) out += '<div class="timeline-line"></div>';
      out += '</div>';
      out += '<div class="timeline-body">';
      if (ev.date) out += '<div class="timeline-date">' + escHtml(ev.date) + '</div>';
      if (ev.title) out += '<div class="timeline-title">' + escHtml(ev.title) + '</div>';
      out += '<div class="timeline-content">' + md.render(ev.content) + '</div>';
      out += '</div></div>';
    });
    out += '</div>\n';
    return out;
  };
}
function parseSteps(src) {
  const events = [];
  let cur = null;
  let state = 0;
  for (const raw of src.replace(/\r/g, '').split('\n')) {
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

function stepsFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info !== 'steps') return origFence(tokens, idx, options, env, self);
    const events = parseSteps(tokens[idx].content);
    if (!events.length) return '<pre class="steps-error"><code>' + escHtml(tokens[idx].content) + '</code></pre>\n';
    let out = '<div class="steps-block">';
    events.forEach((ev, idx) => {
      out += '<div class="steps-event">';
      out += '<div class="steps-side"><div class="steps-num">' + (idx + 1) + '</div>';
      if (idx < events.length - 1) out += '<div class="steps-line"></div>';
      out += '</div>';
      out += '<div class="steps-body">';
      if (ev.title) out += '<div class="steps-title">' + escHtml(ev.title) + '</div>';
      out += '<div class="steps-content">' + md.render(ev.content) + '</div>';
      out += '</div></div>';
    });
    out += '</div>\n';
    return out;
  };
}
function diffFencePlugin(md) {
  const origFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const info = tokens[idx].info.trim().split(/\s+/)[0];
    if (info !== 'diff') return origFence(tokens, idx, options, env, self);
    const BT = String.fromCharCode(96);
    const TL = String.fromCharCode(126);
    const lines = tokens[idx].content.replace(/\r/g, '').split('\n');
    const items = [];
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
    let out = '<div class="sdf">';
    for (const item of items) {
      if (item.type === 'title') {
        out += '<div class="sdf-title">' + escHtml(item.text) + '</div>';
      } else if (item.type === 'code') {
        out += '<div class="sdf-code">' + md.render(item.text) + '</div>';
      } else {
        out += '<div class="sdf-line sdf-' + item.type + '"><span class="sdf-sign">' + item.sign + '</span><div class="sdf-text markdown-rendered">' + md.render(item.text) + '</div></div>';
      }
    }
    out += '</div>\n';
    return out;
  };
}

export default defineConfig({

  vite: {
    plugins: [kamusPlugin(), rootImagesPlugin()],
    vue: {
      template: { compilerOptions: { isCustomElement: tag => ['center', 'u', 'kbd', 'details', 'summary'].includes(tag) } }
    }
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['script', {}, "(function(){try{var m=localStorage.getItem('vp-theme-ext');if(m==='svelte'||!m){document.documentElement.setAttribute('data-svelte-theme','svelte');}}catch(e){}})();"],
['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/eb-garamond-latin-400-normal.woff2', crossorigin: '' }],
['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/eb-garamond-latin-500-normal.woff2', crossorigin: '' }],
['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/fira-mono-latin-400-normal.woff2', crossorigin: '' }],
  ],
  srcExclude: ['Templates/**', 'Scripts/**', 'kamus/**', '**/*.bak'],
  markdown: {
    config: (md) => {
      md.use(markdownSteps)
      md.use(obsidianEmbedPlugin)
      md.use(obsidianCalloutPlugin)
md.use(obsidianBlockquoteCalloutPlugin)
md.use(obsidianCommentPlugin)
md.use(markdownItSub)
md.use(markdownItSup)
md.use(markdownItMark)
md.use(markdownItFootnote)
        md.use(markdownItTaskLists, { enabled: true })
md.use(katex, { throwOnError: false })
md.use(mermaidFencePlugin)
md.use(chartFencePlugin)
md.use(obsidianTabsFencePlugin)
md.use(smartImgPlugin)
md.use(timelineFencePlugin)
md.use(stepsFencePlugin)
md.use(diffFencePlugin)
    }
  },

  title: "Hotel Knowledge",
  description: "Hotel Knowledge Base",
  transformPageData(pageData) {
    if (!pageData.filePath) return
    const abs = path.join(ROOT, pageData.filePath)
    try {
      const src = fs.readFileSync(abs, 'utf-8')
      if (!pageData.frontmatter.description) {
        const summary = extractSummary(src)
        if (summary) pageData.description = summary
      }
    } catch {}
  },
  themeConfig: {
    nav: buildNav(ROOT),
    sidebar: buildSidebar(ROOT),
    logo: '/favicon.svg',
    editLink: {
      pattern: 'https://github.com/kLinQin/eggs-doc/edit/main/:path',
      text: 'Edit this page'
    },
    lastUpdated: {
    text: 'Last updated',
    formatOptions: {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }
  },
    outline: [2, 3],
    search: {
      provider: 'local',
      options: {
        detailedView: true
      }
    },




  }
})
