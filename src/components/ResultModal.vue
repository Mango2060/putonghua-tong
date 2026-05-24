<script setup>
import { computed } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  type: { type: String, required: true }, // 'typing' | 'reading-complete' | 'reading-timeout'
  title: { type: String, default: '' },
  author: { type: String, default: '' },
  accuracy: { type: Number, default: 0 },
  elapsed: { type: Number, default: 0 },
  speed: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  topErrors: { type: Array, default: () => [] },
  hasNext: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'retry', 'next', 'home'])

const formattedTime = computed(() => {
  const m = Math.floor(props.elapsed / 60)
  const s = props.elapsed % 60
  return `${m}分${s}秒`
})

const icon = computed(() => {
  switch (props.type) {
    case 'typing': return '🎉'
    case 'reading-complete': return '🎉'
    case 'reading-timeout': return '⏰'
    default: return ''
  }
})

const isTimeout = computed(() => props.type === 'reading-timeout')
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content">
        <div class="modal-icon">{{ icon }}</div>
        <h2 v-if="type === 'typing'">打字完成！</h2>
        <h2 v-else-if="type === 'reading-complete'">朗读完成！</h2>
        <h2 v-else>时间到！</h2>

        <p class="modal-subtitle">{{ title }} · {{ author }}</p>

        <div class="result-stats">
          <template v-if="type === 'typing'">
            <div class="stat-row">
              <span class="stat-label">正确率</span>
              <span class="stat-value">{{ accuracy }}%</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">用时</span>
              <span class="stat-value">{{ formattedTime }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">打字速度</span>
              <span class="stat-value">{{ speed }} 字/分</span>
            </div>
            <div v-if="topErrors.length > 0" class="error-list">
              <div class="error-title">易错字 Top {{ topErrors.length }}</div>
              <div class="error-chars">
                <span v-for="e in topErrors" :key="e.char" class="error-char">
                  {{ e.char }}<small>×{{ e.errors }}</small>
                </span>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="stat-row">
              <span class="stat-label">用时</span>
              <span class="stat-value">{{ formattedTime }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">朗读遍数</span>
              <span class="stat-value">{{ readCount }} 次</span>
            </div>
            <div v-if="!isTimeout" class="pass-badge">✓ 恭喜通过！</div>
            <div v-else class="fail-badge">本次不计入通关，请重新朗读</div>
          </template>
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="$emit('retry')">
            {{ type === 'typing' ? '再来一次' : '重新朗读' }}
          </button>
          <button
            v-if="!isTimeout && hasNext"
            class="btn btn-primary"
            @click="$emit('next')"
          >
            {{ type === 'typing' ? '去朗读 →' : '下一篇 →' }}
          </button>
          <button
            v-else-if="isTimeout"
            class="btn btn-primary"
            @click="$emit('retry')"
          >
            重新朗读
          </button>
          <button class="btn btn-ghost" @click="$emit('home')">返回首页</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fade-in-up 0.2s var(--transition-curve);
}

.modal-content {
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  padding: 40px;
  max-width: 420px;
  width: 90%;
  text-align: center;
  box-shadow: var(--shadow-3);
}

.modal-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

h2 {
  font-size: 22px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.modal-subtitle {
  font-size: 14px;
  color: var(--text-tertiary);
  margin-bottom: 24px;
}

.result-stats {
  text-align: left;
  margin-bottom: 24px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-secondary);
}

.stat-label {
  color: var(--text-secondary);
}

.stat-value {
  font-weight: 600;
  color: var(--text-primary);
}

.pass-badge {
  text-align: center;
  color: var(--success);
  font-weight: 600;
  padding: 10px 0;
}

.fail-badge {
  text-align: center;
  color: var(--error);
  font-weight: 500;
  padding: 10px 0;
}

.error-list {
  padding-top: 12px;
}

.error-title {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-bottom: 8px;
}

.error-chars {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.error-char {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 4px 10px;
  background: var(--error-light);
  border-radius: var(--radius-sm);
  color: var(--error);
  font-size: 18px;
  font-weight: 500;
}

.error-char small {
  font-size: 12px;
  color: var(--text-tertiary);
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn {
  padding: 10px 20px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.15s var(--transition-curve);
}

.btn-primary {
  background: var(--primary);
  color: #fff;
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.btn-outline {
  border: 1px solid var(--border);
  color: var(--text-primary);
}

.btn-outline:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.btn-ghost {
  color: var(--text-tertiary);
}

.btn-ghost:hover {
  color: var(--text-secondary);
}
</style>
