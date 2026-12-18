import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import type { ViewName } from '@/types'
import { activeWrongTerms } from '@/logic/state'
import { Icon, IconName } from './Icon'

const ITEMS: { view: ViewName; label: string; icon: IconName }[] = [
  { view: 'home', label: '练习', icon: 'book' },
  { view: 'wrong', label: '错题本', icon: 'alert' },
  { view: 'stats', label: '学习统计', icon: 'chart' },
  { view: 'settings', label: '设置', icon: 'settings' }
]

export function BottomNav({ store }: { store: AppStore }) {
  const navView = store.view === 'quiz' || store.view === 'result' ? 'home' : store.view
  const wrongCount = activeWrongTerms(store.courseState, store.course).length
  return (
    <View className='bottom-nav'>
      {ITEMS.map((item) => (
        <View
          key={item.view}
          className={`nav-item ${navView === item.view ? 'active' : ''}`}
          onClick={() => store.navigate(item.view)}
        >
          <View className='nav-icon-wrap'>
            <Icon name={item.icon} className='nav-icon' />
            {item.view === 'wrong' && wrongCount > 0 ? (
              <Text className='nav-badge'>{wrongCount > 99 ? '99+' : String(wrongCount)}</Text>
            ) : null}
          </View>
          <Text className='nav-label'>{item.label}</Text>
        </View>
      ))}
    </View>
  )
}
