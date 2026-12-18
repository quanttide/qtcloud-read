import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { getCourse } from '@/data'
import { activeWrongTerms, fmtDur } from '@/logic/state'
import { Feedback } from '@/components/Feedback'
import { Icon } from '@/components/Icon'

export function ResultView({ store }: { store: AppStore }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const session = store.session
  if (!session) return null
  const course = getCourse(session.config.courseId)
  const cs = store.state.courses[course.id] || store.courseState
  const total = session.questions.length
  const acc = Math.round((session.correct / total) * 100)
  const title =
    acc >= 90
      ? '太稳了，术语担当！'
      : acc >= 75
        ? '不错，基础很扎实'
        : acc >= 60
          ? '再练一轮就熟了'
          : '别急，错题本就是提分宝库'
  const ringColor = acc >= 80 ? '#16845B' : acc >= 60 ? '#315EAA' : '#D34B4B'
  const dur = session.durationMs != null ? session.durationMs : Date.now() - session.startedAt
  const wrongNow = activeWrongTerms(cs, course).length

  return (
    <View className='view result-wrap'>
      <View className='result-card'>
        <View className='ring' style={{ borderColor: ringColor }}>
          <View className='ring-inner'>
            <Text className='ring-num'>{acc}%</Text>
            <Text className='ring-label'>正确率</Text>
          </View>
        </View>
        <Text className='result-title'>{title}</Text>
        <Text className='result-meta'>
          {session.config.mode === 'wrong' ? '错题强化 · ' : ''}本局 {total} 题 · 答对 {session.correct} 题 · 用时 {fmtDur(dur)}
        </Text>
        <View className='result-stats'>
          <View className='rs'>
            <Text className='rs-num'>
              {session.correct}
              <Text className='rs-small'>/{total}</Text>
            </Text>
            <Text className='rs-label'>答对题数</Text>
          </View>
          <View className='rs'>
            <Text className='rs-num'>{session.maxCombo}</Text>
            <Text className='rs-label'>最高连对</Text>
          </View>
          <View className='rs'>
            <Text className='rs-num'>+{session.points}</Text>
            <Text className='rs-label'>本局积分</Text>
          </View>
        </View>
        <View className='result-actions'>
          <View className='btn primary' onClick={() => store.replay()}>
            <Icon name='refresh' />
            <Text>再来一局</Text>
          </View>
          <View
            className={`btn ghost ${wrongNow ? '' : 'disabled'}`}
            onClick={() => {
              if (wrongNow) store.startWrongSession()
            }}
          >
            <Icon name='target' />
            <Text>错题强化</Text>
          </View>
          <View className='btn ghost' onClick={() => store.navigate('home')}>
            <Icon name='home' />
            <Text>返回首页</Text>
          </View>
        </View>
      </View>

      <View className='review-list'>
        <Text className='review-title'>本局题目回顾（点击展开完整解析）</Text>
        {session.questions.map((q, i) => {
          const a = session.answers[i]
          const t = course.termMap[q.termId]
          const ch = course.chapters.find((c) => c.id === t.ch)
          const ok = !!(a && a.correct)
          const open = openIdx === i
          return (
            <View key={q.termId + '-' + i} className='review-item'>
              <View className='review-summary' onClick={() => setOpenIdx(open ? null : i)}>
                <View className={`rv-status ${ok ? 'ok' : 'bad'}`}>
                  <Icon name={ok ? 'check' : 'x'} />
                </View>
                <Text className='rv-term'>
                  {t.en} <Text className='rv-cn'>· {t.cn}</Text>
                </Text>
                <Text className='rv-type'>
                  {q.type === 'en2cn' ? '英译中' : '中译英'} · 第{ch ? ch.id : t.ch}章
                </Text>
                <Icon name='chevron' className={`rv-caret ${open ? 'open' : ''}`} />
              </View>
              {open ? (
                <View className='review-body'>
                  <Feedback q={q} course={course} chosen={a ? a.choice : -1} review />
                </View>
              ) : null}
            </View>
          )
        })}
      </View>
    </View>
  )
}
