import { text as t, onLanguageChange } from '../language.js'
import music from '../../assets/shops/beaverton/lionheart/sound/rain-at-first.mp3?url'
import murmur from '../../assets/shops/beaverton/lionheart/sound/tables.mp3?url'

// Only a visit to Watson can unlock this graph. A single gate controls the
// score, conversations and short sounds, including already scheduled events.
export function cafeAudio(button) {
  const Context = window.AudioContext || window.webkitAudioContext
  const key = 'beaverton.lionheart.mute'
  let muted = false
  try {
    muted = localStorage.getItem(key) === '1'
  } catch {}
  let ctx, output, noise, timer, request
  let inside = false,
    nearby = false,
    audible = false
  const loops = new Map()
  const effects = new Set()

  function label() {
    button.hidden = !Context
    const off = muted || !ctx || ctx.state !== 'running'
    button.dataset.muted = String(off)
    button.title = off ? t('开启店内声音', 'Turn on café sound') : t('静音', 'Mute')
    button.setAttribute('aria-label', button.title)
  }
  function release() {
    clearTimeout(timer)
    timer = null
    request?.abort()
    request = null
    for (const source of loops.values()) source?.stop()
    loops.clear()
    effects.clear()
    ctx?.close().catch(() => {})
    ctx = output = noise = null
    audible = false
    label()
  }
  async function loop(url, level) {
    if (loops.has(url)) return
    loops.set(url, null)
    const context = ctx
    try {
      const res = await fetch(url, { signal: request.signal })
      if (!res.ok) throw Error('HTTP ' + res.status)
      const buffer = await context.decodeAudioData(await res.arrayBuffer())
      if (ctx !== context) return
      const src = ctx.createBufferSource(),
        gain = ctx.createGain()
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 1.65)
      src.buffer = buffer
      src.loop = true
      src.connect(gain).connect(output)
      src.start()
      loops.set(url, src)
    } catch (err) {
      if (ctx !== context) return
      loops.delete(url)
      if (err.name !== 'AbortError') console.warn('Lionheart audio', err)
    }
  }
  function apply() {
    label()
    const on = !!ctx && inside && !document.hidden && !muted
    if (on === audible) return
    audible = on
    clearTimeout(timer)
    timer = null
    output.gain.setTargetAtTime(on ? 0.82 : 0, ctx.currentTime, on ? 0.15 : 0.055)
    if (on) {
      loop(music, 0.49)
      loop(murmur, 0.205)
    } else {
      timer = setTimeout(() => {
        if (!audible) release()
      }, 9000)
    }
  }
  function unlock() {
    if ((!nearby && !inside) || muted || !Context || document.hidden) return
    if (!ctx) {
      try {
        ctx = new Context({ sampleRate: 32000 })
      } catch {
        try {
          ctx = new Context()
        } catch {
          return
        }
      }
      output = ctx.createGain()
      output.gain.value = 0
      output.connect(ctx.destination)
      request = new AbortController()
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.8), ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      ctx.onstatechange = label
    }
    if (ctx.state !== 'running') ctx.resume().then(label).catch(label)
    apply()
  }
  // Pointer-up is a valid touch activation on mobile Safari.
  for (const e of ['pointerdown', 'pointerup', 'keydown']) {
    window.addEventListener(
      e,
      (event) => {
        if (
          event.target === button ||
          (event.target instanceof Node && button.contains(event.target)) ||
          ctx?.state === 'running'
        )
          return
        unlock()
      },
      true,
    )
  }
  onLanguageChange(label)
  document.addEventListener('visibilitychange', () => {
    apply()
    if (document.hidden) ctx?.suspend().catch(() => {})
    else if (inside && !muted) ctx?.resume().catch(() => {})
  })
  window.addEventListener('pagehide', release)
  button.onclick = () => {
    muted = !!(!muted && ctx?.state === 'running')
    try {
      localStorage.setItem(key, muted ? '1' : '0')
    } catch {}
    if (!muted) unlock()
    apply()
    if (muted) {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (muted) release()
      }, 340)
    }
  }
  label()

  function note(hz, volume, delay, duration, pan, hiss = 0, endHz = hz) {
    if (!audible) return
    const source = hiss ? ctx.createBufferSource() : ctx.createOscillator()
    const gain = ctx.createGain(),
      pos = ctx.createStereoPanner()
    const start = ctx.currentTime + delay
    let frequency
    if (hiss) {
      source.buffer = noise
      source.loop = true
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.Q.value = hiss
      frequency = band.frequency
      source.connect(band).connect(gain)
    } else {
      frequency = source.frequency
      source.connect(gain)
    }
    frequency.setValueAtTime(hz, start)
    frequency.exponentialRampToValueAtTime(endHz, start + duration)
    pos.pan.value = pan
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + (hiss ? Math.min(0.075, duration * 0.12) : 0.003))
    if (hiss) gain.gain.linearRampToValueAtTime(volume * 0.75, start + duration * 0.68)
    gain.gain.exponentialRampToValueAtTime(0.00001, start + duration)
    gain.connect(pos).connect(output)
    effects.add(source)
    source.onended = () => effects.delete(source)
    source.start(start)
    source.stop(start + duration + 0.01)
  }
  function china(when = 0, pan = 0, tune = 1) {
    note(490 * tune, 0.054, when, 0.091, pan)
    note(1380 * tune, 0.021, when + 0.006, 0.31, pan)
    note(3054 * tune, 0.012, when + 0.006, 0.18, pan)
    note(560, 0.083, when, 0.059, pan, 0.82)
  }
  return {
    visit(near, on) {
      nearby = near
      if (on !== inside) {
        inside = on
        apply()
        if (on) {
          note(932, 0.042, 0.09, 1.2, -0.23)
          note(1397, 0.019, 0.146, 1.12, -0.1)
          note(1869, 0.008, 0.152, 0.68, -0.1)
        } else for (const source of effects) source.stop(ctx.currentTime + 0.16)
      }
      if (!on && !near && ctx && !timer) release()
    },
    reset() {
      nearby = inside = false
      release()
    },
    brew(iced) {
      note(240, 0.068, 0, 1.02, -0.36, 1.6, 515)
      note(124, 0.013, 0, 0.84, -0.39, 0, 156)
      note(932, 0.023, 0.3, 0.65, -0.39, 1.2, 431)
      note(640, 0.061, 0.98, 0.92, -0.2, 0.92, 832)
      if (iced) for (let i = 0; i < 5; i++) china(1.56 + i * 0.126, 0.2, 1.26 + 0.13 * i)
      else {
        note(3280, 0.046, 1.35, 1.31, -0.28, 0.89, 5900)
        note(1714, 0.024, 1.57, 0.67, -0.2, 3.9, 2410)
      }
    },
    setDown: china,
    sip(iced) {
      note(iced ? 1380 : 965, 0.038, 0.52, 0.55, 0, 1.12, 1380)
      note(320, 0.035, 0.94, 0.23, 0, 1.55, 202)
      if (iced) china(0.3, 0.08, 1.64)
      china(1.56, 0.06, 0.84)
    },
    bite() {
      for (let i = 0; i < 6; i++)
        note(1320 + Math.random() * 3530, 0.069 - i * 0.008, 0.4 + i * 0.048, 0.105, -0.05, 0.92)
    },
  }
}
