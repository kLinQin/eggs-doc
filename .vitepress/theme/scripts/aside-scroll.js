export function asideAutoScroll() {
  if (typeof document === 'undefined') return
  const container = document.querySelector('.VPDoc .aside-container')
  if (!container) return
  if (container.scrollHeight <= container.clientHeight) return
  const target = container.querySelector('.VPDocAsideOutline .outline-link.active')
  if (!target) return
  const cRect = container.getBoundingClientRect()
  const tRect = target.getBoundingClientRect()
  const pad = 24
  if (tRect.top < cRect.top + pad) {
    container.scrollTop -= (cRect.top + pad) - tRect.top
  } else if (tRect.bottom > cRect.bottom - pad) {
    container.scrollTop += tRect.bottom - (cRect.bottom - pad)
  }
}

export function bindAsideAutoScroll() {
  if (typeof window === 'undefined') return
  let ticking = false
  const run = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => { asideAutoScroll(); ticking = false })
  }
  window.addEventListener('scroll', run, { passive: true })
  window.addEventListener('resize', run, { passive: true })
  window.addEventListener('load', run, { passive: true })
}
