import Taro from '@tarojs/taro'
import { AppState } from '@/types'
import { freshState, normalizeState } from './state'

export const STORAGE_KEY = 'trade_vocab_game_v1'

export function loadState(syncOverride?: string): AppState {
  let raw: any = null
  try {
    raw = Taro.getStorageSync(STORAGE_KEY)
  } catch (e) {
    raw = null
  }
  if (typeof raw === 'string' && raw) {
    try {
      raw = JSON.parse(raw)
    } catch (e) {
      raw = null
    }
  }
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
