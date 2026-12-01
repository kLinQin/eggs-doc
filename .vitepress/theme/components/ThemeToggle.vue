<script setup>
import { ref, onMounted } from 'vue'
import { useData } from 'vitepress'

const { isDark } = useData()
const mounted = ref(false)

onMounted(() => { mounted.value = true })

function toggle() {
  isDark.value = !isDark.value
}

const label = () => isDark.value ? 'Switch to light mode' : 'Switch to dark mode'
</script>

<template>
  <button
    type="button"
    class="theme-toggle-btn"
    :title="mounted ? label() : 'Toggle theme'"
    :aria-label="mounted ? label() : 'Toggle theme'"
    @click="toggle"
  >
    <svg v-if="mounted && isDark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
