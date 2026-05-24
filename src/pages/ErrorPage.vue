<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { checkBrowserSupport } from '../utils/browser-check.js'

const router = useRouter()
const result = checkBrowserSupport()

const issues = computed(() => {
  const map = {
    tts: '语音合成（TTS）',
    mic: '麦克风',
    recorder: '录音功能'
  }
  return result.issues.map(i => map[i] || i)
})
</script>

<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-icon">😕</div>
      <h1>抱歉</h1>
      <p class="error-desc">
        您的浏览器不支持以下功能：<br>
        <span v-for="issue in issues" :key="issue" class="issue-tag">{{ issue }}</span>
      </p>
      <div class="browser-list">
        <p>请使用以下浏览器：</p>
        <ul>
          <li>Chrome 90+</li>
          <li>Edge 90+</li>
          <li>Safari 14+</li>
        </ul>
      </div>
      <button class="btn" @click="router.push('/')">我知道了</button>
    </div>
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}

.error-content {
  text-align: center;
  padding: 48px;
  max-width: 400px;
}

.error-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

h1 {
  font-size: 24px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.error-desc {
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: 24px;
}

.issue-tag {
  display: inline-block;
  padding: 2px 8px;
  margin: 2px;
  background: var(--error-light);
  color: var(--error);
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.browser-list {
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.browser-list ul {
  list-style: none;
  padding: 8px 0;
}

.browser-list li {
  padding: 4px 0;
  font-size: 14px;
  color: var(--text-primary);
}

.btn {
  padding: 10px 32px;
  border-radius: var(--radius-md);
  background: var(--primary);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.15s var(--transition-curve);
}

.btn:hover {
  background: var(--primary-hover);
}
</style>
