class AmbientAudioEngine {
  ctx = null
  masterGain = null
  activeNodes = []
  isRunning = false
  currentProfile = 'score'
  currentAtmosphere = 'mist'
  ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }
  start(atmosphere, profile, volume, muted) {
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return
    if (this.isRunning && this.currentAtmosphere === atmosphere && this.currentProfile === profile) {
      this.setVolume(volume, muted)
      return
    }
    this.stopNodes()
    this.currentAtmosphere = atmosphere
    this.currentProfile = profile
    const now = ctx.currentTime
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = profile === 'focus' ? 360 : atmosphere === 'rain' ? 1150 : 620
    filter.Q.value = 0.7
    filter.connect(this.masterGain)
    this.activeNodes.push(filter)
    if (profile === 'ambient' || atmosphere === 'rain') {
      const bufferSize = ctx.sampleRate * 3
      const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        const data = noiseBuffer.getChannelData(ch)
        let lastOut = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          data[i] = (lastOut + 0.03 * white) / 1.03
          lastOut = data[i]
          data[i] *= atmosphere === 'rain' ? 2.4 : 1.7
        }
      }
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuffer
      noise.loop = true
      const noiseGain = ctx.createGain()
      noiseGain.gain.value = profile === 'ambient' ? 0.34 : 0.16
      noise.connect(noiseGain)
      noiseGain.connect(filter)
      noise.start(now)
      this.activeNodes.push(noise, noiseGain)
    }
    if (profile === 'score' || profile === 'focus') {
      const baseFreqs =
        atmosphere === 'mist'
          ? [130.81, 196.0, 246.94]
          : atmosphere === 'golden'
            ? [146.83, 220.0, 277.18]
            : [110.0, 164.81, 196.0]
      baseFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        osc.type = idx === 0 ? 'sine' : 'triangle'
        osc.frequency.value = freq
        osc.detune.value = (idx - 1) * 4
        const oscGain = ctx.createGain()
        oscGain.gain.value = profile === 'focus' ? 0.055 : 0.042
        const lfo = ctx.createOscillator()
        lfo.type = 'sine'
        lfo.frequency.value = 0.07 + idx * 0.035
        const lfoGain = ctx.createGain()
        lfoGain.gain.value = 0.014
        lfo.connect(lfoGain)
        lfoGain.connect(oscGain.gain)
        osc.connect(oscGain)
        oscGain.connect(filter)
        osc.start(now)
        lfo.start(now)
        this.activeNodes.push(osc, oscGain, lfo, lfoGain)
      })
    }
    this.isRunning = true
    this.setVolume(volume, muted)
  }
  setVolume(volume, muted) {
    if (!this.ctx || !this.masterGain) return
    const target = muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.5
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08)
  }
  stopNodes() {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof node.stop === 'function') {
          node.stop()
        }
        node.disconnect()
      } catch {}
    }
    this.activeNodes = []
    this.isRunning = false
  }
  pause() {
    if (!this.ctx || !this.masterGain) return
    this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06)
  }
  stop() {
    this.pause()
    this.stopNodes()
  }
}
export const ambientAudio = new AmbientAudioEngine()
