<script setup>
defineProps({
  events: { type: Array, required: true }
})
</script>

<template>
  <div class="timeline">
    <div v-for="(ev, i) in events" :key="i" class="timeline-event">
      <div class="timeline-side">
        <div class="timeline-dot"></div>
        <div v-if="i < events.length - 1" class="timeline-line"></div>
      </div>
      <div class="timeline-body">
        <div v-if="ev.date" class="timeline-date">{{ ev.date }}</div>
        <div v-if="ev.title" class="timeline-title">{{ ev.title }}</div>
        <div v-if="ev.html" class="timeline-content" v-html="ev.html"></div>
      </div>
    </div>
  </div>
</template>
