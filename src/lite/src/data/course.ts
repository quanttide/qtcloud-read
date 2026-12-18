export interface Chapter {
  id: number
  short: string
  name: string
  color: string
  intro: string
}

export interface Term {
  id: string
  ch: number
  no: number
  cn: string
  en: string
}

/* 课程包的原始描述：章节、分章词条、词条笔记。词条 id 在构建时补上课程前缀。 */
export interface CourseSpec {
  id: string
  title: string
  subtitle: string
  chapters: Chapter[]
  raw: Record<number, [string, string][]>
  notes: Record<string, string>
}

/* 构建后的课程：教学内容只读，不包含任何学习进度。 */
export interface Course {
  id: string
  title: string
  subtitle: string
  chapters: Chapter[]
  terms: Term[]
  termMap: Record<string, Term>
  chapterTerms: Record<number, Term[]>
  notes: Record<string, string>
  totalTerms: number
}

export function termGlobalId(courseId: string, localId: string): string {
  return `${courseId}:${localId}`
}

const COURSE_ID_RE = /^[a-z0-9_-]+$/

/* 构建并校验课程包：章节 id 与词条 id 必须唯一，笔记必须指向已有词条。 */
export function buildCourse(spec: CourseSpec): Course {
  if (!COURSE_ID_RE.test(spec.id)) {
    throw new Error(`invalid course id: ${spec.id}`)
  }
  const chapterIds = new Set<number>()
  for (const c of spec.chapters) {
    if (chapterIds.has(c.id)) {
      throw new Error(`duplicate chapter id in course ${spec.id}: ${c.id}`)
    }
    chapterIds.add(c.id)
  }
  const terms: Term[] = []
  const termMap: Record<string, Term> = {}
  const chapterTerms: Record<number, Term[]> = {}
  spec.chapters.forEach((c) => {
    const rows = spec.raw[c.id] || []
    rows.forEach((pair, i) => {
      const localId = `${c.id}-${i + 1}`
      const id = termGlobalId(spec.id, localId)
      if (termMap[id]) {
        throw new Error(`duplicate term id in course ${spec.id}: ${id}`)
      }
      const term: Term = { id, ch: c.id, no: i + 1, cn: pair[0], en: pair[1] }
      terms.push(term)
      termMap[id] = term
      ;(chapterTerms[c.id] = chapterTerms[c.id] || []).push(term)
    })
  })
  for (const chKey of Object.keys(spec.raw)) {
    const chId = Number(chKey)
    if (!chapterIds.has(chId)) {
      throw new Error(`raw terms reference unknown chapter ${chKey} in course ${spec.id}`)
    }
  }
  const notes: Record<string, string> = {}
  for (const localId of Object.keys(spec.notes)) {
    const id = termGlobalId(spec.id, localId)
    if (!termMap[id]) {
      throw new Error(`note references unknown term ${localId} in course ${spec.id}`)
    }
    notes[id] = spec.notes[localId]
  }
  return {
    id: spec.id,
    title: spec.title,
    subtitle: spec.subtitle,
    chapters: spec.chapters,
    terms,
    termMap,
    chapterTerms,
    notes,
    totalTerms: terms.length
  }
}
