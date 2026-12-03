const KEY = 'eduflow-demo-v1'

export const DEFAULT_SETTINGS = {
  provider: 'anthropic',
  key: '',
  model: 'claude-sonnet-4-5-20250929',
}

export function defaultState() {
  return {
    records: {},
    feedbacks: {},
    checklist: { c1: true, c2: true, c3: false, c4: true, c5: false },
    photos: {},
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    const base = defaultState()
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      checklist: { ...base.checklist, ...(parsed.checklist || {}) },
    }
  } catch {
    return defaultState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 저장 공간이 없어도 시연은 계속됩니다 */
  }
}
