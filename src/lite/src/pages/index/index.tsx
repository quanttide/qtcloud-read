import { View } from '@tarojs/components'
import { useAppStore } from '@/state/useAppStore'
import { Topbar } from '@/components/Topbar'
import { BottomNav } from '@/components/BottomNav'
import { Celebration } from '@/components/Celebration'
import { HomeView } from '@/views/HomeView'
import { QuizView } from '@/views/QuizView'
import { ResultView } from '@/views/ResultView'
import { WrongView } from '@/views/WrongView'
import { StatsView } from '@/views/StatsView'
import { SettingsView } from '@/views/SettingsView'
import './index.scss'

export default function Index() {
  const store = useAppStore()
  const focus = store.view === 'quiz'

  return (
    <View className={`app ${focus ? 'app-focus' : ''}`}>
      {!focus ? <Topbar store={store} /> : null}
      <View className='container'>
        {store.view === 'home' ? <HomeView store={store} /> : null}
        {store.view === 'quiz' ? <QuizView store={store} /> : null}
        {store.view === 'result' ? <ResultView store={store} /> : null}
        {store.view === 'wrong' ? <WrongView store={store} /> : null}
        {store.view === 'stats' ? <StatsView store={store} /> : null}
        {store.view === 'settings' ? <SettingsView store={store} /> : null}
      </View>
      {!focus ? <BottomNav store={store} /> : null}
      <Celebration show={store.celebrate} />
    </View>
  )
}
