import { Question, QuestionType, TypeMode } from '@/types'
import { TERMS, Term } from '@/data/vocab'

const enCount: Record<string, number> = {}
const cnCount: Record<string, number> = {}
TERMS.forEach((t) => {
  enCount[t.en] = (enCount[t.en] || 0) + 1
  cnCount[t.cn] = (cnCount[t.cn] || 0) + 1
})

export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function sharedWords(a: string, b: string): number {
  const stop: Record<string, number> = { of: 1, and: 1, the: 1, in: 1, to: 1, on: 1, for: 1, a: 1, an: 1 }
  const tok = (s: string) =>
    s.toLowerCase().replace(/[()/&.,]/g, ' ').split(/\s+/).filter((w) => w && !stop[w])
  const sa = new Set(tok(a))
  return tok(b).filter((w) => sa.has(w)).length
}

function sharedChars(a: string, b: string): number {
  const sa = new Set(a)
  let n = 0
  for (const ch of new Set(b)) if (sa.has(ch)) n++
  return n
}

export function typeAllowed(term: Term, type: QuestionType): boolean {
  return type === 'en2cn' ? enCount[term.en] === 1 : cnCount[term.cn] === 1
}

export function pickType(term: Term, mode: TypeMode): QuestionType | null {
  const canEn = typeAllowed(term, 'en2cn')
  const canCn = typeAllowed(term, 'cn2en')
  if (mode === 'en2cn') return canEn ? 'en2cn' : null
  if (mode === 'cn2en') return canCn ? 'cn2en' : null
  const arr: QuestionType[] = []
  if (canEn) arr.push('en2cn')
  if (canCn) arr.push('cn2en')
  return arr.length ? arr[Math.floor(Math.random() * arr.length)] : null
}

export function buildQuestion(term: Term, type: QuestionType): Question {
  const optKey = type === 'en2cn' ? 'cn' : 'en'
  const promptKey = type === 'en2cn' ? 'en' : 'cn'
  const cands = TERMS
    .filter((t) => t.id !== term.id && t[optKey] !== term[optKey] && t[promptKey] !== term[promptKey])
    .map((t) => {
      let score = 0
      if (t.ch === term.ch) score += 4
      score += sharedWords(t.en, term.en) * 2
      score += sharedChars(t.cn, term.cn) * 1.2
      return { t, score }
    })
    .sort((a, b) => b.score - a.score)

  const top = cands.slice(0, Math.min(16, cands.length))
  shuffle(top)
  const chosen: { t: Term; score: number }[] = []
  for (const c of top) {
    if (chosen.length >= 3) break
    if (!chosen.some((x) => x.t[optKey] === c.t[optKey])) chosen.push(c)
  }
  if (chosen.length < 3) {
    for (const c of cands) {
      if (chosen.length >= 3) break
      if (!chosen.some((x) => x.t[optKey] === c.t[optKey])) chosen.push(c)
    }
  }
  const opts = [{ term, text: term[optKey], correct: true }].concat(
    chosen.map((c) => ({ term: c.t, text: c.t[optKey], correct: false }))
  )
  shuffle(opts)
  return {
    termId: term.id,
    type,
    prompt: term[promptKey],
    options: opts.map((o) => ({ id: o.term.id, text: o.text, correct: o.correct })),
    answer: opts.findIndex((o) => o.correct)
  }
}

export function letter(i: number): string {
  return 'ABCD'[i] || ''
}
