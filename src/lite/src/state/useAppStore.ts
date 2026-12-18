import { useEffect, useRef, useState } from 'react'
import Taro from '@tarojs/taro'
import { AppState, CourseState, Question, Session, SessionConfig, UiState, ViewName } from '@/types'
import { COURSE_LIST, Course, getCourse, hasCourse } from '@/data'
import { buildQuestion, pickType, shuffle } from '@/logic/quiz'
import {
  activeWrongTerms,
  ensureTermStat,
  freshCourseState,
  freshState,
  mergeRemote
} from '@/logic/state'
import { loadState, saveLocal } from '@/logic/storage'
import { fetchCloudState, pingCloud, sendCloudState } from '@/logic/cloud'
import { packState, unpackState } from '@/logic/archive'
import {
  currentViewFromLocation,
  initialView,
  replaceViewUrl,
  syncViewUrl
} from '@/logic/route'

function initialSyncParam(): string | undefined {
  try {
    const inst: any = Taro.getCurrentInstance()
    return inst && inst.router && inst.router.params ? inst.router.params.sync : undefined
  } catch (e) {
    return undefined
  }
}

function csOf(s: AppState, courseId: string): CourseState {
  let cs = s.courses[courseId]
  if (!cs) {
    cs = s.courses[courseId] = freshCourseState()
  }
  return cs
}

export function useAppStore() {
  const stateRef = useRef<AppState | null>(null)
  if (!stateRef.current) stateRef.current = loadState(initialSyncParam())

  const [state, setState] = useState<AppState>(stateRef.current)
  const [view, setView] = useState<ViewName>(initialView)
  const viewRef = useRef<ViewName>(view)
  const [ui, setUi] = useState<UiState>({ wrongTab: 'active', wrongSort: 'freq', wrongChap: 0 })
  const [session, setSessionState] = useState<Session | null>(null)
  const sessionRef = useRef<Session | null>(null)
  const [cloudAvailable, setCloudAvailable] = useState(false)
  const cloudRef = useRef(false)
  const dirtyRef = useRef(false)
  const syncingRef = useRef(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const celebrateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [celebrate, setCelebrate] = useState(false)
  const [syncCodeInput, setSyncCodeInput] = useState('')
  const [saveCodeText, setSaveCodeText] = useState('')

  const course: Course = getCourse(state.activeCourseId)
  const courseState: CourseState = state.courses[state.activeCourseId]

  function changeView(next: ViewName, replace = false) {
    viewRef.current = next
    setView(next)
    syncViewUrl(next, replace)
  }

  function setSession(next: Session | null) {
    sessionRef.current = next
    setSessionState(next)
  }

  function scrollTop() {
    try {
      Taro.pageScrollTo({ scrollTop: 0, duration: 0 })
    } catch (e) {
      /* ignore */
    }
  }

  function toast(msg: string, type?: string) {
    try {
      Taro.showToast({
        title: msg,
        icon: type === 'ok' ? 'success' : type === 'bad' ? 'error' : 'none',
        duration: 2000
      })
    } catch (e) {
      /* ignore */
    }
  }

  function confirmDialog(title: string, content: string): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        Taro.showModal({
          title,
          content,
          success: (res) => resolve(!!res.confirm),
          fail: () => resolve(false)
        })
      } catch (e) {
        resolve(false)
      }
    })
  }

  function playFeedback(ok: boolean) {
    if (!stateRef.current || !stateRef.current.settings.sound) return
    try {
      Taro.vibrateShort({ type: ok ? 'light' : 'medium' })
    } catch (e) {
      /* ignore */
    }
  }

  function commit(mutator: (s: AppState) => void) {
    const s = stateRef.current!
    mutator(s)
    s.updatedAt = Date.now()
    s.lastSavedAt = s.updatedAt
    saveLocal(s)
    setState({ ...s })
    dirtyRef.current = true
    schedulePush()
  }

  function schedulePush() {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      pushCloud()
    }, 650)
  }

  async function pushCloud() {
    if (!cloudRef.current || !dirtyRef.current) return
    if (syncingRef.current) {
      schedulePush()
      return
    }
    syncingRef.current = true
    try {
      const ok = await sendCloudState(stateRef.current!.syncCode, stateRef.current!)
      if (ok) dirtyRef.current = false
    } finally {
      syncingRef.current = false
    }
  }

  async function pullCloud(onLoad: boolean) {
    if (!cloudRef.current || syncingRef.current) return
    syncingRef.current = true
    try {
      const remote = await fetchCloudState(stateRef.current!.syncCode)
      if (remote) {
        const changed = mergeRemote(stateRef.current!, remote)
        if (changed) {
          saveLocal(stateRef.current!)
          setState({ ...stateRef.current! })
          if (onLoad) toast('已载入云端存档并合并本机进度', 'ok')
        }
      } else if (onLoad) {
        dirtyRef.current = true
      }
    } finally {
      syncingRef.current = false
      if (dirtyRef.current) schedulePush()
    }
  }

  useEffect(() => {
    let cancelled = false
    pingCloud().then((ok) => {
      if (cancelled) return
      cloudRef.current = ok
      setCloudAvailable(ok)
      if (ok) pullCloud(true)
    })
    const timer = setInterval(() => {
      if (cloudRef.current && !(sessionRef.current && sessionRef.current.active)) pullCloud(false)
    }, 12000)
    const onPopState = () => {
      let next = currentViewFromLocation()
      const s = sessionRef.current
      if (next === 'quiz') {
        if (!(s && s.active)) {
          replaceViewUrl('home')
          next = 'home'
        }
      } else if (next === 'result') {
        if (!(s && !s.active)) {
          replaceViewUrl('home')
          next = 'home'
        }
      }
      if (s && s.active && next !== 'quiz') {
        setSession(null)
      }
      viewRef.current = next
      setView(next)
      scrollTop()
    }
    try {
      window.addEventListener('popstate', onPopState)
    } catch (e) {
      /* ignore */
    }
    const onHide = () => {
      if (stateRef.current) saveLocal(stateRef.current)
    }
    try {
      Taro.onAppHide(onHide)
    } catch (e) {
      /* ignore */
    }
    return () => {
      cancelled = true
      clearInterval(timer)
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current)
      try {
        window.removeEventListener('popstate', onPopState)
      } catch (e) {
        /* ignore */
      }
      try {
        Taro.offAppHide(onHide)
      } catch (e) {
        /* ignore */
      }
    }
  }, [])

  /* ---------------- 课程切换 ---------------- */
  async function switchCourse(id: string) {
    if (!hasCourse(id)) {
      toast('未知课程', 'bad')
      return
    }
    const cur = stateRef.current!
    if (id === cur.activeCourseId) return
    const s = sessionRef.current
    if (s && s.active) {
      const ok = await confirmDialog('退出本局答题并切换课程？', '本局尚未完成，已作答的题目记录已自动存档。')
      if (!ok) return
      setSession(null)
    } else if (s) {
      setSession(null)
    }
    commit((st) => {
      if (!st.courses[id]) st.courses[id] = freshCourseState()
      st.activeCourseId = id
    })
    setUi((u) => ({ ...u, wrongChap: 0 }))
    if (view === 'result') changeView('home', true)
    scrollTop()
    toast(`已切换到「${getCourse(id).title}」`, 'ok')
  }

  /* ---------------- 练习配置 ---------------- */
  function toggleChapter(ch: number) {
    commit((s) => {
      const arr = csOf(s, s.activeCourseId).setup.chapters
      const k = arr.indexOf(ch)
      if (k >= 0) arr.splice(k, 1)
      else arr.push(ch)
      arr.sort((x, y) => x - y)
    })
  }

  function selectAllChapters() {
    commit((s) => {
      csOf(s, s.activeCourseId).setup.chapters = []
    })
  }

  function setTypeMode(v: string) {
    commit((s) => {
      csOf(s, s.activeCourseId).setup.typeMode = v as any
    })
  }

  function setCount(n: number) {
    commit((s) => {
      csOf(s, s.activeCourseId).setup.count = n
    })
  }

  /* ---------------- 答题会话 ---------------- */
  function startSession(ids: string[], cfg: SessionConfig) {
    const course = getCourse(cfg.courseId)
    const pool = ids.map((id) => course.termMap[id]).filter(Boolean)
    shuffle(pool)
    const qs: Question[] = []
    for (const t of pool) {
      if (qs.length >= cfg.count) break
      const ty = pickType(t, cfg.typeMode, course)
      if (!ty) continue
      qs.push(buildQuestion(t, ty, course))
    }
    if (!qs.length) {
      toast('没有可用的题目，请调整范围或题型', 'bad')
      return
    }
    const s: Session = {
      questions: qs,
      idx: 0,
      answers: [],
      startedAt: Date.now(),
      correct: 0,
      combo: 0,
      maxCombo: 0,
      points: 0,
      locked: false,
      lastChoice: null,
      lastGain: 0,
      config: cfg,
      active: true
    }
    setSession(s)
    changeView('quiz')
    scrollTop()
  }

  function startFromSetup() {
    const st = stateRef.current!
    const course = getCourse(st.activeCourseId)
    const cs = csOf(st, course.id)
    const chapters = cs.setup.chapters
    const pool = chapters.length ? course.terms.filter((t) => chapters.includes(t.ch)) : course.terms
    const ids = pool.map((t) => t.id)
    startSession(ids, {
      courseId: course.id,
      mode: 'normal',
      typeMode: cs.setup.typeMode,
      count: cs.setup.count,
      poolIds: ids
    })
  }

  function startWrongSession() {
    const st = stateRef.current!
    const course = getCourse(st.activeCourseId)
    const cs = csOf(st, course.id)
    const wrong = activeWrongTerms(cs, course)
    if (!wrong.length) {
      toast('错题库是空的，先去练几题吧', 'ok')
      return
    }
    const ids = wrong.map((t) => t.id).slice(0, 60)
    startSession(ids, {
      courseId: course.id,
      mode: 'wrong',
      typeMode: cs.setup.typeMode,
      count: ids.length,
      poolIds: ids
    })
  }

  function startSingleTerm(id: string) {
    const st = stateRef.current!
    const course = getCourse(st.activeCourseId)
    const t = course.termMap[id]
    if (!t) return
    const ty = pickType(t, 'mixed', course) || 'en2cn'
    const q = buildQuestion(t, ty, course)
    const s: Session = {
      questions: [q],
      idx: 0,
      answers: [],
      startedAt: Date.now(),
      correct: 0,
      combo: 0,
      maxCombo: 0,
      points: 0,
      locked: false,
      lastChoice: null,
      lastGain: 0,
      config: { courseId: course.id, mode: 'single', typeMode: 'mixed', count: 1, poolIds: [id] },
      active: true
    }
    setSession(s)
    changeView('quiz')
    scrollTop()
  }

  function replay() {
    const s = sessionRef.current
    if (!s || !s.config) {
      changeView('home')
      return
    }
    const cfg: SessionConfig = {
      ...s.config,
      count: s.config.mode === 'single' ? 1 : s.config.count
    }
    const pool = cfg.poolIds && cfg.poolIds.length
      ? cfg.poolIds
      : getCourse(cfg.courseId).terms.map((t) => t.id)
    startSession(pool, cfg)
  }

  function answer(i: number) {
    const s = sessionRef.current
    if (!s || s.locked) return
    const q = s.questions[s.idx]
    const opt = q.options[i]
    if (!opt) return
    const correct = !!opt.correct
    const now = Date.now()
    const course = getCourse(s.config.courseId)
    let gain = 0
    let masteredNow = false

    const ns: Session = {
      ...s,
      locked: true,
      lastChoice: i,
      answers: s.answers.slice(),
      correct: s.correct,
      combo: s.combo,
      maxCombo: s.maxCombo,
      points: s.points
    }

    commit((st) => {
      const cs = csOf(st, course.id)
      const ts = ensureTermStat(cs, q.termId)
      ts.lastAt = now
      cs.stats.answered++
      if (correct) {
        ts.c = (ts.c || 0) + 1
        ts.streak = (ts.streak || 0) + 1
        const hadWrong = (ts.w || 0) > 0
        if (!hadWrong || ts.streak >= 2) ts.mastered = true
        cs.stats.correct++
        ns.correct++
        ns.combo++
        ns.maxCombo = Math.max(ns.maxCombo, ns.combo)
        gain = 10 + Math.min(ns.combo - 1, 5) * 2
        ns.points += gain
        cs.stats.points += gain
        cs.stats.bestCombo = Math.max(cs.stats.bestCombo || 0, ns.combo)
        if (hadWrong && ts.streak === 2 && ts.mastered) masteredNow = true
      } else {
        ts.w = (ts.w || 0) + 1
        ts.streak = 0
        ts.mastered = false
        ts.lastWrongAt = now
        ns.combo = 0
      }
      cs.history.push({
        id: now.toString(36) + Math.random().toString(36).slice(2, 7),
        at: now,
        termId: q.termId,
        type: q.type,
        correct,
        choice: i
      })
      if (cs.history.length > 600) cs.history = cs.history.slice(-600)
    })

    ns.lastGain = gain
    ns.answers.push({ termId: q.termId, type: q.type, correct, choice: i, at: now, gain })
    setSession(ns)
    if (masteredNow) toast(`已掌握「${course.termMap[q.termId].cn}」，自动移出错题库`, 'ok')
    playFeedback(correct)
    setTimeout(() => {
      try {
        Taro.pageScrollTo({ selector: '.feedback', duration: 300 })
      } catch (e) {
        /* ignore */
      }
    }, 80)
  }

  function finishSession() {
    const s = sessionRef.current
    if (!s) return
    const dur = Date.now() - s.startedAt
    const ns: Session = { ...s, active: false, durationMs: dur }
    const courseId = s.config.courseId
    commit((st) => {
      const cs = csOf(st, courseId)
      cs.sessions.push({
        id: 's' + Date.now().toString(36),
        at: Date.now(),
        mode: s.config.mode,
        total: s.questions.length,
        correct: s.correct,
        points: s.points,
        durationMs: dur
      })
      if (cs.sessions.length > 80) cs.sessions = cs.sessions.slice(-80)
    })
    setSession(ns)
    changeView('result', true)
    scrollTop()
    if (s.correct / s.questions.length >= 0.8) {
      setCelebrate(true)
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current)
      celebrateTimerRef.current = setTimeout(() => setCelebrate(false), 2400)
    }
  }

  function nextQuestion() {
    const s = sessionRef.current
    if (!s) return
    if (s.idx < s.questions.length - 1) {
      setSession({ ...s, idx: s.idx + 1, locked: false, lastChoice: null, lastGain: 0 })
      scrollTop()
    } else {
      finishSession()
    }
  }

  async function quitSession() {
    const ok = await confirmDialog('退出本局答题？', '本局尚未完成，已作答的题目记录已自动存档。')
    if (!ok) return
    setSession(null)
    changeView('home', true)
    scrollTop()
  }

  async function navigate(target: ViewName) {
    const next = target === 'quiz' ? 'home' : target
    if (sessionRef.current && sessionRef.current.active) {
      const ok = await confirmDialog('退出本局答题？', '本局尚未完成，已作答的题目记录已自动存档。')
      if (!ok) return
      setSession(null)
    } else if (next === 'home' && sessionRef.current && !sessionRef.current.active) {
      setSession(null)
    }
    changeView(next)
    scrollTop()
  }

  /* ---------------- 错题筛选 ---------------- */
  function setWrongTab(tab: UiState['wrongTab']) {
    setUi((u) => ({ ...u, wrongTab: tab }))
  }
  function setWrongSort(sort: UiState['wrongSort']) {
    setUi((u) => ({ ...u, wrongSort: sort }))
  }
  function setWrongChap(ch: number) {
    setUi((u) => ({ ...u, wrongChap: ch }))
  }

  /* ---------------- 设置 / 同步 ---------------- */
  function toggleSound() {
    commit((s) => {
      s.settings.sound = !s.settings.sound
    })
    if (stateRef.current!.settings.sound) playFeedback(true)
  }

  async function copySync() {
    try {
      await Taro.setClipboardData({ data: stateRef.current!.syncCode })
      toast('同步码已复制', 'ok')
    } catch (e) {
      toast('复制失败：' + stateRef.current!.syncCode, 'bad')
    }
  }

  async function applySyncCode() {
    const raw = syncCodeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24)
    if (!raw) {
      toast('请输入同步码', 'bad')
      return
    }
    commit((s) => {
      s.syncCode = raw
    })
    setSyncCodeInput('')
    if (cloudRef.current) {
      await pullCloud(true)
      toast('已切换同步码：' + raw + '，正在合并云端存档', 'ok')
    } else {
      toast('同步码已更新为 ' + raw, 'ok')
    }
  }

  async function generateArchive() {
    try {
      const code = await packState(stateRef.current!)
      setSaveCodeText(code)
      toast('存档码已生成，可复制发送到其它设备', 'ok')
    } catch (e) {
      toast('生成存档码失败', 'bad')
    }
  }

  async function importArchive() {
    const val = saveCodeText.trim()
    if (!val) {
      toast('请先粘贴存档码', 'bad')
      return
    }
    try {
      const rem = await unpackState(val)
      if (!rem || (typeof rem !== 'object')) throw new Error('bad')
      commit((s) => {
        mergeRemote(s, rem)
      })
      toast('存档码导入成功，已合并进度', 'ok')
    } catch (e) {
      toast('存档码无效，请检查是否完整', 'bad')
    }
  }

  async function resetData() {
    const ok = await confirmDialog('重置全部数据？', '错题库、掌握度、积分与设置都会被清空，且无法恢复。')
    if (!ok) return
    const fresh = freshState()
    stateRef.current = fresh
    saveLocal(fresh)
    setState({ ...fresh })
    setSession(null)
    setUi({ wrongTab: 'active', wrongSort: 'freq', wrongChap: 0 })
    changeView('home')
    dirtyRef.current = true
    schedulePush()
    toast('已重置全部数据', 'ok')
  }

  return {
    state,
    course,
    courseState,
    courseList: COURSE_LIST,
    view,
    ui,
    session,
    cloudAvailable,
    celebrate,
    syncCodeInput,
    setSyncCodeInput,
    saveCodeText,
    setSaveCodeText,
    // actions
    switchCourse,
    toggleChapter,
    selectAllChapters,
    setTypeMode,
    setCount,
    startFromSetup,
    startWrongSession,
    startSingleTerm,
    replay,
    answer,
    nextQuestion,
    quitSession,
    navigate,
    setWrongTab,
    setWrongSort,
    setWrongChap,
    toggleSound,
    copySync,
    applySyncCode,
    generateArchive,
    importArchive,
    resetData
  }
}

export type AppStore = ReturnType<typeof useAppStore>
