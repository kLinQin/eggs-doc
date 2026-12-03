export function toggleHomeScroll() {
  if (typeof document === 'undefined') return
  const p = window.location.pathname.replace(/\/$/, '') || '/'
  const isHome = p === '/' || p === '/index.html'
  document.body.classList.toggle('home-no-scroll', isHome)
}

export function featuresIndicator() {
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
