import { ref, onUnmounted } from 'vue'

export function useTimer() {
  const elapsed = ref(0)
  const isRunning = ref(false)
  let intervalId = null
  let startTime = 0

  function start(fromSeconds = 0) {
    elapsed.value = fromSeconds
    startTime = Date.now() - fromSeconds * 1000
    isRunning.value = true
    intervalId = setInterval(() => {
      elapsed.value = Math.floor((Date.now() - startTime) / 1000)
    }, 100)
  }

  function stop() {
    isRunning.value = false
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  function reset() {
    stop()
    elapsed.value = 0
  }

  function formatTime(seconds) {
    const s = seconds ?? elapsed.value
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
  })

  return { elapsed, isRunning, start, stop, reset, formatTime }
}
