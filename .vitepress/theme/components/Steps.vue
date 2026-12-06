<script setup>
defineProps({
  events: { type: Array, required: true }
})
</script>

<template>
  <div class="steps-block">
    <div v-for="(ev, i) in events" :key="i" class="steps-event">
      <div class="steps-side">
        <div class="steps-num">{{ i + 1 }}</div>
        <div v-if="i < events.length - 1" class="steps-line"></div>
      </div>
      <div class="steps-body">
        <div v-if="ev.title" class="steps-title">{{ ev.title }}</div>
        <div v-if="ev.html" class="steps-content" v-html="ev.html"></div>
      </div>
    </div>
  </div>
</template>
