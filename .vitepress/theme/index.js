import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/eb-garamond/400-italic.css'
import FontChanger from './components/FontChanger.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import ScreenActions from './components/ScreenActions.vue'
import 'markdown-it-steps/style.css'
import 'katex/dist/katex.min.css'
import mermaid from 'mermaid'
import './style.css'


function initTabs(root) {
  if (typeof document === 'undefined') return;
  const doc = root || document;
  doc.querySelectorAll('.md-tabs').forEach(el => {
    if (el.__tabsInit) return;
    el.__tabsInit = true;
    const ownPanels = Array.prototype.slice.call(el.querySelectorAll(':scope > .md-tabs-panel'));
    if (!ownPanels.length) return;
    const nav = document.createElement('div');
    nav.className = 'md-tabs-nav';
    function measure() {
      let maxH = 0;
      ownPanels.forEach(p => { maxH = Math.max(maxH, p.offsetHeight); });
      ownPanels.forEach(p => { p.style.minHeight = maxH + 'px'; });
      return maxH;
    }
    function select(i) {
      nav.querySelectorAll('.md-tabs-btn').forEach((b, bi) => b.classList.toggle('active', bi === i));
      ownPanels.forEach((p, pi) => { p.style.display = pi === i ? '' : 'none'; });
    }
    ownPanels.forEach((p, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-tabs-btn';
      btn.textContent = p.getAttribute('data-label') || ('Tab ' + (i + 1));
      btn.addEventListener('click', () => select(i));
      nav.appendChild(btn);
    });
    el.insertBefore(nav, el.firstChild);
    measure();
    select(0);
    window.addEventListener('load', () => measure());
    ownPanels.forEach(p => {
      p.querySelectorAll('img').forEach(img => img.addEventListener('load', () => measure()));
    });
  });
}

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h('div', { class: 'nav-actions' }, [h(ThemeToggle), h(FontChanger)]),
      'nav-screen-content-after': () => h(ScreenActions),
    })
  },
  enhanceApp({ app, router }) {
    
function initMermaid() {
  if (typeof document === 'undefined') return;
  mermaid.initialize({ startOnLoad: false, theme: (document.documentElement.classList.contains('dark') ? 'dark' : 'default') });
  document.querySelectorAll('.mermaid').forEach((el, i) => {
    if (el.dataset.rendered) return;
    el.dataset.rendered = '1';
    const id = 'mermaid-' + Date.now() + '-' + i;
    const src = el.dataset.src ? decodeURIComponent(el.dataset.src) : el.textContent.trim();
    if (!src) return;
    mermaid.render(id, src).then(res => { el.innerHTML = res.svg; }).catch(() => {});
  });
}

const boot = () => {
      if (typeof document === 'undefined') return
      initTabs()
      initMermaid()
      const iv2 = setInterval(() => {
        initMermaid()
        if (!document.querySelectorAll('.mermaid').length) clearInterval(iv2)
      }, 300)
      setTimeout(() => clearInterval(iv2), 10000)
      const iv = setInterval(() => {
        initTabs()
        if (!document.querySelectorAll('.md-tabs-panel').length) clearInterval(iv)
      }, 200)
      setTimeout(() => clearInterval(iv), 8000)
    }
    boot()
    const toggleHomeScroll = () => {
      if (typeof document === 'undefined') return
      const p = window.location.pathname.replace(/\/$/, '') || '/'
      const isHome = p === '/' || p === '/index.html'
      document.body.classList.toggle('home-no-scroll', isHome)
    }
    toggleHomeScroll()
    const featuresIndicator = () => {
      if (typeof document === 'undefined') return
      const tryInject = () => {
        const items = document.querySelector('.VPFeatures .items')
        if (!items) return false
        if (items.querySelector('.features-dots')) return true
        const cards = Array.from(items.querySelectorAll(':scope > .item'))
        if (cards.length < 2) return false
        const dots = document.createElement('div')
        dots.className = 'features-dots'
        cards.forEach((_, i) => {
          const d = document.createElement('span')
          d.className = 'features-dot' + (i === 0 ? ' active' : '')
          d.addEventListener('click', () => {
            cards[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
          })
          dots.appendChild(d)
        })
        items.parentElement.appendChild(dots)
        const sync = () => {
          const w = items.clientWidth
          const idx = Math.round(items.scrollLeft / w)
          dots.querySelectorAll('.features-dot').forEach((d, i) => d.classList.toggle('active', i === idx))
        }
        items.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true })
        return true
      }
      if (tryInject()) return
      let tries = 0
      const iv = setInterval(() => {
        tries++
        if (tryInject() || tries > 40) clearInterval(iv)
      }, 200)
    }
    featuresIndicator()
    const asideAutoScroll = () => {
      if (typeof document === 'undefined') return
      const container = document.querySelector('.VPDoc .aside-container')
      const marker = document.querySelector('.VPDocAsideOutline .outline-marker')
      if (!container || !marker) return
      if (container.scrollHeight <= container.clientHeight) return
      const cRect = container.getBoundingClientRect()
      const mRect = marker.getBoundingClientRect()
      const pad = 40
      if (mRect.top < cRect.top + pad) {
        container.scrollTop -= (cRect.top + pad) - mRect.top
      } else if (mRect.bottom > cRect.bottom - pad) {
        container.scrollTop += mRect.bottom - (cRect.bottom - pad)
      }
    }
    if (typeof window !== 'undefined') {
      let ticking = false
      window.addEventListener('scroll', () => {
        if (ticking) return
        ticking = true
        requestAnimationFrame(() => { asideAutoScroll(); ticking = false })
      }, { passive: true })
    }
    const __origRoute = router.onAfterRouteChanged
    router.onAfterRouteChanged = () => {
      if (__origRoute) __origRoute()
      boot()
      toggleHomeScroll()
      initMermaid()
    }
  },
}
