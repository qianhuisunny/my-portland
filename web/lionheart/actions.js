import { text as t } from '../language.js'
// The fourth slot is always the exit. Keep the keys beside WASD and leave
// arrows to the camera and the modal drink carousel.
const shortcuts = ['e', 'f', 'r', 'x']

export function bindActions(bar, refreshActions) {
  const buttons = Array.from(bar.querySelectorAll('button'))
  const commands = []
  const label = bar.querySelector('small')
  bar.setAttribute('role', 'group')
  buttons.forEach((button, i) => {
    const key = shortcuts[i].toUpperCase()
    // A DOM click receives a PointerEvent. Commands take no arguments:
    // in particular counter(pastryId = null) must never receive that event.
    button.onclick = () => {
      if (!commands[i]) return
      commands[i]()
      // F and E can arrive between two WebGL frames. Bind the new item's
      // action before the next key event, independent of the draw rate.
      refreshActions?.()
    }
    button.dataset.key = key
    button.setAttribute('aria-keyshortcuts', key)
  })
  function keydown(event) {
    if (
      bar.hidden ||
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey
    )
      return
    const key = event.key.toLowerCase()
    if (key === 'e') return // The walker already owns E.
    const button = buttons[shortcuts.indexOf(key)]
    if (!button || button.hidden || button.disabled || bar.ownerDocument.querySelector('dialog[open]')) return
    if (event.target?.closest?.('input, textarea, select, [contenteditable]')) return
    event.preventDefault()
    if (!event.repeat) button.click()
  }
  bar.ownerDocument.addEventListener('keydown', keydown)
  // Update only slots that changed. A hidden shortcut must have no action.
  return (title, ...options) => {
    bar.hidden = false
    const groupName = t('店内操作', 'Café actions')
    if (bar.getAttribute?.('aria-label') !== groupName) bar.setAttribute('aria-label', groupName)
    if (title !== label.textContent) label.textContent = title
    buttons.forEach((button, i) => {
      const [text, fn] = options[i] || []
      if (button.textContent !== (text || '')) button.textContent = text || ''
      if (button.hidden !== !text) button.hidden = !text
      if (button.disabled !== !fn) button.disabled = !fn
      commands[i] = text && fn ? fn : null
    })
  }
}
