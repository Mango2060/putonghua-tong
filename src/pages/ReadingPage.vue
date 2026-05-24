<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import ReadingControls from '../components/ReadingControls.vue'
import ResultModal from '../components/ResultModal.vue'
import { useRecorder } from '../composables/useRecorder.js'
import { useTTS } from '../composables/useTTS.js'
import { useTimer } from '../composables/useTimer.js'
import { useProgress } from '../composables/useProgress.js'

const props = defineProps({
  articleId: { type: String, required: true }
})

const router = useRouter()

const article = ref(null)
const loading = ref(true)
const loadError = ref(false)
const showResult = ref(false)
const resultType = ref('reading-complete') // 'reading-complete' | 'reading-timeout'
const showPinyin = ref(true)
const showTips = ref(true)

const { isRecording, hasRecording, audioUrl, error: recorderError, start, stop, reset: resetRecorder } = useRecorder()
const { isSpeaking, speak, speakCharDebounced, stop: stopTTS, getSettings } = useTTS()
const { elapsed, isRunning: timerRunning, start: startTimer, stop: stopTimer, formatTime } = useTimer()
const { getArticleState, initArticle, completeReading, addReadCount } = useProgress()

const readCount = ref(0)
const timerWarning = ref(false)
const remaining = ref(0)
const timeoutId = ref(null)

const chars = computed(() => article.value?.content.split('') || [])
const pinyinArr = computed(() => article.value?.pinyin || [])
const tips = computed(() => article.value?.tips || [])
const timeLimit = computed(() => article.value?.timeLimit || 240)

// Start timer
function beginSession() {
  if (!timerRunning.value) {
    startTimer()
  }
}

function handleStartRecording() {
  beginSession()
  start()
}

function handleStopRecording() {
  stop()
}

function handlePlayTTS() {
  beginSession()
  if (article.value) {
    speak(article.value.content)
  }
}

function handlePlayRecording() {
  if (audioUrl.value) {
    const audio = new Audio(audioUrl.value)
    audio.play()
  }
}

function handleComplete() {
  if (readCount.value < 1) return
  stopTimer()
  stopTTS()
  resultType.value = 'reading-complete'
  showResult.value = true
}

// Timeout handling
watch(elapsed, (val) => {
  if (val >= timeLimit.value && timerRunning.value) {
    stopTimer()
    stop()
    stopTTS()
    resultType.value = 'reading-timeout'
    showResult.value = true
  }
  remaining.value = Math.max(0, timeLimit.value - val)
  timerWarning.value = remaining.value <= 30 && remaining.value > 0
})

// Track read count
watch(hasRecording, (val) => {
  if (val) {
    readCount.value++
    addReadCount(props.articleId)
  }
})

function handleRetry() {
  showResult.value = false
  resetRecorder()
  readCount.value = 0
  stopTimer()
  startTimer()
}

function handleNext() {
  completeReading(props.articleId, elapsed.value, readCount.value)
  router.push('/')
}

const hasNextArticle = computed(() => {
  return props.articleId !== 'chapter2_2'
})

function handleHome() {
  if (resultType.value === 'reading-complete') {
    completeReading(props.articleId, elapsed.value, readCount.value)
  }
  router.push('/')
}

function handleKeydown(e) {
  if (e.key === 'Escape') {
    handleHome()
  }
}

function articleIdToFilename(id) {
  const map = {
    chapter1_1: 'chapter1_1-chun.json',
    chapter1_2: 'chapter1_2-jinan.json',
    chapter1_3: 'chapter1_3-baicaoyuan.json',
    chapter1_4: 'chapter1_4-luohuasheng.json',
    chapter2_1: 'chapter2_1-beiying.json',
    chapter2_2: 'chapter2_2-gudu.json'
  }
  return map[id] || `${id}.json`
}

onMounted(async () => {
  try {
    const resp = await fetch(`/data/${articleIdToFilename(props.articleId)}`)
    if (!resp.ok) throw new Error('Load failed')
    article.value = await resp.json()
    initArticle(props.articleId)

    const settings = getSettings()
    showPinyin.value = settings.showPinyin
    showTips.value = settings.showTips
  } catch {
    loadError.value = true
  }
  loading.value = false

  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  stopTimer()
  stopTTS()
  stop()
  resetRecorder()
  if (timeoutId.value) clearInterval(timeoutId.value)
})
</script>

<template>
  <div class="reading-page">
    <!-- Header -->
    <header class="reading-header">
      <button class="back-btn" @click="handleHome">← 返回</button>
      <span class="header-title" v-if="article">{{ article.title }} · {{ article.author }}</span>
      <span class="header-timer" :class="{ warning: timerWarning, pulse: timerWarning }">
        ⏱ 剩余 {{ formatTime(remaining) }}
      </span>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="loading-area">
      <div class="loading-text">正在准备《{{ articleId }}》...</div>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="error-area">
      <p>文章加载失败</p>
      <button class="retry-btn" @click="router.go(0)">重试</button>
    </div>

    <!-- Main reading area -->
    <template v-else>
      <!-- Article display -->
      <div class="reading-area">
        <div class="char-wrapper">
          <span
            v-for="(ch, i) in chars"
            :key="i"
            class="char-unit"
          >
            <span v-if="showPinyin && pinyinArr[i]" class="pinyin">{{ pinyinArr[i] }}</span>
            <span class="hanzi">{{ ch }}</span>
          </span>
        </div>
      </div>

      <!-- Tips -->
      <div v-if="showTips && tips.length > 0" class="tips-area">
        <div class="tips-title">💡 朗读提示</div>
        <div v-for="tip in tips" :key="tip.position" class="tip-item">
          {{ tip.text }}
        </div>
      </div>

      <!-- Controls -->
      <ReadingControls
        :is-recording="isRecording"
        :has-recording="hasRecording"
        :is-speaking="isSpeaking"
        :can-complete="readCount >= 1"
        :timer-warning="timerWarning"
        :remaining="remaining"
        :error="recorderError"
        @start-recording="handleStartRecording"
        @stop-recording="handleStopRecording"
        @play-tts="handlePlayTTS"
        @play-recording="handlePlayRecording"
        @complete="handleComplete"
      />
    </template>

    <!-- Result Modal -->
    <ResultModal
      :visible="showResult"
      :type="resultType"
      :title="article?.title || ''"
      :author="article?.author || ''"
      :elapsed="Math.min(elapsed, timeLimit)"
      :read-count="readCount"
      :has-next="hasNextArticle"
      @retry="handleRetry"
      @next="handleNext"
      @home="handleHome"
      @close="showResult = false"
    />
  </div>
</template>

<style scoped>
.reading-page {
  animation: fade-in-up 0.3s var(--transition-curve);
}

.reading-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  padding: 6px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  font-size: 14px;
  flex-shrink: 0;
  transition: all 0.15s var(--transition-curve);
}

.back-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.header-title {
  flex: 1;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.header-timer {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
  white-space: nowrap;
}

.header-timer.warning {
  color: var(--error);
}

.header-timer.pulse {
  animation: pulse-warning 1s ease-in-out infinite;
}

.loading-area,
.error-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: var(--text-secondary);
}

.retry-btn {
  margin-top: 12px;
  padding: 8px 20px;
  border-radius: var(--radius-md);
  background: var(--primary);
  color: #fff;
}

.reading-area {
  padding: 32px;
  min-height: 200px;
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-secondary);
  margin-bottom: 16px;
}

.char-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 0;
  line-height: 1.8;
}

.char-unit {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 3px;
  border-radius: 4px;
  min-width: 32px;
}

.char-unit:has(.hanzi:only-child) {
  min-width: 16px;
  padding: 4px 1px;
}

.pinyin {
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.hanzi {
  font-size: 28px;
  font-weight: 500;
  line-height: 36px;
  color: var(--text-primary);
}

.tips-area {
  padding: 16px;
  background: var(--warning-light);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}

.tips-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.tip-item {
  font-size: 13px;
  color: var(--text-primary);
  padding: 4px 0;
  line-height: 1.6;
}
</style>
