import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { accuracy, activeWrongTerms, masteredCount } from '@/logic/state'
import { Icon } from '@/components/Icon'

export function HomeView({ store }: { store: AppStore }) {
  const course = store.course
  const cs = store.courseState
  const wrong = activeWrongTerms(cs, course)
  const sel = cs.setup.chapters
  const all = sel.length === 0
  const acc = accuracy(cs)
  const mastered = masteredCount(cs, course)
  const masteredPct = course.totalTerms ? Math.round((mastered / course.totalTerms) * 100) : 0
  const quickN = Math.min(wrong.length, 60)

  return (
    <View className='view'>
      <View className='page-head'>
        <Text className='page-title'>学习工作台</Text>
        <Text className='page-sub'>
          {course.title} · {course.subtitle}
        </Text>
      </View>

      {store.courseList.length > 1 ? (
        <View className='section'>
          <View className='section-head'>
            <Text className='section-title'>学习课程</Text>
            <Text className='section-hint'>各课程进度独立记录</Text>
          </View>
          <View className='chips'>
            {store.courseList.map((c) => (
              <View
                key={c.id}
                className={`chip ${course.id === c.id ? 'active' : ''}`}
                onClick={() => store.switchCourse(c.id)}
              >
                <Text>{c.title}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>学习进度</Text>
        </View>
        <View className='overview-card'>
          <View className='overview-stats'>
            <View className='ov-stat'>
              <Text className='ov-num'>
                {mastered}
                <Text className='ov-small'> / {course.totalTerms}</Text>
              </Text>
              <Text className='ov-label'>已掌握词条</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>{acc}%</Text>
              <Text className='ov-label'>正确率</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>{wrong.length}</Text>
              <Text className='ov-label'>待巩固</Text>
            </View>
            <View className='ov-stat'>
              <Text className='ov-num'>{cs.stats.answered}</Text>
              <Text className='ov-label'>累计答题</Text>
            </View>
          </View>
          <View className='overview-bar'>
            <View className='overview-fill' style={{ width: `${masteredPct}%` }} />
          </View>
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>开始练习</Text>
          <Text className='section-hint'>选择学习范围，配置题型和题量</Text>
        </View>
        <View className='practice-card'>
          <View className='setup-block'>
            <Text className='setup-label'>练习范围</Text>
            <View className='chapter-grid'>
              <View
                className={`chap-chip ${all ? 'active' : ''}`}
                onClick={() => store.selectAllChapters()}
              >
                <View className='chip-dot' />
                <Text className='chip-text'>全部章节</Text>
                <Text className='chip-em'>{course.totalTerms}词</Text>
              </View>
              {course.chapters.map((c) => {
                const list = course.chapterTerms[c.id] || []
                const m = list.filter((t) => cs.termStats[t.id] && cs.termStats[t.id].mastered).length
                return (
                  <View
                    key={c.id}
                    className={`chap-chip ${sel.includes(c.id) ? 'active' : ''}`}
                    onClick={() => store.toggleChapter(c.id)}
                  >
                    <View className='chip-dot' />
                    <Text className='chip-text'>
                      第{c.id}章 {c.short}
                    </Text>
                    <Text className='chip-em'>
                      {m}/{list.length}
                    </Text>
                  </View>
                )
              })}
            </View>
          </View>

          <View className='setup-row'>
            <View className='setup-block'>
              <Text className='setup-label'>题型</Text>
              <View className='seg'>
                {([
                  ['mixed', '混合'],
                  ['en2cn', '英译中'],
                  ['cn2en', '中译英']
                ] as const).map(([v, l]) => (
                  <View
                    key={v}
                    className={`seg-item ${cs.setup.typeMode === v ? 'active' : ''}`}
                    onClick={() => store.setTypeMode(v)}
                  >
                    <Text>{l}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View className='setup-block'>
              <Text className='setup-label'>题量</Text>
              <View className='seg'>
                {[5, 10, 20, 30].map((n) => (
                  <View
                    key={n}
                    className={`seg-item ${cs.setup.count === n ? 'active' : ''}`}
                    onClick={() => store.setCount(n)}
                  >
                    <Text>{n} 题</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View className='start-row'>
            <View className='btn primary big' onClick={() => store.startFromSetup()}>
              <Icon name='play' />
              <Text>开始练习</Text>
            </View>
            <View
              className={`btn ghost ${wrong.length ? '' : 'disabled'}`}
              onClick={() => {
                if (wrong.length) store.startWrongSession()
              }}
            >
              <Icon name='target' />
              <Text>
                错题强化{wrong.length ? ` · ${quickN} 题` : ''}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>学习入口</Text>
        </View>
        <View className='quick-row'>
          <View className='quick-card' onClick={() => store.navigate('wrong')}>
            <View className='qc-icon bad'>
              <Icon name='alert' />
            </View>
            <View className='qc-body'>
              <Text className='qc-title'>错题本</Text>
              <Text className='qc-desc'>{wrong.length} 个词条待巩固</Text>
            </View>
            <Icon name='chevron' className='qc-arrow' />
          </View>
          <View className='quick-card' onClick={() => store.navigate('stats')}>
            <View className='qc-icon'>
              <Icon name='chart' />
            </View>
            <View className='qc-body'>
              <Text className='qc-title'>学习统计</Text>
              <Text className='qc-desc'>查看章节掌握情况</Text>
            </View>
            <Icon name='chevron' className='qc-arrow' />
          </View>
          <View className='quick-card' onClick={() => store.navigate('settings')}>
            <View className='qc-icon'>
              <Icon name='cloud' />
            </View>
            <View className='qc-body'>
              <Text className='qc-title'>同步与设置</Text>
              <Text className='qc-desc'>管理学习存档</Text>
            </View>
            <Icon name='chevron' className='qc-arrow' />
          </View>
        </View>
      </View>
    </View>
  )
}
