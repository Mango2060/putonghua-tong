<script setup>
import { computed } from 'vue'

const props = defineProps({
  article: { type: Object, required: true },
  state: { type: Object, default: null },
  index: { type: Number, default: 0 }
})

const emit = defineEmits(['click'])

const status = computed(() => {
  if (!props.state) return 'locked'
  const s = props.state
  if (s.readingDone) return 'completed'
  if (s.typingDone) return 'waiting-read'
  if (s.typingCharIndex > 0) return 'typing-progress'
  return 'waiting-type'
})

const statusConfig = computed(() => {
  switch (status.value) {
    case 'locked':
      return { icon: '🔒', label: '未解锁', clickable: false, cls: 'locked' }
    case 'waiting-type':
      return { icon: '⌨️', label: '开始打字', clickable: true, cls: 'waiting-type' }
    case 'typing-progress':
      return { icon: '⌨️', label: '继续打字', clickable: true, cls: 'typing-progress' }
    case 'waiting-read':
      return { icon: '🎤', label: '去朗读', clickable: true, cls: 'waiting-read' }
    case 'completed':
      return { icon: '✅', label: '已完成', clickable: false, cls: 'completed' }
    default:
      return { icon: '', label: '', clickable: false, cls: '' }
  }
})

function handleClick() {
  if (statusConfig.value.clickable) {
    emit('click', props.article.id, status.value)
  }
}
</script>

<template>
  <div
    class="article-item"
    :class="[statusConfig.cls, { clickable: statusConfig.clickable }]"
    @click="handleClick"
  >
    <div class="item-left">
      <span class="item-icon">{{ statusConfig.icon }}</span>
      <div class="item-info">
        <span class="item-title">{{ article.title }}</span>
        <span class="item-author">{{ article.author }}</span>
      </div>
    </div>
    <div class="item-right">
      <span class="item-status">{{ statusConfig.label }}</span>
      <span v-if="statusConfig.clickable && statusConfig.cls !== 'locked'" class="item-arrow">→</span>
    </div>
  </div>
</template>

<style scoped>
.article-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-secondary);
  background: var(--bg-container);
  transition: all 0.2s var(--transition-curve);
}

.article-item.clickable {
  cursor: pointer;
}

.article-item.clickable:hover {
  border-color: var(--primary);
  box-shadow: var(--shadow-2);
  transform: translateY(-2px);
}

.article-item.completed {
  border-color: var(--success);
}

.article-item.waiting-read {
  border-color: var(--primary);
  box-shadow: 0 0 0 1px var(--primary-light);
}

.article-item.locked {
  opacity: 0.5;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.item-icon {
  font-size: 20px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.item-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.item-author {
  font-size: 12px;
  color: var(--text-tertiary);
}

.item-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-status {
  font-size: 13px;
  color: var(--text-secondary);
}

.completed .item-status {
  color: var(--success);
}

.waiting-read .item-status {
  color: var(--primary);
  font-weight: 500;
}

.item-arrow {
  color: var(--text-tertiary);
  font-size: 14px;
}
</style>
