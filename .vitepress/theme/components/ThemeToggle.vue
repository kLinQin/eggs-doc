<script setup>
import { ref, onMounted } from 'vue'
import { useData } from 'vitepress'

const { isDark } = useData()
const mounted = ref(false)
const mode = ref('light')

const STORAGE_KEY = 'vp-theme-ext'

function applyMode(m) {
  mode.value = m
  if (m === 'svelte') {
    isDark.value = true
    if (typeof document !== 'undefined') document.documentElement.setAttribute('data-svelte-theme', 'svelte')
  } else {
    isDark.value = m === 'dark'
    if (typeof document !== 'undefined') document.documentElement.removeAttribute('data-svelte-theme')
  }
  try { localStorage.setItem(STORAGE_KEY, m) } catch {}
}

function cycle() {
  const order = ['light', 'dark', 'svelte']
  const next = order[(order.indexOf(mode.value) + 1) % order.length]
  applyMode(next)
}

onMounted(() => {
  mounted.value = true
  let saved = 'light'
  try { saved = localStorage.getItem(STORAGE_KEY) || '' } catch {}
  if (saved === 'svelte') applyMode('svelte')
  else if (saved === 'dark') applyMode('dark')
  else if (saved === 'light') applyMode('light')
  else applyMode('svelte')
})

const label = () => {
  if (mode.value === 'svelte') return 'Svelte theme — click for light'
  if (mode.value === 'dark') return 'Dark theme — click for Svelte'
  return 'Light theme — click for dark'
}
</script>

<template>
  <button
    type="button"
    class="theme-toggle-btn"
    :title="mounted ? label() : 'Toggle theme'"
    :aria-label="mounted ? label() : 'Toggle theme'"
    @click="cycle"
  >
    <svg v-if="mounted && mode === 'svelte'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M19.5 3.5c-1.9-1.9-5-1.9-6.9 0L4.8 11.3a4.5 4.5 0 0 0 0 6.4 4.4 4.4 0 0 0 3.2 1.3c1.2 0 2.4-.5 3.3-1.4l1.9-1.9-1.7-1.7-1.9 1.9a2 2 0 0 1-2.8 0 2 2 0 0 1 0-2.8l7.8-7.8a2 2 0 0 1 2.8 0 2 2 0 0 1 0 2.8l-1.9 1.9 1.7 1.7 1.9-1.9c1.9-1.9 1.9-5 0-6.9zM8.9 14.9a2 2 0 0 0 2.8 0l7.8-7.8a2 2 0 0 0-2.8-2.8l-1.9 1.9-1.7-1.7 1.9-1.9c1.9-1.9 5-1.9 6.9 0 1.9 1.9 1.9 5 0 6.9l-7.8 7.8c-.9.9-2.1 1.4-3.3 1.4-1.2 0-2.4-.5-3.3-1.4a4.5 4.5 0 0 1 0-6.4l7.8-7.8 1.7 1.7-7.8 7.8a2 2 0 0 0 0 2.8z"/>
    </svg>
    <svg v-else-if="mounted && mode === 'dark'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
    </svg>
    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  background: transparent;
  border: none;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.25s;
}
.theme-toggle-btn:hover {
  color: var(--vp-c-text-1);
}
.theme-toggle-btn svg {
  width: 20px;
  height: 20px;
}
</style>
