import { reactive } from 'vue'

const STORAGE_KEY = 'putonghua_progress'

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function useProgress() {
  const state = reactive({
    data: loadProgress()
  })

  function getArticleState(articleId) {
    return state.data[articleId] || null
  }

  function initArticle(articleId) {
    if (!state.data[articleId]) {
      state.data[articleId] = {
        typingDone: false,
        typingCharIndex: 0,
        readingDone: false,
        readCount: 0,
        readingTime: 0,
        typingAccuracy: null,
        typingTime: null,
        errors: {}
      }
      saveProgress(state.data)
    }
  }

  function saveTypingProgress(articleId, charIndex) {
    if (!state.data[articleId]) {
      initArticle(articleId)
    }
    state.data[articleId].typingCharIndex = charIndex
    saveProgress(state.data)
  }

  function completeTyping(articleId, accuracy, time, errors) {
    if (!state.data[articleId]) {
      initArticle(articleId)
    }
    state.data[articleId].typingDone = true
    state.data[articleId].typingAccuracy = accuracy
    state.data[articleId].typingTime = time
    state.data[articleId].typingCharIndex = 0

    // Merge error counts
    if (errors) {
      const existing = state.data[articleId].errors || {}
      for (const [key, val] of Object.entries(errors)) {
        existing[key] = {
          char: val.char,
          errors: (existing[key]?.errors || 0) + val.errors
        }
      }
      state.data[articleId].errors = existing
    }

    saveProgress(state.data)
  }

  function completeReading(articleId, time, readCount) {
    if (!state.data[articleId]) {
      initArticle(articleId)
    }
    state.data[articleId].readingDone = true
    state.data[articleId].readingTime = time
    state.data[articleId].readCount = readCount
    saveProgress(state.data)
  }

  function addReadCount(articleId) {
    if (!state.data[articleId]) {
      initArticle(articleId)
    }
    state.data[articleId].readCount = (state.data[articleId].readCount || 0) + 1
    saveProgress(state.data)
  }

  function clearAll() {
    localStorage.removeItem(STORAGE_KEY)
    state.data = {}
  }

  function getTopErrors(articleId, limit = 10) {
    const errors = state.data[articleId]?.errors || {}
    return Object.entries(errors)
      .sort((a, b) => b[1].errors - a[1].errors)
      .slice(0, limit)
      .map(([pinyin, info]) => ({ pinyin, ...info }))
  }

  return {
    state,
    getArticleState,
    initArticle,
    saveTypingProgress,
    completeTyping,
    completeReading,
    addReadCount,
    clearAll,
    getTopErrors
  }
}
