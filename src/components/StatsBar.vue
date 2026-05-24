<script setup>
import { computed } from 'vue'

const props = defineProps({
  accuracy: { type: Number, default: 100 },
  elapsed: { type: Number, default: 0 },
  charIndex: { type: Number, default: 0 },
  totalChars: { type: Number, default: 0 },
  lastChar: { type: String, default: '' },
  lastPinyin: { type: String, default: '' }
})

const speed = computed(() => {
  if (props.elapsed < 1) return 0
  return Math.round((props.charIndex / props.elapsed) * 60)
})

const formattedTime = computed(() => {
  const m = Math.floor(props.elapsed / 60)
  const s = props.elapsed % 60
  return `${m}:${String(s).padStart(2, '0')}`
})
</script>

<template>
  <div class="stats-bar">
    <div class="stats-left">
      <span v-if="lastChar" class="last-read">
        🔊 刚才读到：<strong>{{ lastChar }}</strong>
        <span v-if="lastPinyin" class="last-pinyin">（{{ lastPinyin }}）</span>
      </span>
    </div>
    <div class="stats-right">
      <span class="stat">正确率 {{ accuracy }}%</span>
      <span class="stat-sep">|</span>
      <span class="stat">用时 {{ formattedTime }}</span>
      <span class="stat-sep">|</span>
      <span class="stat">{{ speed }} 字/分</span>
    </div>
  </div>
</template>

<style scoped>
.stats-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--bg-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-secondary);
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 16px;
}

.stats-left {
  flex: 1;
}

.last-read {
  color: var(--text-tertiary);
}

.last-read strong {
  color: var(--primary);
  font-weight: 600;
}

.last-pinyin {
  color: var(--text-tertiary);
  font-size: 12px;
}

.stats-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat {
  white-space: nowrap;
}

.stat-sep {
  color: var(--border);
}
</style>
