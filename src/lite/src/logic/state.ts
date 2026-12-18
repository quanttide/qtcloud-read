import { AppState, TermStat } from '@/types'
import { TERMS, TERM_MAP, Term } from '@/data/vocab'

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

export function genCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return 'GB' + s
}

export function freshState(): AppState {
  return {
    v: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastSavedAt: 0,
    syncCode: genCode(),
    settings: { sound: true },
    stats: { answered: 0, correct: 0, points: 0, bestCombo: 0 },
    termStats: {},
    history: [],
    sessions: [],
    setup: { chapters: [], typeMode: 'mixed', count: 10 }
  }
}

export function normalizeState(raw: any): AppState {
  const def = freshState()
  const s: any = raw && typeof raw === 'object' ? raw : def
  s.v = 1
  s.stats = Object.assign({ answered: 0, correct: 0, points: 0, bestCombo: 0 }, s.stats || {})
  s.settings = Object.assign({ sound: true }, s.settings || {})
  s.setup = Object.assign({ chapters: [], typeMode: 'mixed', count: 10 }, s.setup || {})
  if (!Array.isArray(s.setup.chapters)) s.setup.chapters = []
  s.setup.chapters = s.setup.chapters.filter((n: number) => n >= 1 && n <= 11).sort((a: number, b: number) => a - b)
  if (!Array.isArray(s.history)) s.history = []
  if (!Array.isArray(s.sessions)) s.sessions = []
  if (!s.termStats || typeof s.termStats !== 'object') s.termStats = {}
  if (!s.syncCode) s.syncCode = def.syncCode
  if (!s.createdAt) s.createdAt = Date.now()
  if (!s.updatedAt) s.updatedAt = Date.now()
  if (!s.lastSavedAt) s.lastSavedAt = 0
  return s as AppState
}

export function accuracy(st: AppState): number {
  const s = st.stats
  return s.answered ? Math.round((s.correct / s.answered) * 100) : 0
}

export function masteredCount(st: AppState): number {
  let n = 0
  for (const id in st.termStats) {
    if (st.termStats[id].mastered) n++
  }
  return n
}

export function activeWrongTerms(st: AppState): Term[] {
  return TERMS.filter((t) => {
    const s = st.termStats[t.id]
    return s && s.w > 0 && !s.mastered
  })
}

export function masteredWrongTerms(st: AppState): Term[] {
  return TERMS.filter((t) => {
    const s = st.termStats[t.id]
    return s && s.w > 0 && s.mastered
  })
}

export function ensureTermStat(st: AppState, id: string): TermStat {
  let s = st.termStats[id]
  if (!s) {
    s = st.termStats[id] = { c: 0, w: 0, streak: 0, mastered: false, lastAt: 0, lastWrongAt: 0 }
  }
  return s
}

export function fmtDur(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m ? `${m} 分 ${pad2(s)} 秒` : `${s} 秒`
}

export function timeAgo(ts: number): string {
  if (!ts) return '—'
  const d = Date.now() - ts
  if (d < 60000) return '刚刚'
  if (d < 3600000) return Math.floor(d / 60000) + ' 分钟前'
  if (d < 86400000) return Math.floor(d / 3600000) + ' 小时前'
  if (d < 7 * 86400000) return Math.floor(d / 86400000) + ' 天前'
  const dt = new Date(ts)
  return `${dt.getMonth() + 1}月${dt.getDate()}日`
}

export function fmtDateTime(ts: number): string {
  const d = new Date(ts)
  return `${d.getMonth() + 1}/${d.getDate()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

export function mergeRemote(st: AppState, remote: any): boolean {
  if (!remote || typeof remote !== 'object') return false
  let changed = false
  const rs = remote.termStats || {}
  for (const id in rs) {
    if (!TERM_MAP[id]) continue
    const r = rs[id]
    const l = st.termStats[id]
    if (!l || (r.lastAt || 0) > (l.lastAt || 0)) {
      st.termStats[id] = r
      changed = true
    }
  }
  const hids = new Set(st.history.map((h) => h.id))
  for (const h of (remote.history || [])) {
    if (h && h.id && !hids.has(h.id)) {
      st.history.push(h)
      hids.add(h.id)
      changed = true
    }
  }
  if (changed) {
    st.history.sort((a, b) => a.at - b.at)
    if (st.history.length > 600) st.history = st.history.slice(-600)
  }
  const sids = new Set(st.sessions.map((s) => s.id))
  for (const s of (remote.sessions || [])) {
    if (s && s.id && !sids.has(s.id)) {
      st.sessions.push(s)
      sids.add(s.id)
      changed = true
    }
  }
  if (changed) {
    st.sessions.sort((a, b) => a.at - b.at)
    if (st.sessions.length > 80) st.sessions = st.sessions.slice(-80)
  }
  const rst = remote.stats || {}
  ;['answered', 'correct', 'points', 'bestCombo'].forEach((k) => {
    if ((rst[k] || 0) > ((st.stats as any)[k] || 0)) {
      ;(st.stats as any)[k] = rst[k]
      changed = true
    }
  })
  if ((remote.updatedAt || 0) > (st.updatedAt || 0)) st.updatedAt = remote.updatedAt
  return changed
}
