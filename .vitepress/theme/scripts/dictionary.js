const DICT_URL = '/kamus/kamus.md';
let dict = new Map();
let loaded = false;
let lastHash = '';

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return String(h);
}

function escapeRe(s) {
  return s.split('').map((ch) => '\\.[]{}()*+-?^$|'.includes(ch) ? '\\' + ch : ch).join('');
}

async function loadDict() {
  try {
    const res = await fetch(DICT_URL + '?t=' + Date.now());
    const text = await res.text();
    const map = new Map();
    for (const line of text.split(/\r?\n/)) {
      const i = line.indexOf('::');
      if (i < 1) continue;
      const term = line.slice(0, i).trim();
      const def = line.slice(i + 2).trim();
      if (term && def && !map.has(term)) map.set(term, def);
    }
    dict = map;
    lastHash = hashStr(text);
  } catch (e) {
    console.warn('[Dictionary] gagal baca', DICT_URL, e.message);
  }
  loaded = true;
}

function apply(root) {
  if (typeof document === 'undefined') return;
  if (!loaded || !dict.size || !root) return;
  root.querySelectorAll('.dict-word').forEach((el) => {
    el.replaceWith(document.createTextNode(el.textContent || ''));
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.parentElement && node.parentElement.closest('pre, code, .dict-word, a, .header-anchor, h1, h2, h3, h4, h5, h6')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const terms = [...dict.keys()].sort((a, b) => b.length - a.length);
  if (!terms.length) return;
  const re = new RegExp('\\b(?:' + terms.map(escapeRe).join('|') + ')\\b', 'gi');
  for (const node of nodes) {
    const text = node.nodeValue;
    let last = 0;
    let m;
    const frag = document.createDocumentFragment();
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const span = document.createElement('span');
      span.className = 'dict-word';
      span.textContent = m[0];
      span.title = dict.get(m[0]) || dict.get(m[0].toLowerCase()) || '';
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last === 0) continue;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
}

let popupEl = null;

function hidePopup() {
  if (popupEl) {
    popupEl.remove();
    popupEl = null;
  }
}

function showPopup(wordEl) {
  hidePopup();
  const term = wordEl.textContent;
  const def = dict.get(term) || dict.get(term.toLowerCase());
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
  popupEl = popup;
}

async function pollDict() {
  try {
    const res = await fetch(DICT_URL + '?t=' + Date.now());
    const text = await res.text();
    const h = hashStr(text);
    if (h === lastHash) return;
    const map = new Map();
    for (const line of text.split(/\r?\n/)) {
      const i = line.indexOf('::');
      if (i < 1) continue;
      const term = line.slice(0, i).trim();
      const def = line.slice(i + 2).trim();
      if (term && def && !map.has(term)) map.set(term, def);
    }
    dict = map;
    lastHash = h;
    hidePopup();
    apply(document.querySelector('.vp-doc'));
  } catch (e) {
    /* silence */
  }
}

export async function initDictionary() {
  if (typeof document === 'undefined') return;
  await loadDict();
  apply(document.querySelector('.vp-doc'));
  if (import.meta.env && import.meta.env.DEV) {
    setInterval(pollDict, 3000);
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('mousedown', (evt) => {
    if (!popupEl) return;
    const t = evt.target;
    const inside = popupEl.contains(t);
    const onWord = !!(t.closest && t.closest('.dict-word'));
    if (!inside && !onWord) hidePopup();
  }, true);
  document.addEventListener('click', (evt) => {
    const target = evt.target.closest('.dict-word');
    if (target) {
      evt.preventDefault();
      showPopup(target);
    } else {
      hidePopup();
    }
  });
  document.addEventListener('wheel', hidePopup, true);
  document.addEventListener('scroll', hidePopup, true);
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Escape') hidePopup();
  });
}
