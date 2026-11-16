<script setup>
import { ref, onMounted } from 'vue'

const fonts = [
  { id: 'sans',  label: 'Sans',        value: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'serif', label: 'Serif',       value: "Georgia, 'Times New Roman', serif" },
  { id: 'mono',  label: 'Mono',        value: "'Fira Code', ui-monospace, monospace" },
  { id: 'garamond', label: 'EB Garamond', value: "'EB Garamond', Georgia, serif" }
]

const currentFont = ref('sans')
const fontSize = ref(16)
const open = ref(false)

function applyFont(id) {
  const f = fonts.find(x => x.id === id) || fonts[0]
  currentFont.value = f.id
  document.documentElement.style.setProperty('--vp-font-family-base', f.value)
  localStorage.setItem('vp-font-family', f.id)
}

function applySize(e) {
  const val = Number(e.target.value)
  fontSize.value = val
  document.documentElement.style.setProperty('--vp-font-size-base', val + 'px')
  document.body.style.fontSize = val + 'px'
  localStorage.setItem('vp-font-size', val)
}

onMounted(() => {
  applyFont(localStorage.getItem('vp-font-family') || 'sans')
  const savedSize = localStorage.getItem('vp-font-size') || '16'
  fontSize.value = Number(savedSize)
  document.documentElement.style.setProperty('--vp-font-size-base', savedSize + 'px')
  document.body.style.fontSize = savedSize + 'px'
})
</script>

<template>
  <div class="FontChanger">
    <button class="btn" @click="open = !open" title="Typography" aria-label="Typography settings">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="4 7 4 4 20 4 20 7"/>
        <line x1="9" y1="20" x2="15" y2="20"/>
        <line x1="12" y1="4" x2="12" y2="20"/>
      </svg>
    </button>
    <div v-if="open" class="menu">
      <div class="group-title">Font Family</div>
      <ul>
        <li
          v-for="f in fonts" :key="f.id"
          :class="{ active: currentFont === f.id }"
          @click="applyFont(f.id); open = false"
        >{{ f.label }}</li>
      </ul>
      <div class="divider"></div>
      <div class="group-title">Font Size ({{ fontSize }}px)</div>
      <div class="slider-wrapper">
        <input type="range" min="14" max="24" step="1" :value="fontSize" @input="applySize" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.FontChanger { display: flex; justify-content: center; align-items: center; width: 36px; height: 36px; position: relative; }
.btn { display: flex; justify-content: center; align-items: center; width: 36px; height: 36px; padding: 0; background: transparent; border: none; color: var(--vp-c-text-2); cursor: pointer; transition: color 0.25s; }
.btn:hover { color: var(--vp-c-text-1); }
.btn svg { width: 20px; height: 20px; }
.menu { position: absolute; right: 0; top: 100%; margin-top: 6px; background: var(--vp-c-bg-elv); border: 1px solid var(--vp-c-border); border-radius: 4px; min-width: 180px; padding: 6px 0; z-index: 100; }
.group-title { font-size: 12px; font-weight: 600; color: var(--vp-c-text-2); padding: 4px 12px; text-transform: uppercase; letter-spacing: 0.5px; }
.menu ul { list-style: none; padding: 0; margin: 0; }
.menu li { padding: 6px 12px; cursor: pointer; font-size: 14px; color: var(--vp-c-text-1); }
.menu li:hover { background: var(--vp-c-bg-soft); }
.menu li.active { color: var(--vp-c-brand-1); font-weight: 600; }
.divider { height: 1px; background: var(--vp-c-divider); margin: 6px 0; }
.slider-wrapper { padding: 8px 12px; }
input[type=range] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 4px;
  background: var(--vp-c-divider);
  outline: none;
  cursor: pointer;
}
input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  border: 2px solid var(--vp-c-bg);
  box-shadow: 0 0 0 1px var(--vp-c-brand-1);
  cursor: pointer;
}
input[type=range]::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 2px solid var(--vp-c-bg);
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  box-shadow: 0 0 0 1px var(--vp-c-brand-1);
  cursor: pointer;
}
input[type=range]::-moz-range-progress {
  height: 4px;
  border-radius: 4px;
  background: var(--vp-c-brand-1);
}
</style>
