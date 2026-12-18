import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { CHAPTERS, TERM_MAP } from '@/data/vocab'
import { letter } from '@/logic/quiz'
import { Feedback } from '@/components/Feedback'
import { Icon } from '@/components/Icon'

const CH_MAP: Record<number, (typeof CHAPTERS)[number]> = {}
CHAPTERS.forEach((c) => {
  CH_MAP[c.id] = c
})

export function QuizView({ store }: { store: AppStore }) {
  const session = store.session
  if (!session || !session.active) return null
  const q = session.questions[session.idx]
  const term = TERM_MAP[q.termId]
  const ch = CH_MAP[term.ch]
  const answered = !!session.locked
  const chosen = session.lastChoice === null ? -1 : session.lastChoice
  const total = session.questions.length
  const pct = answered ? ((session.idx + 1) / total) * 100 : (session.idx / total) * 100

  return (
    <View className='view quiz-wrap'>
      <View className='quiz-top'>
        <View className='btn-text' onClick={() => store.quitSession()}>
          <Icon name='back' />
          <Text>退出练习</Text>
        </View>
        <Text className='quiz-title'>国贸词汇练习</Text>
        <Text className='progress-info'>
          第 {session.idx + 1} / {total} 题
        </Text>
      </View>
      <View className='progress-bar'>
        <View className='progress-fill' style={{ width: `${pct}%` }} />
      </View>

      <View className='q-stage'>
        <View className='q-meta'>
          <Text className='chap-tag'>
            第 {ch.id} 章 · {ch.name}
          </Text>
        </View>
        <Text className='q-type'>{q.type === 'en2cn' ? '英译中' : '中译英'}</Text>
        <Text className={`q-prompt ${q.type === 'en2cn' ? 'q-prompt-en' : ''}`}>{q.prompt}</Text>
        <Text className='q-prompt-label'>
          {q.type === 'en2cn' ? '请选择正确的中文释义' : '请选择正确的英文表达'}
        </Text>

        <View className='options'>
          {q.options.map((o, i) => {
            let cls = 'option'
            if (answered) {
              if (o.correct) cls += ' correct'
              else if (i === chosen) cls += ' wrong'
              else cls += ' dim'
            }
            return (
              <View
                key={o.id + '-' + i}
                className={cls}
                onClick={() => {
                  if (!answered) store.answer(i)
                }}
              >
                <Text className='opt-letter'>{letter(i)}</Text>
                <Text className='opt-text'>{o.text}</Text>
                {answered && o.correct ? <Icon name='check' className='opt-mark ok' /> : null}
                {answered && !o.correct && i === chosen ? <Icon name='x' className='opt-mark bad' /> : null}
              </View>
            )
          })}
        </View>

        {session.combo > 1 ? (
          <View className='combo-line'>
            <Text className='combo-pill'>
              <Text className='combo-icon'>▲</Text> 连续答对 {session.combo} 题
            </Text>
          </View>
        ) : null}
      </View>

      {answered ? (
        <Feedback
          q={q}
          chosen={chosen}
          gain={session.lastGain}
          onNext={() => store.nextQuestion()}
          isLast={session.idx === total - 1}
        />
      ) : null}
    </View>
  )
}
