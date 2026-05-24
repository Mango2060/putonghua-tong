<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import StatsBar from '../components/StatsBar.vue'
import ResultModal from '../components/ResultModal.vue'
import { useTyping } from '../composables/useTyping.js'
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
const showPinyin = ref(true)

const { speakCharDebounced, stop: stopTTS, getSettings } = useTTS()
const { start: startTimer, stop: stopTimer, elapsed, isRunning: timerRunning, reset: resetTimer } = useTimer()
const { getArticleState, initArticle, saveTypingProgress, completeTyping, getTopErrors } = useProgress()

const inputRef = ref(null)
const charWrapper = ref(null)
const charEls = ref([])

function setCharEl(el, i) {
  if (el) charEls.value[i] = el
}

function positionInput() {
  const input = inputRef.value
  if (!input || !charEls.value.length) return
  const idx = typing.charIndex.value
  const targetEl = charEls.value[idx]
  if (!targetEl || !charWrapper.value) return
  const wrapperRect = charWrapper.value.getBoundingClientRect()
  const charRect = targetEl.getBoundingClientRect()
  const left = charRect.left - wrapperRect.left
  const top = charRect.bottom - wrapperRect.top + 2
  input.style.left = left + 'px'
  input.style.top = top + 'px'
  input.style.width = charRect.width + 'px'
}

function focusInput() {
  inputRef.value?.focus()
}

const chars = computed(() => {
  if (!article.value) return []
  return article.value.content.split('')
})

const pinyinArr = computed(() => {
  if (!article.value) return []
  return article.value.pinyin || []
})

const lastChar = ref('')
const lastPinyin = ref('')

function onCharCorrect(char, index) {
  lastChar.value = char
  lastPinyin.value = pinyinArr.value[index] || ''
  speakCharDebounced(char)

  if (index % 5 === 0) {
    saveTypingProgress(props.articleId, index + 1)
  }

  if (!timerRunning.value && index === 0) {
    startTimer()
  }
}

const typing = useTyping(chars, onCharCorrect)

watch(() => typing.charIndex.value, () => {
  nextTick(() => positionInput())
})

watch(() => typing.isDone.value, (done) => {
  if (done && chars.value.length > 0) {
    stopTimer()
    stopTTS()
    showResult.value = true
  }
})

onMounted(async () => {
  try {
    const resp = await fetch(`/data/${articleIdToFilename(props.articleId)}`)
    if (!resp.ok) throw new Error('Load failed')
    article.value = await resp.json()

    initArticle(props.articleId)
    const state = getArticleState(props.articleId)
    if (state?.typingCharIndex > 0) {
      typing.restoreFromProgress(state.typingCharIndex)
      startTimer()
    }

    const settings = getSettings()
    showPinyin.value = settings.showPinyin
  } catch {
    loadError.value = true
  }
  loading.value = false

  await nextTick()
  positionInput()
  setTimeout(() => inputRef.value?.focus(), 300)

  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      setTimeout(() => inputRef.value?.focus(), 200)
    }
  })
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  stopTTS()
  stopTimer()
  if (typing.charIndex.value > 0 && !typing.isDone.value) {
    saveTypingProgress(props.articleId, typing.charIndex.value)
  }
})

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

function onInput(e) {
  if (typing.isComposing.value) return
  e.target.value = typing.processInput(e.target.value) || ''
}

function onCompositionStart() {
  typing.isComposing.value = true
}

function onCompositionEnd() {
  typing.isComposing.value = false
}

function handleKeydown(e) {
  if (e.key === 'Escape') {
    handleGoHome()
  } else if (e.key === 'Enter' && lastChar.value) {
    speakCharDebounced(lastChar.value)
  }
}

function handleRetry() {
  typing.reset()
  resetTimer()
  showResult.value = false
  lastChar.value = ''
  lastPinyin.value = ''
  saveTypingProgress(props.articleId, 0)
  nextTick(() => { focusInput(); positionInput() })
}

function handleGoRead() {
  completeTyping(
    props.articleId,
    typing.accuracy.value,
    elapsed.value,
    { ...typing.errors }
  )
  router.push({ name: 'reading', params: { articleId: props.articleId } })
}

function handleGoHome() {
  if (typing.charIndex.value > 0 && !typing.isDone.value) {
    saveTypingProgress(props.articleId, typing.charIndex.value)
  }
  router.push('/')
}

const hasNextArticle = computed(() => {
  return props.articleId !== 'chapter2_2'
})
</script>

<template>
  <div class="typing-page">
    <header class="typing-header">
      <button class="back-btn" @click="handleGoHome">← 返回</button>
      <span class="header-title" v-if="article">{{ article.title }} · {{ article.author }}</span>
      <span class="header-accuracy" v-if="article">{{ typing.accuracy.value }}%</span>
    </header>

    <div v-if="loading" class="loading-area">
      <div class="loading-text">正在准备《{{ articleId }}》...</div>
    </div>

    <div v-else-if="loadError" class="error-area">
      <p>文章加载失败</p>
      <button class="retry-btn" @click="router.go(0)">重试</button>
    </div>

    <template v-else>
      <div class="typing-area" @click="focusInput">
        <div class="char-wrapper" ref="charWrapper">
          <span
            v-for="(ch, i) in chars"
            :key="i"
            class="char-unit"
            :ref="(el) => setCharEl(el, i)"
            :class="[
              'state-' + typing.getCharState(i),
              { shake: i === typing.shakeIndex }
            ]"
          >
            <span v-if="showPinyin && pinyinArr[i]" class="pinyin">{{ pinyinArr[i] }}</span>
            <span class="hanzi">{{ ch }}</span>
          </span>
        </div>
        <input
          ref="inputRef"
          type="text"
          class="ghost-input"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
          @input="onInput"
          @compositionstart="onCompositionStart"
          @compositionend="onCompositionEnd"
          @blur="() => { setTimeout(() => { if (document.visibilityState === 'visible') inputRef?.focus() }, 100) }"
        />
        <div v-if="elapsed === 0 && typing.charIndex.value === 0" class="click-hint">
          👆 点击此处开始打字
        </div>
      </div>

      <StatsBar
        v-if="article"
        :accuracy="typing.accuracy.value"
        :elapsed="elapsed"
        :char-index="typing.charIndex.value"
        :total-chars="chars.length"
        :last-char="lastChar"
        :last-pinyin="lastPinyin"
      />
    </template>

    <ResultModal
      :visible="showResult"
      type="typing"
      :title="article?.title || ''"
      :author="article?.author || ''"
      :accuracy="typing.accuracy.value"
      :elapsed="elapsed"
      :speed="elapsed > 0 ? Math.round((typing.charIndex.value / elapsed) * 60) : 0"
      :top-errors="getTopErrors(articleId)"
      :has-next="hasNextArticle"
      @retry="handleRetry"
      @next="handleGoRead"
      @home="handleGoHome"
      @close="showResult = false"
    />
  </div>
</template>

<style scoped>
.typing-page {
  animation: fade-in-up 0.3s var(--transition-curve);
}

.typing-header {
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

.header-accuracy {
  font-size: 14px;
  font-weight: 500;
  color: var(--success);
  min-width: 48px;
  text-align: right;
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

.loading-text {
  font-size: 16px;
}

.retry-btn {
  margin-top: 12px;
  padding: 8px 20px;
  border-radius: var(--radius-md);
  background: var(--primary);
  color: #fff;
}

.typing-area {
  position: relative;
  padding: 32px;
  min-height: 240px;
  background: var(--bg-container);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-secondary);
  cursor: text;
  transition: border-color 0.2s;
}

.typing-area:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-light);
}

.ghost-input {
  position: absolute;
  z-index: 10;
  height: 28px;
  padding: 0;
  margin: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 28px;
  font-family: inherit;
  line-height: 28px;
  color: transparent;
  caret-color: var(--primary);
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
  transition: all 0.15s var(--transition-curve);
  position: relative;
}

.char-unit:has(.hanzi:only-child) {
  min-width: 16px;
  padding: 4px 1px;
}

.pinyin {
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  white-space: nowrap;
  user-select: none;
}

.hanzi {
  font-size: 28px;
  font-weight: 500;
  line-height: 36px;
  position: relative;
  user-select: none;
}

/* Typing states */
.state-done .pinyin,
.state-done .hanzi {
  color: var(--success);
}

.state-cur .pinyin {
  color: var(--warning);
  font-weight: 600;
}

.state-cur .hanzi {
  color: var(--warning);
  background: var(--warning-light);
  border-radius: 4px;
}

.state-next .pinyin,
.state-next .hanzi {
  color: var(--text-tertiary);
}

.state-wait .pinyin,
.state-wait .hanzi {
  color: var(--border);
}

.state-wrong .hanzi {
  color: var(--error);
  background: var(--error-light);
  border-radius: 4px;
}

.click-hint {
  position: absolute;
  bottom: 50%;
  left: 50%;
  transform: translateX(-50%);
  color: var(--text-tertiary);
  font-size: 14px;
  pointer-events: none;
  animation: fade-in-up 0.5s var(--transition-curve);
  opacity: 0.6;
}
</style>
