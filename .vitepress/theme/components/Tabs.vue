<script setup>
import { ref } from 'vue'
defineProps({ tabs: { type: Array, required: true } })
const active = ref(0)
</script>

<template>
  <div class="tabs-container tabs-border-hover tabs-nav-top tabs-nav-one">
    <div class="tabs-nav">
      <div class="tabs-nav-item-wrapper">
        <div v-for="(t, i) in tabs" :key="i" class="tabs-nav-item" :class="{ 'tabs-nav-item-active': i === active }" role="tab" :aria-selected="i === active ? 'true' : 'false'" @click="active = i">
          <div class="tabs-nav-item-md"><p dir="auto">{{ t.label }}</p></div>
        </div>
      </div>
    </div>
    <div class="tabs-contents">
      <div v-for="(t, i) in tabs" :key="i" class="tabs-content" :class="{ 'tabs-content-active': i === active }" role="tabpanel" v-html="t.html"></div>
    </div>
  </div>
</template>
