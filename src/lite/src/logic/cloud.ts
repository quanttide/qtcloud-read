import Taro from '@tarojs/taro'
import { AppState } from '@/types'

const API_BASE = (process.env.TARO_APP_API_BASE || '').replace(/\/$/, '')

export function cloudConfigured(): boolean {
  return !!API_BASE
}

export async function pingCloud(): Promise<boolean> {
  if (!API_BASE) return false
  try {
    const res = await Taro.request({ url: `${API_BASE}/health`, method: 'GET', timeout: 6000 })
    const data: any = res.data
    return res.statusCode === 200 && !!(data && data.ok)
  } catch (e) {
    return false
  }
}

export async function fetchCloudState(syncCode: string): Promise<any | null> {
  if (!API_BASE) return null
  try {
    const res = await Taro.request({
      url: `${API_BASE}/state?code=${encodeURIComponent(syncCode)}`,
      method: 'GET',
      timeout: 8000
    })
    const data: any = res.data
    return res.statusCode === 200 && data && data.state ? data.state : null
  } catch (e) {
    return null
  }
}

export async function sendCloudState(syncCode: string, state: AppState): Promise<boolean> {
  if (!API_BASE) return false
  try {
    const res = await Taro.request({
      url: `${API_BASE}/state`,
      method: 'POST',
      data: { code: syncCode, state, updatedAt: state.updatedAt },
      header: { 'content-type': 'application/json' },
      timeout: 8000
    })
    return res.statusCode >= 200 && res.statusCode < 300
  } catch (e) {
    return false
  }
}
