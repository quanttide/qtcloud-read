import Taro from '@tarojs/taro'
import { AppState } from '@/types'
import { freshState, normalizeState } from './state'

export const STORAGE_KEY = 'qtcloud_read_lite_v2'
export const LEGACY_STORAGE_KEY = 'trade_vocab_game_v1'

function readRaw(key: string): any {
  try {
    const raw = Taro.getStorageSync(key)
    if (!raw) return null
    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw)
      } catch (e) {
        return null
      }
    }
    return raw
  } catch (e) {
    return null
  }
}

export function loadState(syncOverride?: string): AppState {
  let raw = readRaw(STORAGE_KEY)
  if (!raw) raw = readRaw(LEGACY_STORAGE_KEY)
  const s = normalizeState(raw && typeof raw === 'object' ? raw : freshState())
  if (syncOverride) {
    const clean = syncOverride.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24)
    if (clean) s.syncCode = clean
  }
  return s
}

export function saveLocal(s: AppState): void {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(s))
  } catch (e) {
    /* 存储空间不足时忽略 */
  }
}
