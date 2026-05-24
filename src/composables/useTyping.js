import { ref, reactive, computed } from 'vue'

export function useTyping(charsRef, onCharCorrect, onCharWrong) {
  const charIndex = ref(0)
  const wrongIndex = ref(-1)
  const correctCount = ref(0)
  const totalInputs = ref(0)
  const isComposing = ref(false)
  const shakeIndex = ref(-1)
  const errors = reactive({})

  const accuracy = computed(() => {
    if (totalInputs.value === 0) return 100
    return Math.round((correctCount.value / totalInputs.value) * 100)
  })

  const isDone = computed(() => {
    const chars = charsRef.value || []
    return chars.length > 0 && charIndex.value >= chars.length
  })

  function getChars() {
    return charsRef.value || []
  }

  function getCharState(index) {
    if (index < charIndex.value) return 'done'
    if (index === charIndex.value && index === wrongIndex.value) return 'wrong'
    if (index === charIndex.value) return 'cur'
    if (index === charIndex.value + 1) return 'next'
    return 'wait'
  }

  function recordError(char) {
    const key = char
    if (!errors[key]) {
      errors[key] = { char, errors: 0 }
    }
    errors[key].errors++
  }

  function processInput(val) {
    if (isComposing.value) return val

    const chars = getChars()
    if (chars.length === 0) return val

    let consumed = 0
    for (let i = 0; i < val.length && charIndex.value < chars.length; i++) {
      totalInputs.value++
      if (val[i] === chars[charIndex.value]) {
        charIndex.value++
        consumed = i + 1
        wrongIndex.value = -1
        shakeIndex.value = -1
        correctCount.value++
        if (onCharCorrect) onCharCorrect(chars[charIndex.value - 1], charIndex.value - 1)
      } else {
        wrongIndex.value = charIndex.value
        shakeIndex.value = charIndex.value
        recordError(chars[charIndex.value])
        if (onCharWrong) onCharWrong(chars[charIndex.value])
        setTimeout(() => { if (shakeIndex.value === charIndex.value) shakeIndex.value = -1 }, 400)
        return ''
      }
    }
    return val.slice(consumed)
  }

  function restoreFromProgress(index) {
    charIndex.value = index || 0
    wrongIndex.value = -1
  }

  function reset() {
    charIndex.value = 0
    wrongIndex.value = -1
    correctCount.value = 0
    totalInputs.value = 0
    for (const key of Object.keys(errors)) {
      delete errors[key]
    }
  }

  return {
    charIndex,
    wrongIndex,
    shakeIndex,
    correctCount,
    totalInputs,
    accuracy,
    isDone,
    errors,
    isComposing,
    getCharState,
    processInput,
    recordError,
    restoreFromProgress,
    reset
  }
}
