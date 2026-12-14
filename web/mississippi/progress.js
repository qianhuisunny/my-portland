import { shops } from './district.js'

const prefix = 'my-portland.mississippi.'
function saved(key, storage) {
  try {
    const raw = JSON.parse((storage ?? localStorage).getItem(prefix + key))
    if (Array.isArray(raw)) return raw.filter((k) => typeof k === 'string')
  } catch {}
  return []
}

export function progress(key, list, storage) {
  const known = saved(key, storage)
  const restored = new Set(list.filter((k) => known.includes(k)))
  if (key === 'shops')
    for (const { evidence, slug } of shops) {
      if (evidence?.samePlace && known.includes(evidence.oldSlug)) restored.add(slug)
    }
  return restored
}

export function record(set, key, value, storage) {
  if (set.has(value)) return
  set.add(value)
  // Merge discoveries from other tabs. If the previous write was truncated,
  // the next discovery repairs the record, even after a JSON parse failure.
  const merged = new Set([...set, ...saved(key, storage)])
  try {
    const store = storage ?? localStorage
    store.setItem(prefix + key, JSON.stringify([...merged]))
  } catch {}
}
