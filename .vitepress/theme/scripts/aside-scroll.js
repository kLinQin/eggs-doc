export function asideAutoScroll() {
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

export function bindAsideAutoScroll() {
  if (typeof window !== 'undefined') {
    let ticking = false
    window.addEventListener('scroll', () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { asideAutoScroll(); ticking = false })
    }, { passive: true })
  }
}
