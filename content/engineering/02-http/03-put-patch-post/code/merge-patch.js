export function readPatch(text) {
  try {
    const patch = JSON.parse(text)
    return patch !== null && typeof patch === 'object' && !Array.isArray(patch) ? patch : null
  } catch {
    return null
  }
}

export function mergePatch(target, patch) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) return patch
  const result = target !== null && typeof target === 'object' && !Array.isArray(target) ? { ...target } : {}
  for (const [name, value] of Object.entries(patch)) {
    if (value === null) delete result[name]
    else result[name] = mergePatch(result[name], value)
  }
  return result
}
