import { ref } from 'vue'

const SETTINGS_KEY = 'putonghua_settings'

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}
  } catch {
    return {}
  }
}

export function useTTS() {
  const isSpeaking = ref(false)
  let debounceTimer = null

  function getSettings() {
    const s = loadSettings()
    return {
      charByChar: s.charByChar !== false,
      rate: s.rate || 0.8,
      showPinyin: s.showPinyin !== false,
      showTips: s.showTips !== false
    }
  }

  function speak(text, rate) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve()

      speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = 'zh-CN'
      utter.rate = rate ?? getSettings().rate
      utter.onend = () => {
        isSpeaking.value = false
        resolve()
      }
      utter.onerror = () => {
        isSpeaking.value = false
        resolve()
      }
      isSpeaking.value = true
      speechSynthesis.speak(utter)
    })
  }

  function speakCharDebounced(char, rate) {
    const settings = getSettings()
    if (!settings.charByChar) return

    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(char)
      utter.lang = 'zh-CN'
      utter.rate = rate ?? settings.rate
      utter.onend = () => { isSpeaking.value = false }
      utter.onerror = () => { isSpeaking.value = false }
      isSpeaking.value = true
      speechSynthesis.speak(utter)
    }, 200)
  }

  function stop() {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
      isSpeaking.value = false
    }
    clearTimeout(debounceTimer)
  }

  return { isSpeaking, speak, speakCharDebounced, stop, getSettings }
}
