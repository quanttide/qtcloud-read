import { Text } from '@tarojs/components'

const GLYPHS = {
  logo: '◉',
  check: '✓',
  x: '✕',
  arrow: '→',
  back: '←',
  chevron: '›',
  play: '▶',
  target: '◎',
  alert: '!',
  chart: '▥',
  settings: '⚙',
  cloud: '☁',
  copy: '⧉',
  archive: '▤',
  share: '↗',
  upload: '↥',
  trash: '⌫',
  refresh: '↻',
  home: '⌂',
  clock: '◷',
  flame: '▲',
  book: '▤',
  spark: '✦',
  trophy: '★',
  bulb: '◇',
  info: 'ⓘ'
} as const

export type IconName = keyof typeof GLYPHS

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <Text className={`icon ${className || ''}`}>{GLYPHS[name]}</Text>
}
