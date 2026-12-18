export type TypeMode = 'mixed' | 'en2cn' | 'cn2en'
export type QuestionType = 'en2cn' | 'cn2en'
export type ViewName = 'home' | 'quiz' | 'result' | 'wrong' | 'stats' | 'settings'
export type WrongTab = 'active' | 'mastered' | 'chapter'
export type WrongSort = 'freq' | 'recent'

export interface QuestionOption {
  id: string
  text: string
  correct: boolean
}

export interface Question {
  termId: string
  type: QuestionType
  prompt: string
  options: QuestionOption[]
  answer: number
}

export interface TermStat {
  c: number
  w: number
  streak: number
  mastered: boolean
  lastAt: number
  lastWrongAt: number
}

export interface HistoryItem {
  id: string
  at: number
  termId: string
  type: QuestionType
  correct: boolean
  choice: number
}

export interface SessionRecord {
  id: string
  at: number
  mode: string
  total: number
  correct: number
  points: number
  durationMs: number
}

export interface SetupConfig {
  chapters: number[]
  typeMode: TypeMode
  count: number
}

export interface AppState {
  v: number
  createdAt: number
  updatedAt: number
  lastSavedAt: number
  syncCode: string
  settings: { sound: boolean }
  stats: {
    answered: number
    correct: number
    points: number
    bestCombo: number
  }
  termStats: Record<string, TermStat>
  history: HistoryItem[]
  sessions: SessionRecord[]
  setup: SetupConfig
}

export interface AnswerRecord {
  termId: string
  type: QuestionType
  correct: boolean
  choice: number
  at: number
  gain: number
}

export interface SessionConfig {
  mode: string
  typeMode: TypeMode
  count: number
  poolIds: string[]
}

export interface Session {
  questions: Question[]
  idx: number
  answers: AnswerRecord[]
  startedAt: number
  correct: number
  combo: number
  maxCombo: number
  points: number
  locked: boolean
  lastChoice: number | null
  lastGain: number
  config: SessionConfig
  active: boolean
  durationMs?: number
}

export interface UiState {
  wrongTab: WrongTab
  wrongSort: WrongSort
  wrongChap: number
}
