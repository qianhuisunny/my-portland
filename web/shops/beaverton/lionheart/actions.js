// The fourth slot is always the exit. Keep the keys beside WASD and leave
// arrows to the camera and the modal drink carousel.
const shortcuts = ['e', 'f', 'r', 'x']

export function bindActions(bar) {
  const buttons = Array.from(bar.querySelectorAll('button'))
  const commands = []
  const label = bar.querySelector('small')
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', '店内操作')
  buttons.forEach((button, i) => {
    const key = shortcuts[i].toUpperCase()
    // A DOM click receives a PointerEvent. Commands take no arguments:
    // in particular counter(pastryId = null) must never receive that event.
    button.onclick = () => commands[i]?.()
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
    if (title !== label.textContent) label.textContent = title
    buttons.forEach((button, i) => {
      const [text, fn] = options[i] || []
      if (text && button.textContent !== text) button.textContent = text
      if (button.hidden !== !text) button.hidden = !text
      if (button.disabled !== !fn) button.disabled = !fn
      commands[i] = text && fn ? fn : null
    })
  }
}
