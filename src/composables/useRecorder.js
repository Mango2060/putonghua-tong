import { ref } from 'vue'

export function useRecorder() {
  const isRecording = ref(false)
  const hasRecording = ref(false)
  const audioBlob = ref(null)
  const audioUrl = ref(null)
  const error = ref(null)

  let mediaRecorder = null
  let chunks = []

  function getMimeType() {
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      return 'audio/webm;codecs=opus'
    }
    if (MediaRecorder.isTypeSupported('audio/webm')) {
      return 'audio/webm'
    }
    if (MediaRecorder.isTypeSupported('audio/mp4')) {
      return 'audio/mp4'
    }
    return 'audio/webm'
  }

  async function start() {
    error.value = null
    chunks = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = getMimeType()
      mediaRecorder = new MediaRecorder(stream, { mimeType })

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType })
        audioBlob.value = blob
        if (audioUrl.value) {
          URL.revokeObjectURL(audioUrl.value)
        }
        audioUrl.value = URL.createObjectURL(blob)
        hasRecording.value = true
        stream.getTracks().forEach(t => t.stop())
      }

      mediaRecorder.onerror = () => {
        error.value = '录音失败，请重试'
        isRecording.value = false
      }

      mediaRecorder.start()
      isRecording.value = true
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        error.value = '请在浏览器设置中允许麦克风权限'
      } else {
        error.value = '无法访问麦克风：' + err.message
      }
    }
  }

  function stop() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop()
      isRecording.value = false
    }
  }

  function reset() {
    stop()
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value)
    }
    audioBlob.value = null
    audioUrl.value = null
    hasRecording.value = false
    error.value = null
  }

  return { isRecording, hasRecording, audioBlob, audioUrl, error, start, stop, reset }
}
