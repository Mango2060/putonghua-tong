export function checkBrowserSupport() {
  const issues = []

  if (!('speechSynthesis' in window)) {
    issues.push('tts')
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    issues.push('mic')
  }

  if (typeof MediaRecorder === 'undefined') {
    issues.push('recorder')
  }

  return {
    supported: issues.length === 0,
    issues
  }
}
