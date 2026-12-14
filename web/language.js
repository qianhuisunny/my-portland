const key = 'my-portland.language'
let language = 'zh'
try {
  if (localStorage.getItem(key) === 'en') language = 'en'
} catch {}
const listeners = new Set()

// React and the imperative Three.js HUD share one locale. Changing it
// must not remount the renderer, change an order or interrupt a walk.
export const getLanguage = () => language
export const text = (zh, en) => (language === 'en' ? en : zh)
export function onLanguageChange(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function setLanguage(next) {
  if ((next !== 'en' && next !== 'zh') || next === language) return
  language = next
  try {
    localStorage.setItem(key, next)
  } catch {}
  for (const listener of listeners) listener()
}
