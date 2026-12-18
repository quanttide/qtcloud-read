import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import {
  accuracy,
  activeWrongTerms,
  masteredCount,
  masteredWrongTerms,
  timeAgo
} from '@/logic/state'
import { Icon } from '@/components/Icon'

export function StatsView({ store }: { store: AppStore }) {
  const course = store.course
  const cs = store.courseState
  const s = cs.stats
  const acc = accuracy(cs)
  const mastered = masteredCount(cs, course)
  const masteredPct = course.totalTerms ? Math.round((mastered / course.totalTerms) * 100) : 0
  const days = new Set(cs.history.map((h) => new Date(h.at).toDateString())).size
  const wrong = activeWrongTerms(cs, course).length
  const masteredW = masteredWrongTerms(cs, course).length

  const recent = cs.history.slice(-14).reverse()

  return (
    <View className='view'>
      <View className='page-head'>
        <Text className='page-title'>学习统计</Text>
        <Text className='page-sub'>查看整体学习情况与章节掌握度</Text>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>学习概况</Text>
        </View>
        <View className='overview-card'>
          <View className='overview-stats'>
            <View className='ov-stat'>
              <Text className='ov-num'>{s.answered}</Text>
              <Text className='ov-label'>累计答题</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>{acc}%</Text>
              <Text className='ov-label'>正确率</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>
                {mastered}
                <Text className='ov-small'> / {course.totalTerms}</Text>
              </Text>
              <Text className='ov-label'>已掌握词条</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>{s.points}</Text>
              <Text className='ov-label'>总积分</Text>
            </View>
          </View>
          <View className='overview-bar'>
            <View className='overview-fill' style={{ width: `${masteredPct}%` }} />
          </View>
          <View className='overview-meta'>
            <Text className='meta-item'>
              最高连对 <Text className='meta-b'>{s.bestCombo || 0}</Text>
            </Text>
            <Text className='meta-item'>
              学习天数 <Text className='meta-b'>{days}</Text>
            </Text>
            <Text className='meta-item'>
              待巩固 <Text className='meta-b'>{wrong}</Text>
            </Text>
            <Text className='meta-item'>
              已攻克 <Text className='meta-b'>{masteredW}</Text>
            </Text>
          </View>
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>章节掌握度</Text>
          <Text className='section-hint'>已掌握词条 / 本章总词条</Text>
        </View>
        <View className='panel chapter-mastery'>
          {course.chapters.map((c) => {
            const list = course.chapterTerms[c.id] || []
            const m = list.filter((t) => cs.termStats[t.id] && cs.termStats[t.id].mastered).length
            const pct = list.length ? Math.round((m / list.length) * 100) : 0
            return (
              <View key={c.id} className='cm-row'>
                <View className='cm-name'>
                  <View className='cm-dot' />
                  <Text className='cm-name-text'>
                    第 {c.id} 章 {c.short}
                  </Text>
                </View>
                <View className='cm-bar'>
                  <View className='cm-fill' style={{ width: `${pct}%` }} />
                </View>
                <Text className='cm-count'>
                  {m} / {list.length}
                </Text>
              </View>
            )
          })}
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>最近学习记录</Text>
          <Text className='section-hint'>最近 {recent.length} 条</Text>
        </View>
        <View className='panel history-list'>
          {recent.length ? (
            recent.map((h) => {
              const t = course.termMap[h.termId]
              if (!t) return null
              return (
                <View key={h.id} className='history-row'>
                  <View className={`hr-dot ${h.correct ? 'ok' : 'bad'}`} />
                  <Text className='hr-term'>
                    {t.en}
                    <Text className='hr-cn'> · {t.cn}</Text>
                  </Text>
                  <Text className='hr-chap'>第 {t.ch} 章</Text>
                  <Text className='hr-time'>{timeAgo(h.at)}</Text>
                </View>
              )
            })
          ) : (
            <View className='empty'>
              <View className='empty-ic'>
                <Icon name='chart' />
              </View>
              <Text className='empty-title'>还没有答题记录</Text>
              <Text className='empty-desc'>完成第一局练习后，这里会显示你的答题轨迹。</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  )
}
