import { View, Text } from '@tarojs/components'
import { Course } from '@/data'
import { Question } from '@/types'
import { letter } from '@/logic/quiz'
import { Icon } from './Icon'

interface FeedbackProps {
  q: Question
  course: Course
  chosen: number
  review?: boolean
  gain?: number
  onNext?: () => void
  isLast?: boolean
}

export function Feedback({ q, course, chosen, review, gain, onNext, isLast }: FeedbackProps) {
  const term = course.termMap[q.termId]
  const ch = course.chapters.find((c) => c.id === term.ch)
  const isCorrect = chosen >= 0 && !!q.options[chosen] && q.options[chosen].correct
  const ansLetter = letter(q.answer)
  const chosenLetter = chosen >= 0 ? letter(chosen) : ''
  const note = course.notes[term.id] || ''

  const optionRows = q.options.map((o, i) => {
    const ot = course.termMap[o.id]
    const isChosen = i === chosen
    let reason: string
    if (o.correct) {
      reason =
        q.type === 'en2cn'
          ? `正确。「${term.en}」的规范中文译名就是「${term.cn}」。`
          : `正确。「${term.cn}」的规范英文表达就是「${term.en}」。`
    } else {
      reason =
        q.type === 'en2cn'
          ? `错误。「${o.text}」对应的英文是 ${ot.en}，与题干 ${term.en} 不符。`
          : `错误。${o.text} 的中文含义是「${ot.cn}」，并非「${term.cn}」。`
    }
    const flag = o.correct ? '正确答案' : isChosen ? '你的选择' : ''
    const cls = 'oa-row' + (o.correct ? ' correct' : '') + (!o.correct && isChosen ? ' chosen-wrong' : '')
    return (
      <View key={o.id + '-' + i} className={cls}>
        <Icon name={o.correct ? 'check' : 'x'} className='oa-mark' />
        <Text className='oa-letter'>{letter(i)}</Text>
        <View className='oa-body'>
          <View className='oa-text-row'>
            <Text className='oa-text'>{o.text}</Text>
            {flag ? <Text className='oa-flag'>{flag}</Text> : null}
          </View>
          <Text className='oa-reason'>{reason}</Text>
        </View>
      </View>
    )
  })

  let acronym = ''
  const m = term.en.match(/\(([^)]+)\)/)
  if (m && m[1].length <= 10 && /^[A-Za-z0-9&\-\s.]+$/.test(m[1])) {
    const full = term.en.replace(/\s*\([^)]*\)/, '').trim()
    acronym = `缩写记忆：${m[1]} 对应 ${term.cn}（${full}）。`
  }
  const related = course.terms
    .filter((t) => t.ch === term.ch && t.id !== term.id && Math.abs(t.no - term.no) <= 2)
    .slice(0, 3)
  const relText = related.length
    ? `同章关联：${related.map((t) => `${t.en}（${t.cn}）`).join('、')}。`
    : ''
  const hasMemo = !!note || !!acronym || !!relText

  const wrongTexts = q.options
    .filter((o) => !o.correct)
    .map((o) => `「${o.text}」`)
    .join('、')
  const stemLabel = q.type === 'en2cn' ? '题干英文术语' : '题干中文术语'
  const rightText = q.options[q.answer].text

  const scoreText = review
    ? isCorrect
      ? '答对'
      : '答错'
    : isCorrect
      ? `+${gain != null ? gain : 0} 分`
      : '已归入错题本'

  const verdictSub = review ? `正确答案：${ansLetter}「${rightText}」` : ''
  const summary = chosenLetter
    ? isCorrect
      ? `你选择了 ${chosenLetter}，正确答案也是 ${ansLetter}。`
      : `你选择了 ${chosenLetter}，正确答案是 ${ansLetter}「${rightText}」。`
    : `正确答案是 ${ansLetter}「${rightText}」。`

  return (
    <View className={`feedback ${isCorrect ? 'ok' : 'bad'}`}>
      <View className='fb-head'>
        <View className='fb-verdict'>
          <Icon name={isCorrect ? 'check' : 'x'} />
          <Text>{isCorrect ? '回答正确' : '回答错误'}</Text>
          {verdictSub ? <Text className='fb-sub'>{verdictSub}</Text> : null}
        </View>
        <Text className={`fb-score ${isCorrect ? '' : 'bad'}`}>{scoreText}</Text>
      </View>
      <Text className='fb-summary'>{summary}</Text>

      <Text className='fb-kicker'>知识解析</Text>

      <View className='fb-section'>
        <View className='fb-h'>
          <Text className='num'>01</Text>
          <Text>核心释义</Text>
        </View>
        <View className='core-meaning'>
          <Text className='cm-en'>{term.en}</Text>
          <Text className='cm-cn'>{term.cn}</Text>
          <Text className='cm-chap'>
            第 {ch ? ch.id : term.ch} 章{ch ? ` · ${ch.name}` : ''}
          </Text>
        </View>
      </View>

      <View className='fb-section'>
        <View className='fb-h'>
          <Text className='num'>02</Text>
          <Text>选项分析</Text>
        </View>
        <View className='opt-analysis'>{optionRows}</View>
      </View>

      <View className='fb-section'>
        <View className='fb-h'>
          <Text className='num'>03</Text>
          <Text>解题思路</Text>
        </View>
        <View className='reasoning'>
          <View className='reason-item'>
            <Text className='reason-num'>1</Text>
            <Text className='reason-text'>
              <Text className='b'>定位知识域：</Text>
              {stemLabel}「{q.prompt}」出自第 {ch ? ch.id : term.ch} 章《{ch ? ch.name : ''}》{ch && ch.intro ? `——${ch.intro}` : ''}
            </Text>
          </View>
          <View className='reason-item'>
            <Text className='reason-num'>2</Text>
            <Text className='reason-text'>
              <Text className='b'>抓住题眼：</Text>核心对应关系为 {term.en} ↔ {term.cn}。先回忆该词条的准确含义，再对照选项。
            </Text>
          </View>
          <View className='reason-item'>
            <Text className='reason-num'>3</Text>
            <Text className='reason-text'>
              <Text className='b'>逐项排除：</Text>其余选项 {wrongTexts} 分别指向其他概念，均与题干所指不符，可逐一排除。
            </Text>
          </View>
        </View>
        <View className='conclusion'>
          <Text>
            结论：选 {ansLetter}「{rightText}」
          </Text>
        </View>
      </View>

      {hasMemo ? (
        <View className='fb-section'>
          <View className='fb-h'>
            <Text className='num'>04</Text>
            <Text>记忆要点</Text>
          </View>
          <View className='memo'>
            {note ? <Text className='memo-p'>{note}</Text> : null}
            {acronym ? <Text className='memo-extra'>{acronym}</Text> : null}
            {relText ? <Text className='memo-extra'>{relText}</Text> : null}
          </View>
        </View>
      ) : null}

      {!review && onNext ? (
        <View className='fb-next'>
          <View className='btn primary' onClick={onNext}>
            <Text>{isLast ? '查看本局成绩' : '下一题'}</Text>
            <Icon name='arrow' />
          </View>
        </View>
      ) : null}
    </View>
  )
}
