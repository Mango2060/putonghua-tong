<script setup>
defineProps({
  isRecording: { type: Boolean, default: false },
  hasRecording: { type: Boolean, default: false },
  isSpeaking: { type: Boolean, default: false },
  canComplete: { type: Boolean, default: false },
  timerWarning: { type: Boolean, default: false },
  remaining: { type: Number, default: 0 },
  error: { type: String, default: '' }
})

const emit = defineEmits(['start-recording', 'stop-recording', 'play-tts', 'play-recording', 'complete'])
</script>

<template>
  <div class="reading-controls">
    <div v-if="error" class="ctrl-error">{{ error }}</div>

    <div class="ctrl-buttons">
      <button
        v-if="!isRecording"
        class="ctrl-btn record-btn"
        @click="$emit('start-recording')"
      >
        🎤 开始朗读
      </button>
      <button
        v-else
        class="ctrl-btn recording-btn"
        @click="$emit('stop-recording')"
      >
        ⏹ 停止录音
      </button>

      <button
        class="ctrl-btn tts-btn"
        :disabled="isSpeaking"
        @click="$emit('play-tts')"
      >
        🔊 {{ isSpeaking ? '播放中...' : '听标准发音' }}
      </button>
    </div>

    <div v-if="hasRecording" class="ctrl-secondary">
      <button class="ctrl-btn playback-btn" @click="$emit('play-recording')">
        ▶ 回听录音
      </button>
      <button class="ctrl-btn tts-btn" @click="$emit('play-tts')">
        🔊 再听标准音
      </button>
    </div>

    <button
      class="ctrl-btn complete-btn"
      :class="{ active: canComplete }"
      :disabled="!canComplete"
      @click="$emit('complete')"
    >
      {{ canComplete ? '✅ 我读完了' : '请先录音' }}
    </button>
  </div>
</template>

<style scoped>
.reading-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-secondary);
}

.ctrl-error {
  padding: 8px 12px;
  background: var(--error-light);
  color: var(--error);
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.ctrl-buttons,
.ctrl-secondary {
  display: flex;
  gap: 12px;
}

.ctrl-btn {
  flex: 1;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  transition: all 0.15s var(--transition-curve);
  border: 1px solid var(--border);
}

.ctrl-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.record-btn {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

.record-btn:hover {
  background: var(--primary-hover);
}

.recording-btn {
  background: var(--error);
  color: #fff;
  border-color: var(--error);
  animation: pulse-recording 1.5s infinite;
}

.tts-btn {
  background: var(--bg-container);
  color: var(--text-primary);
}

.tts-btn:hover:not(:disabled) {
  border-color: var(--primary);
  color: var(--primary);
}

.tts-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.playback-btn {
  background: var(--primary-light);
  color: var(--primary);
  border-color: var(--primary);
}

.complete-btn {
  padding: 14px;
  border-radius: var(--radius-md);
  font-size: 16px;
  font-weight: 500;
  background: var(--border-secondary);
  color: var(--text-tertiary);
  border: 1px solid var(--border);
  cursor: not-allowed;
  transition: all 0.2s var(--transition-curve);
}

.complete-btn.active {
  background: var(--success);
  color: #fff;
  border-color: var(--success);
  cursor: pointer;
}

.complete-btn.active:hover {
  box-shadow: var(--shadow-2);
}
</style>
