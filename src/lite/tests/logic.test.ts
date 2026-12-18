import test from 'node:test'
import assert from 'node:assert/strict'
import {
  COURSE_IDS,
  COURSE_LIST,
  COURSES,
  DEFAULT_COURSE_ID,
  buildCourse,
  getCourse,
  hasCourse,
  termGlobalId
} from '@/data'
import type { CourseSpec } from '@/data'
import {
  activeWrongTerms,
  freshCourseState,
  freshState,
  masteredCount,
  mergeRemote,
  normalizeState
} from '@/logic/state'
import { buildQuestion, pickType } from '@/logic/quiz'
import { packState, unpackState } from '@/logic/archive'

function makeSpec(id: string, title: string, terms: [string, string][]): CourseSpec {
  return {
    id,
    title,
    subtitle: '测试课程',
    chapters: [{ id: 1, short: '测试', name: '测试章节', color: '#000', intro: '测试' }],
    raw: { 1: terms },
    notes: { '1-1': '测试笔记' }
  }
}

const agri = buildCourse(
  makeSpec('agri', '农业英语', [
    ['农业', 'Agriculture'],
    ['作物', 'Crop'],
    ['土壤', 'Soil'],
    ['灌溉', 'Irrigation'],
    ['fertilizer 施肥', 'Fertilizer']
  ])
)

const trade = getCourse('trade')
const agriTerm = agri.terms[0]
const tradeTerm = trade.terms[0]

test('课程注册表：内置贸易英语课程完整，未知课程明确报错', () => {
  assert.ok(COURSE_IDS.includes(DEFAULT_COURSE_ID))
  assert.ok(hasCourse('trade'))
  assert.equal(COURSES.trade.totalTerms, 197)
  assert.equal(COURSE_LIST.length, COURSE_IDS.length)
  assert.throws(() => getCourse('nope'), /unknown course/)
  assert.equal(hasCourse('nope'), false)
})

test('课程构建：词条 id 带课程前缀，笔记映射到全局 id', () => {
  assert.equal(agri.terms[0].id, 'agri:1-1')
  assert.equal(agri.termMap['agri:1-1'].en, 'Agriculture')
  assert.equal(agri.notes['agri:1-1'], '测试笔记')
  assert.equal(trade.terms[0].id, 'trade:1-1')
  assert.ok(trade.notes['trade:1-5'] !== undefined)
  assert.equal(trade.notes['1-5'], undefined)
})

test('课程构建：重复章节、未知笔记目标会报错', () => {
  const dupChapter = makeSpec('dup', '重复章节', [['甲', 'A']])
  dupChapter.chapters.push({ id: 1, short: 'x', name: 'x', color: '#000', intro: 'x' })
  assert.throws(() => buildCourse(dupChapter), /duplicate chapter id/)

  const badNote = makeSpec('badnote', '坏笔记', [['甲', 'A']])
  badNote.notes = { '9-9': '不存在的词条' }
  assert.throws(() => buildCourse(badNote), /note references unknown term/)
})

test('v1 存档迁移：词条 id 加课程前缀，章节与统计归入默认课程', () => {
  const v1 = {
    v: 1,
    createdAt: 111,
    updatedAt: 222,
    lastSavedAt: 222,
    syncCode: 'GBOLDONE',
    settings: { sound: false },
    stats: { answered: 3, correct: 2, points: 24, bestCombo: 2 },
    termStats: {
      '1-1': { c: 1, w: 0, streak: 1, mastered: true, lastAt: 5, lastWrongAt: 0 },
      '99-9': { c: 1, w: 0, streak: 1, mastered: true, lastAt: 9, lastWrongAt: 0 }
    },
    history: [
      { id: 'h1', at: 5, termId: '1-1', type: 'en2cn', correct: true, choice: 0 },
      { id: 'h2', at: 6, termId: '1-9', type: 'en2cn', correct: false, choice: 1 }
    ],
    sessions: [{ id: 's1', at: 5, mode: 'normal', total: 1, correct: 1, points: 10, durationMs: 100 }],
    setup: { chapters: [1, 2, 99], typeMode: 'en2cn', count: 20 }
  }
  const st = normalizeState(v1)
  assert.equal(st.v, 2)
  assert.equal(st.activeCourseId, 'trade')
  assert.deepEqual(Object.keys(st.courses), ['trade'])
  const cs = st.courses.trade
  assert.equal(cs.termStats['trade:1-1'].mastered, true)
  assert.equal(cs.termStats['99-9'], undefined)
  assert.equal(cs.history.length, 2)
  assert.equal(cs.history[0].termId, 'trade:1-1')
  assert.equal(cs.history[1].termId, 'trade:1-9')
  assert.equal(cs.stats.answered, 3)
  assert.deepEqual(cs.setup.chapters, [1, 2])
  assert.equal(cs.setup.count, 20)
  assert.equal(st.settings.sound, false)
  assert.equal(st.syncCode, 'GBOLDONE')
})

test('v2 状态恢复：未知当前课程回落到默认课程，未知课程数据被丢弃', () => {
  const st = normalizeState({
    v: 2,
    activeCourseId: 'future-course',
    courses: {
      trade: freshCourseState(),
      'future-course': { nonsense: true },
      agri: {
        stats: { answered: 9, correct: 9, points: 90, bestCombo: 9 },
        termStats: {},
        history: [],
        sessions: [],
        setup: { chapters: [1], typeMode: 'mixed', count: 5 }
      }
    }
  })
  assert.equal(st.activeCourseId, 'trade')
  assert.equal(st.courses['future-course'], undefined)
  assert.equal(st.courses.agri, undefined)
  assert.ok(st.courses.trade)
})

test('题型与干扰项：只在当前课程内抽题', () => {
  const q = buildQuestion(agriTerm, 'en2cn', agri)
  assert.equal(q.termId, 'agri:1-1')
  assert.equal(q.options.length, 4)
  q.options.forEach((o) => assert.ok(o.id.startsWith('agri:'), `跨课程选项: ${o.id}`))
  assert.equal(q.options.filter((o) => o.correct).length, 1)

  const tq = buildQuestion(tradeTerm, 'en2cn', trade)
  tq.options.forEach((o) => assert.ok(o.id.startsWith('trade:'), `跨课程选项: ${o.id}`))

  assert.equal(pickType(agriTerm, 'en2cn', agri), 'en2cn')
  assert.equal(pickType(agriTerm, 'cn2en', agri), 'cn2en')
})

test('学习状态隔离：不同课程的进度互不影响', () => {
  const alphaSpec = makeSpec('alpha', '甲课程', [
    ['甲', 'Alpha'],
    ['乙', 'Beta'],
    ['丙', 'Gamma'],
    ['丁', 'Delta']
  ])
  const betaSpec = makeSpec('beta', '乙课程', [
    ['子', 'First'],
    ['丑', 'Second'],
    ['寅', 'Third'],
    ['卯', 'Fourth']
  ])
  const alpha = buildCourse(alphaSpec)
  const beta = buildCourse(betaSpec)

  const st = freshState()
  st.courses.alpha = freshCourseState()
  st.courses.beta = freshCourseState()
  const aTerm = alpha.terms[0]
  const bTerm = beta.terms[0]
  st.courses.alpha.termStats[aTerm.id] = {
    c: 1, w: 1, streak: 0, mastered: false, lastAt: 10, lastWrongAt: 10
  }
  st.courses.beta.termStats[bTerm.id] = {
    c: 2, w: 0, streak: 2, mastered: true, lastAt: 20, lastWrongAt: 0
  }

  assert.equal(activeWrongTerms(st.courses.alpha, alpha).length, 1)
  assert.equal(activeWrongTerms(st.courses.alpha, alpha)[0].id, aTerm.id)
  assert.equal(activeWrongTerms(st.courses.beta, beta).length, 0)
  assert.equal(masteredCount(st.courses.alpha, alpha), 0)
  assert.equal(masteredCount(st.courses.beta, beta), 1)

  // 同一课程内切换不影响另一课程
  st.courses.alpha.stats.answered = 5
  assert.equal(st.courses.beta.stats.answered, 0)
})

test('远程合并：按课程分别合并且不交叉，v1 存档合入贸易课程', () => {
  const current = freshState()
  const remote = {
    v: 2,
    updatedAt: Date.now() + 1000,
    activeCourseId: 'trade',
    courses: {
      trade: {
        stats: { answered: 2, correct: 1, points: 10, bestCombo: 1 },
        termStats: {
          'trade:1-1': { c: 1, w: 1, streak: 0, mastered: false, lastAt: 100, lastWrongAt: 100 }
        },
        history: [
          { id: 'rh1', at: 100, termId: 'trade:1-1', type: 'en2cn', correct: false, choice: 1 }
        ],
        sessions: [],
        setup: { chapters: [], typeMode: 'mixed', count: 10 }
      }
    }
  }
  assert.equal(mergeRemote(current, remote), true)
  assert.equal(current.courses.trade.history.length, 1)
  assert.equal(current.courses.trade.stats.answered, 2)

  const legacy = {
    v: 1,
    stats: { answered: 1, correct: 1, points: 10, bestCombo: 1 },
    termStats: { '1-2': { c: 1, w: 0, streak: 1, mastered: true, lastAt: 300, lastWrongAt: 0 } },
    history: [{ id: 'old1', at: 300, termId: '1-2', type: 'en2cn', correct: true, choice: 0 }],
    sessions: []
  }
  assert.equal(mergeRemote(current, legacy), true)
  assert.equal(current.courses.trade.termStats['trade:1-2'].mastered, true)
  assert.equal(current.courses.trade.history.length, 2)
})

test('存档码：v2 状态打包后可还原', async () => {
  const st = freshState()
  st.courses.trade.stats.answered = 7
  st.courses.trade.setup.count = 20
  const code = await packState(st)
  const back = await unpackState(code)
  assert.equal(back.v, 2)
  assert.equal(back.courses.trade.stats.answered, 7)
  assert.equal(back.courses.trade.setup.count, 20)
  assert.equal(normalizeState(back).activeCourseId, DEFAULT_COURSE_ID)
})

test('词条全局 id 工具', () => {
  assert.equal(termGlobalId('trade', '1-1'), 'trade:1-1')
})
