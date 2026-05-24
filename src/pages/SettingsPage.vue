<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProgress } from '../composables/useProgress.js'

const router = useRouter()
const { clearAll } = useProgress()

const SETTINGS_KEY = 'putonghua_settings'

const charByChar = ref(true)
const rate = ref(0.8)
const showPinyin = ref(true)
const showTips = ref(true)
const showConfirm = ref(false)
const showAbout = ref(false)

const rateOptions = [
  { label: '慢速 (0.6x)', value: 0.6 },
  { label: '正常 (0.8x)', value: 0.8 },
  { label: '标准 (1.0x)', value: 1.0 },
  { label: '快速 (1.2x)', value: 1.2 }
]

onMounted(() => {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}
    if (s.charByChar !== undefined) charByChar.value = s.charByChar
    if (s.rate !== undefined) rate.value = s.rate
    if (s.showPinyin !== undefined) showPinyin.value = s.showPinyin
    if (s.showTips !== undefined) showTips.value = s.showTips
  } catch { /* use defaults */ }
})

function save() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    charByChar: charByChar.value,
    rate: rate.value,
    showPinyin: showPinyin.value,
    showTips: showTips.value
  }))
}

function handleClear() {
  clearAll()
  showConfirm.value = false
}

function handleBack() {
  save()
  router.push('/')
}
</script>

<template>
  <div class="settings-page">
    <header class="settings-header">
      <button class="back-btn" @click="handleBack">← 返回</button>
      <h1>⚙️ 设置</h1>
    </header>

    <section class="settings-section">
      <h2>🔊 发音</h2>
      <div class="setting-row">
        <span class="setting-label">逐字发音</span>
        <label class="toggle">
          <input v-model="charByChar" type="checkbox" @change="save" />
          <span class="toggle-slider"></span>
          <span class="toggle-text">{{ charByChar ? '开' : '关' }}</span>
        </label>
      </div>
      <div class="setting-row">
        <span class="setting-label">发音语速</span>
        <select v-model="rate" class="setting-select" @change="save">
          <option v-for="opt in rateOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </div>
    </section>

    <section class="settings-section">
      <h2>📖 朗读</h2>
      <div class="setting-row">
        <span class="setting-label">显示拼音</span>
        <label class="toggle">
          <input v-model="showPinyin" type="checkbox" @change="save" />
          <span class="toggle-slider"></span>
          <span class="toggle-text">{{ showPinyin ? '开' : '关' }}</span>
        </label>
      </div>
      <div class="setting-row">
        <span class="setting-label">显示朗读提示</span>
        <label class="toggle">
          <input v-model="showTips" type="checkbox" @change="save" />
          <span class="toggle-slider"></span>
          <span class="toggle-text">{{ showTips ? '开' : '关' }}</span>
        </label>
      </div>
    </section>

    <section class="settings-section">
      <h2>🗑️ 数据管理</h2>
      <div class="setting-row">
        <span class="setting-label">清除学习进度</span>
        <button class="danger-btn" @click="showConfirm = true">清除</button>
      </div>
      <div class="setting-row">
        <span class="setting-label">关于萌鼠练打字</span>
        <button class="link-btn" @click="showAbout = true">查看</button>
      </div>
    </section>

    <!-- Confirm Dialog -->
    <Teleport to="body">
      <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
        <div class="confirm-dialog">
          <p>确定要清除所有学习进度吗？此操作不可恢复。</p>
          <div class="confirm-actions">
            <button class="btn btn-ghost" @click="showConfirm = false">取消</button>
            <button class="btn btn-danger" @click="handleClear">确定清除</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- About Dialog -->
    <Teleport to="body">
      <div v-if="showAbout" class="modal-overlay" @click.self="showAbout = false">
        <div class="about-dialog">
          <h3>关于萌鼠练打字</h3>
          <p class="about-version">v1.0.0 MVP</p>
          <p class="about-desc">
            萌鼠练打字是一款普通话学习与发音练习工具。<br>
            通过打字（肌肉记忆）+ 耳听（TTS）+ 嘴读（录音对比），<br>
            帮助你提升普通话水平。
          </p>
          <button class="btn btn-primary" @click="showAbout = false">知道了</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.settings-page {
  max-width: 600px;
  margin: 0 auto;
  animation: fade-in-up 0.3s var(--transition-curve);
}

.settings-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
}

.settings-header h1 {
  font-size: 22px;
  font-weight: 500;
  color: var(--text-primary);
}

.back-btn {
  padding: 6px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  font-size: 14px;
  transition: all 0.15s var(--transition-curve);
}

.back-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.settings-section {
  margin-bottom: 24px;
  padding: 20px;
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-secondary);
}

.settings-section h2 {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-secondary);
}

.setting-row:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 14px;
  color: var(--text-primary);
}

/* Toggle switch */
.toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.toggle input {
  display: none;
}

.toggle-slider {
  width: 40px;
  height: 22px;
  background: var(--border);
  border-radius: 11px;
  position: relative;
  transition: background 0.2s;
}

.toggle-slider::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}

.toggle input:checked + .toggle-slider {
  background: var(--primary);
}

.toggle input:checked + .toggle-slider::after {
  transform: translateX(18px);
}

.toggle-text {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 24px;
}

.setting-select {
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--text-primary);
  background: var(--bg-container);
  cursor: pointer;
  font-family: inherit;
}

.danger-btn {
  padding: 6px 16px;
  border-radius: var(--radius-sm);
  background: var(--error-light);
  color: var(--error);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s;
}

.danger-btn:hover {
  background: var(--error);
  color: #fff;
}

.link-btn {
  padding: 6px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-size: 13px;
  transition: all 0.15s;
}

.link-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

/* Dialogs */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.confirm-dialog,
.about-dialog {
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  padding: 32px;
  max-width: 360px;
  width: 90%;
  text-align: center;
  box-shadow: var(--shadow-3);
}

.confirm-dialog p {
  margin-bottom: 20px;
  color: var(--text-primary);
  font-size: 15px;
}

.confirm-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.about-dialog h3 {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 4px;
}

.about-version {
  color: var(--text-tertiary);
  font-size: 13px;
  margin-bottom: 16px;
}

.about-desc {
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.8;
  margin-bottom: 20px;
}

.btn {
  padding: 8px 20px;
  border-radius: var(--radius-md);
  font-size: 14px;
  transition: all 0.15s var(--transition-curve);
}

.btn-primary {
  background: var(--primary);
  color: #fff;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.btn-danger {
  background: var(--error);
  color: #fff;
}

.btn-danger:hover {
  opacity: 0.9;
}

.btn-ghost {
  border: 1px solid var(--border);
  color: var(--text-primary);
}

.btn-ghost:hover {
  border-color: var(--primary);
  color: var(--primary);
}
</style>
