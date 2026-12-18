import { View, Text } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { Icon } from './Icon'

export function Topbar({ store }: { store: AppStore }) {
  const isCloud = store.cloudAvailable
  return (
    <View className='topbar'>
      <View className='brand'>
        <View className='brand-mark'>
          <Icon name='logo' />
        </View>
        <Text className='brand-title'>{store.course.title}</Text>
      </View>
      <View className={`sync-pill ${isCloud ? 'online' : ''}`}>
        <View className='sync-dot' />
        <Text className='sync-text'>{isCloud ? '云同步' : '本地存档'}</Text>
      </View>
    </View>
  )
}
