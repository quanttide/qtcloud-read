import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { Term } from '@/data'
import {
  activeWrongTerms,
  masteredWrongTerms,
  timeAgo
} from '@/logic/state'
import { Icon } from '@/components/Icon'

export function WrongView({ store }: { store: AppStore }) {
  const course = store.course
  const cs = store.courseState
  const ui = store.ui
  const active = activeWrongTerms(cs, course)
  const masteredW = masteredWrongTerms(cs, course)
  const chapterOf = (id: number) => course.chapters.find((c) => c.id === id)

  const wrongSortFn = (a: Term, b: Term) => {
    const sa = cs.termStats[a.id]
    const sb = cs.termStats[b.id]
    if (ui.wrongSort === 'recent') return (sb.lastWrongAt || 0) - (sa.lastWrongAt || 0)
    if ((sb.w || 0) !== (sa.w || 0)) return (sb.w || 0) - (sa.w || 0)
    return (sb.lastWrongAt || 0) - (sa.lastWrongAt || 0)
  }

  const sorted = active.slice().sort(wrongSortFn)

  let insight = ''
  if (active.length) {
    const byCh: Record<number, number> = {}
    active.forEach((t) => {
      byCh[t.ch] = (byCh[t.ch] || 0) + 1
    })
    const top = Object.entries(byCh).sort((a, b) => b[1] - a[1])[0]
    const c = chapterOf(Number(top[0]))
    insight = `待巩固错题主要集中在第 ${c ? c.id : top[0]} 章 ${c ? c.name : ''}（${top[1]} 题）。连续答对 2 次或首次答对后，系统会自动将其移出错题库。`
  } else if (masteredW.length) {
    insight = `待巩固错题为 0，你已攻克 ${masteredW.length} 道曾经答错的词条。`
  }

  const chapSet = Array.from(new Set(active.map((t) => t.ch))).sort((a, b) => a - b)
  const tabs: [string, string][] = [
    ['active', '待巩固 ' + active.length],
    ['mastered', '已攻克 ' + masteredW.length],
    ['chapter', '按章节']
  ]

  const renderCard = (t: Term) => {
    const s = cs.termStats[t.id]
    const ch = chapterOf(t.ch)
    const isMastered = !!s.mastered
    const streak = Math.min(s.streak || 0, 2)
    return (
      <View key={t.id} className='wrong-card'>
        <View className='wc-main'>
          <Text className='wc-en'>{t.en}</Text>
          <Text className='wc-cn'>{t.cn}</Text>
          <View className='wc-meta'>
            <Text className='chap-tag'>
              第 {t.ch} 章{ch ? ` · ${ch.name}` : ''}
            </Text>
            <Text className={`wc-flag ${isMastered ? 'ok' : 'warn'}`}>
              {isMastered ? '已掌握' : '待巩固'}
            </Text>
            <Text className='wc-meta-text'>答错 {s.w} 次</Text>
            <Text className='wc-meta-text'>最近答错：{timeAgo(s.lastWrongAt)}</Text>
            <View className='wc-progress'>
              <Text className='wc-meta-text'>连对进度</Text>
              <View className='wc-dots'>
                {[1, 2].map((n) => (
                  <View key={n} className={`wc-dot ${streak >= n ? 'on' : ''}`} />
                ))}
              </View>
              <Text className='wc-meta-text'>{streak}/2</Text>
            </View>
          </View>
        </View>
        <View className='wc-actions'>
          <View className='btn small ghost' onClick={() => store.startSingleTerm(t.id)}>
            <Text>练习此词</Text>
          </View>
        </View>
      </View>
    )
  }

  let listNode
  if (ui.wrongTab === 'active') {
    let arr = sorted
    if (ui.wrongChap) arr = arr.filter((t) => t.ch === ui.wrongChap)
    listNode = arr.length ? (
      <View className='wrong-list'>{arr.map((t) => renderCard(t))}</View>
    ) : (
      <View className='empty'>
        <View className='empty-ic'>
          <Icon name='check' />
        </View>
        <Text className='empty-title'>没有符合条件的错题</Text>
        <Text className='empty-desc'>试试切换章节筛选，或去练习几道新题。</Text>
      </View>
    )
  } else if (ui.wrongTab === 'mastered') {
    listNode = masteredW.length ? (
      <View className='wrong-list'>
        {masteredW
          .slice()
          .sort((a, b) => (cs.termStats[b.id].lastAt || 0) - (cs.termStats[a.id].lastAt || 0))
          .map((t) => renderCard(t))}
      </View>
    ) : (
      <View className='empty'>
        <View className='empty-ic'>
          <Icon name='trophy' />
        </View>
        <Text className='empty-title'>还没有攻克的错题</Text>
        <Text className='empty-desc'>答错的词条在错题强化中连续答对 2 次后，会出现在这里。</Text>
      </View>
    )
  } else {
    const groups: Record<number, Term[]> = {}
    active.forEach((t) => {
      ;(groups[t.ch] = groups[t.ch] || []).push(t)
    })
    const chs = Object.keys(groups)
      .map(Number)
      .sort((a, b) => a - b)
    listNode = chs.length ? (
      <View className='wrong-list'>
        {chs.map((chId) => {
          const ch = chapterOf(chId)
          const arr = groups[chId].slice().sort(wrongSortFn)
          return (
            <View key={chId}>
              <View className='group-head'>
                <View className='group-dot' />
                <Text>
                  第 {chId} 章{ch ? ` ${ch.name}` : ''} · {arr.length} 题
                </Text>
              </View>
              {arr.map((t) => renderCard(t))}
            </View>
          )
        })}
      </View>
    ) : (
      <View className='empty'>
        <View className='empty-ic'>
          <Icon name='check' />
        </View>
        <Text className='empty-title'>错题库是空的</Text>
        <Text className='empty-desc'>答错的词条会自动按章节归纳到这里。</Text>
      </View>
    )
  }

  return (
    <View className='view'>
      <View className='page-head'>
        <Text className='page-title'>错题本</Text>
        <Text className='page-sub'>需要重新理解和巩固的词汇</Text>
      </View>

      <View className='summary-row'>
        <View className='summary-item'>
          <Text className='summary-label'>待巩固</Text>
          <Text className='summary-num'>{active.length}</Text>
        </View>
        <View className='summary-item'>
          <Text className='summary-label'>已攻克</Text>
          <Text className='summary-num'>{masteredW.length}</Text>
        </View>
        <View className='summary-item'>
          <Text className='summary-label'>覆盖章节</Text>
          <Text className='summary-num'>
            {new Set(active.map((t) => t.ch)).size}
            <Text className='summary-small'> / {course.chapters.length}</Text>
          </Text>
        </View>
      </View>

      {insight ? (
        <View className='ws-insight'>
          <Icon name='bulb' className='ws-icon' />
          <Text className='ws-text'>{insight}</Text>
        </View>
      ) : null}

      <View className='toolbar'>
        <View className='chips'>
          {tabs.map(([v, l]) => (
            <View
              key={v}
              className={`chip ${ui.wrongTab === v ? 'active' : ''}`}
              onClick={() => store.setWrongTab(v as any)}
            >
              <Text>{l}</Text>
            </View>
          ))}
        </View>
        <View className='spacer' />
        {active.length ? (
          <View className='btn small primary' onClick={() => store.startWrongSession()}>
            <Icon name='play' />
            <Text>全部错题强化（{Math.min(active.length, 60)} 题）</Text>
          </View>
        ) : null}
      </View>

      {ui.wrongTab === 'active' ? (
        <View className='toolbar'>
          <View className='chips'>
            <View
              className={`chip ${ui.wrongChap === 0 ? 'active' : ''}`}
              onClick={() => store.setWrongChap(0)}
            >
              <Text>全部章节</Text>
            </View>
            {chapSet.map((c) => (
              <View
                key={c}
                className={`chip ${ui.wrongChap === c ? 'active' : ''}`}
                onClick={() => store.setWrongChap(c)}
              >
                <Text>第 {c} 章</Text>
              </View>
            ))}
          </View>
          <View className='spacer' />
          <View className='chips'>
            <View
              className={`chip ${ui.wrongSort === 'freq' ? 'active' : ''}`}
              onClick={() => store.setWrongSort('freq')}
            >
              <Text>按错误次数</Text>
            </View>
            <View
              className={`chip ${ui.wrongSort === 'recent' ? 'active' : ''}`}
              onClick={() => store.setWrongSort('recent')}
            >
              <Text>按最近</Text>
            </View>
          </View>
        </View>
      ) : null}

      {listNode}
    </View>
  )
}
