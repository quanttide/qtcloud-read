import { AppState, CourseState, TermStat, TypeMode } from '@/types'
import {
  Course,
  COURSE_IDS,
  DEFAULT_COURSE_ID,
  Term,
  getCourse,
  hasCourse,
  termGlobalId
} from '@/data'

export const STATE_VERSION = 2

const TYPE_MODES: TypeMode[] = ['mixed', 'en2cn', 'cn2en']

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

export function genCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return 'GB' + s
}

export function freshCourseState(): CourseState {
  return {
    stats: { answered: 0, correct: 0, points: 0, bestCombo: 0 },
    termStats: {},
    history: [],
    sessions: [],
    setup: { chapters: [], typeMode: 'mixed', count: 10 }
  }
}

export function freshState(): AppState {
  return {
    v: STATE_VERSION,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastSavedAt: 0,
    syncCode: genCode(),
    settings: { sound: true },
    activeCourseId: DEFAULT_COURSE_ID,
    courses: { [DEFAULT_COURSE_ID]: freshCourseState() }
  }
}

function normalizeTermStat(raw: any): TermStat | null {
  if (!raw || typeof raw !== 'object') return null
  return {
    c: raw.c || 0,
    w: raw.w || 0,
    streak: raw.streak || 0,
    mastered: !!raw.mastered,
    lastAt: raw.lastAt || 0,
    lastWrongAt: raw.lastWrongAt || 0
  }
}

function normalizeCourseState(raw: any, course: Course): CourseState {
  const def = freshCourseState()
  const s: any = raw && typeof raw === 'object' ? raw : {}

  s.stats = Object.assign({ answered: 0, correct: 0, points: 0, bestCombo: 0 }, s.stats || {})
  s.setup = Object.assign({ chapters: [], typeMode: 'mixed', count: 10 }, s.setup || {})

  const validChapters = new Set(course.chapters.map((c) => c.id))
  if (!Array.isArray(s.setup.chapters)) s.setup.chapters = []
  s.setup.chapters = Array.from(
    new Set(s.setup.chapters.filter((n: any) => typeof n === 'number' && validChapters.has(n)))
  ).sort((a: any, b: any) => a - b)
  if (TYPE_MODES.indexOf(s.setup.typeMode) < 0) s.setup.typeMode = 'mixed'
  if (typeof s.setup.count !== 'number' || !isFinite(s.setup.count) || s.setup.count <= 0) {
    s.setup.count = def.setup.count
  }

  const termStats: Record<string, TermStat> = {}
  const rawTermStats = s.termStats && typeof s.termStats === 'object' ? s.termStats : {}
  for (const id of Object.keys(rawTermStats)) {
    if (!course.termMap[id]) continue
    const stat = normalizeTermStat(rawTermStats[id])
    if (stat) termStats[id] = stat
  }
  s.termStats = termStats

  const rawHistory = Array.isArray(s.history) ? s.history : []
  s.history = rawHistory.filter(
    (h: any) => h && typeof h === 'object' && h.id && course.termMap[h.termId]
  )

  const rawSessions = Array.isArray(s.sessions) ? s.sessions : []
  s.sessions = rawSessions.filter((x: any) => x && typeof x === 'object' && x.id)

  return s as CourseState
}

function migrateV1(raw: any): AppState {
  const course = getCourse(DEFAULT_COURSE_ID)
  const prefix = (localId: string) =>
    localId.startsWith(course.id + ':') ? localId : termGlobalId(course.id, localId)

  const termStats: Record<string, TermStat> = {}
  const rawTermStats = raw.termStats && typeof raw.termStats === 'object' ? raw.termStats : {}
  for (const localId of Object.keys(rawTermStats)) {
    const id = prefix(localId)
    if (!course.termMap[id]) continue
    const stat = normalizeTermStat(rawTermStats[localId])
    if (stat) termStats[id] = stat
  }

  const history = (Array.isArray(raw.history) ? raw.history : [])
    .filter((h: any) => h && typeof h === 'object' && h.id)
    .map((h: any) => ({ ...h, termId: prefix(String(h.termId || '')) }))
    .filter((h: any) => !!course.termMap[h.termId])

  const cs = normalizeCourseState(
    {
      stats: raw.stats,
      termStats,
      history,
      sessions: raw.sessions,
      setup: raw.setup
    },
    course
  )

  return {
    v: STATE_VERSION,
    createdAt: raw.createdAt || Date.now(),
    updatedAt: raw.updatedAt || Date.now(),
    lastSavedAt: raw.lastSavedAt || 0,
    syncCode: raw.syncCode || genCode(),
    settings: Object.assign({ sound: true }, raw.settings || {}),
    activeCourseId: DEFAULT_COURSE_ID,
    courses: { [DEFAULT_COURSE_ID]: cs }
  }
}

export function normalizeState(raw: any): AppState {
  if (!raw || typeof raw !== 'object') return freshState()
  if (raw.courses && typeof raw.courses === 'object') {
    const def = freshState()
    const courses: Record<string, CourseState> = {}
    for (const id of COURSE_IDS) {
      if (raw.courses[id]) courses[id] = normalizeCourseState(raw.courses[id], getCourse(id))
    }
    let active = typeof raw.activeCourseId === 'string' && hasCourse(raw.activeCourseId)
      ? raw.activeCourseId
      : DEFAULT_COURSE_ID
    if (!courses[active]) courses[active] = freshCourseState()
    return {
      v: STATE_VERSION,
      createdAt: raw.createdAt || def.createdAt,
      updatedAt: raw.updatedAt || def.updatedAt,
      lastSavedAt: raw.lastSavedAt || 0,
      syncCode: raw.syncCode || def.syncCode,
      settings: Object.assign({ sound: true }, raw.settings || {}),
      activeCourseId: active,
      courses
    }
  }
  return migrateV1(raw)
}

export function accuracy(cs: CourseState): number {
  const s = cs.stats
  return s.answered ? Math.round((s.correct / s.answered) * 100) : 0
}

export function masteredCount(cs: CourseState, course: Course): number {
  let n = 0
  for (const id in cs.termStats) {
    if (cs.termStats[id].mastered && course.termMap[id]) n++
  }
  return n
}

export function activeWrongTerms(cs: CourseState, course: Course): Term[] {
  return course.terms.filter((t) => {
    const s = cs.termStats[t.id]
    return s && s.w > 0 && !s.mastered
  })
}

export function masteredWrongTerms(cs: CourseState, course: Course): Term[] {
  return course.terms.filter((t) => {
    const s = cs.termStats[t.id]
    return s && s.w > 0 && s.mastered
  })
}

export function ensureTermStat(cs: CourseState, id: string): TermStat {
  let s = cs.termStats[id]
  if (!s) {
    s = cs.termStats[id] = { c: 0, w: 0, streak: 0, mastered: false, lastAt: 0, lastWrongAt: 0 }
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

/* 合并外部存档（v1 或 v2）到当前状态，按课程分别合并，保持课程隔离。 */
export function mergeRemote(st: AppState, remoteRaw: any): boolean {
  if (!remoteRaw || typeof remoteRaw !== 'object') return false
  const remote = normalizeState(remoteRaw)
  let changed = false

  for (const courseId of COURSE_IDS) {
    const rc = remote.courses[courseId]
    if (!rc) continue
    const course = getCourse(courseId)
    let cs = st.courses[courseId]
    if (!cs) {
      cs = st.courses[courseId] = freshCourseState()
      changed = true
    }

    for (const id in rc.termStats) {
      if (!course.termMap[id]) continue
      const r = rc.termStats[id]
      const l = cs.termStats[id]
      if (!l || (r.lastAt || 0) > (l.lastAt || 0)) {
        cs.termStats[id] = r
        changed = true
      }
    }

    const hids = new Set(cs.history.map((h) => h.id))
    let historyChanged = false
    for (const h of rc.history) {
      if (h && h.id && course.termMap[h.termId] && !hids.has(h.id)) {
        cs.history.push(h)
        hids.add(h.id)
        historyChanged = true
      }
    }
    if (historyChanged) {
      cs.history.sort((a, b) => a.at - b.at)
      if (cs.history.length > 600) cs.history = cs.history.slice(-600)
      changed = true
    }

    const sids = new Set(cs.sessions.map((s) => s.id))
    let sessionsChanged = false
    for (const s of rc.sessions) {
      if (s && s.id && !sids.has(s.id)) {
        cs.sessions.push(s)
        sids.add(s.id)
        sessionsChanged = true
      }
    }
    if (sessionsChanged) {
      cs.sessions.sort((a, b) => a.at - b.at)
      if (cs.sessions.length > 80) cs.sessions = cs.sessions.slice(-80)
      changed = true
    }

    const rst = rc.stats
    ;(['answered', 'correct', 'points', 'bestCombo'] as const).forEach((k) => {
      if ((rst[k] || 0) > (cs.stats[k] || 0)) {
        cs.stats[k] = rst[k]
        changed = true
      }
    })
  }

  if ((remote.updatedAt || 0) > (st.updatedAt || 0)) st.updatedAt = remote.updatedAt
  return changed
}
