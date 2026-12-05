<template>
  <figure class="smart-img" :class="{ 'is-expanded': expanded }">
    <div ref="frameEl" class="smart-img-frame" :style="frameStyle">
      <img ref="imgEl" :src="src" :alt="alt" :style="imgStyle" @load="recalc" @error="recalc" />
    </div>
    <button
      type="button"
      class="smart-img-btn"
      :aria-label="expanded ? 'Sembunyikan sebagian gambar' : 'Lihat bagian gambar yang terpotong'"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <span v-if="!expanded" class="smart-img-icon" v-html="expandSvg"></span>
      <span v-else class="smart-img-icon" v-html="compressSvg"></span>
    </button>
  </figure>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
})

const frameEl = ref(null)
const imgEl = ref(null)
const expanded = ref(false)
const expandSvg = ref('')
const compressSvg = ref('')

function loadIcon(name) {
  return fetch('/icons/' + name).then(r => r.text()).catch(() => '')
}

const naturalW = ref(0)
const naturalH = ref(0)
const displayW = ref(0)

function recalc() {
  const img = imgEl.value
  if (img && img.naturalWidth && img.naturalHeight) {
    naturalW.value = img.naturalWidth
    naturalH.value = img.naturalHeight
  }
  const frame = frameEl.value
  if (frame) displayW.value = frame.clientWidth
}

function onResize() {
  recalc()
}

onMounted(async () => {
  recalc()
  expandSvg.value = await loadIcon('maximize-2.svg')
  compressSvg.value = await loadIcon('minimize-2.svg')
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

const fullH = computed(() => {
  if (!naturalW.value || !naturalH.value) return 0
  return (displayW.value / naturalW.value) * naturalH.value
})

const imgStyle = computed(() => ({
  height: fullH.value ? fullH.value + 'px' : 'auto',
}))

const frameStyle = computed(() => {
  if (!fullH.value) return {}
  const h = expanded.value ? fullH.value : fullH.value * 0.6
  return { height: h + 'px' }
})
</script>

<style scoped>
.smart-img {
  position: relative;
  margin: 16px 0;
  border: 1px solid var(--vp-custom-block-tip-border);
  background: var(--vp-custom-block-tip-bg);
  border-radius: 4px;
  overflow: hidden;
}
.smart-img-frame {
  overflow: hidden;
}
.smart-img-frame img {
  display: block;
  width: 100%;
  height: auto;
}
.smart-img-btn {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
  opacity: 0.85;
  transition: opacity 0.2s;
}
.smart-img-btn:hover {
  opacity: 1;
}
.smart-img-btn .smart-img-icon {
  display: flex;
  width: 16px;
  height: 16px;
  color: hsl(12, 93%, 43%);
}
.dark .smart-img-btn .smart-img-icon {
  color: #d97757;
}
:root[data-svelte-theme="svelte"] .smart-img-btn .smart-img-icon {
  color: hsl(12, 94%, 62%);
}
.smart-img-btn .smart-img-icon :deep(svg) {
  width: 100%;
  height: 100%;
}
</style>
