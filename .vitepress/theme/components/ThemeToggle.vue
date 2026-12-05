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
    <svg v-if="mounted && mode === 'svelte'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 5h4"/><path d="M20 3v4"/><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>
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
