<script setup>
import { ref, onMounted, watch } from 'vue'

const fonts = [
  { id: 'sans',  label: 'Sans',        value: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'serif', label: 'Serif',       value: "Georgia, 'Times New Roman', serif" },
  { id: 'mono',  label: 'Mono',        value: "'Fira Code', ui-monospace, monospace" },
  { id: 'garamond', label: 'EB Garamond', value: "'EB Garamond', Georgia, serif" }
]

const current = ref('sans')
const open = ref(false)

function apply(id) {
  const f = fonts.find(x => x.id === id) || fonts[0]
  current.value = f.id
  document.documentElement.style.setProperty('--vp-font-family-base', f.value)
  localStorage.setItem('vp-font-family', f.id)
}

onMounted(() => {
  const saved = localStorage.getItem('vp-font-family') || 'sans'
  apply(saved)
})

watch(current, v => apply(v))
</script>

<template>
  <div class="FontChanger">
    <button class="btn" @click="open = !open" title="Font" aria-label="Font changer">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="4 7 4 4 20 4 20 7"/>
        <line x1="9" y1="20" x2="15" y2="20"/>
        <line x1="12" y1="4" x2="12" y2="20"/>
      </svg>
    </button>
    <ul v-if="open" class="menu">
      <li
        v-for="f in fonts"
        :key="f.id"
        :class="{ active: current === f.id }"
        @click="apply(f.id); open = false"
      >{{ f.label }}</li>
    </ul>
  </div>
</template>

<style scoped>
.FontChanger {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  position: relative;
}
.btn {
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
.btn:hover {
  color: var(--vp-c-text-1);
}
.btn svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}
.menu {
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 6px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-border);
  border-radius: 4px;
  min-width: 140px;
  padding: 4px 0;
  z-index: 100;
  list-style: none;
}
.menu li {
  padding: 6px 12px;
  cursor: pointer;
  font-size: 14px;
  color: var(--vp-c-text-1);
}
.menu li:hover {
  background: var(--vp-c-bg-soft);
}
.menu li.active {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
</style>
