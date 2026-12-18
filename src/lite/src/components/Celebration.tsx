import { View } from '@tarojs/components'

const COLORS = ['#315EAA', '#547AB8', '#16845B', '#7BA7D9', '#D34B4B', '#274C8A']

export function Celebration({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <View className='confetti'>
      {Array.from({ length: 28 }).map((_, i) => (
        <View
          key={i}
          className='confetti-piece'
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 5) * 0.12}s`
          }}
        />
      ))}
    </View>
  )
}
