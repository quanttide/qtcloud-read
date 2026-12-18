import { View, Text, Input, Textarea } from '@tarojs/components'
import type { AppStore } from '@/state/useAppStore'
import { fmtDateTime } from '@/logic/state'
import { Icon } from '@/components/Icon'

export function SettingsView({ store }: { store: AppStore }) {
  const st = store.state
  const cs = store.courseState
  const cloud = store.cloudAvailable
  const saved = st.lastSavedAt ? fmtDateTime(st.lastSavedAt) : '尚未保存'
  const sizeKb = Math.max(1, Math.round(JSON.stringify(st).length / 1024))

  return (
    <View className='view'>
      <View className='page-head'>
        <Text className='page-title'>设置</Text>
        <Text className='page-sub'>管理同步、学习偏好与本地数据</Text>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>同步与设备</Text>
        </View>
        <View className='card'>
          <View className='card-title-row'>
            <Icon name='cloud' className='card-icon' />
            <Text className='card-title'>多端同步</Text>
          </View>
          <Text className='card-desc'>
            {cloud
              ? '已连接云端同步服务。在其它设备打开同一链接并填入下方同步码，进度会自动合并共享；答题时实时写入云端。'
              : '当前为本地离线模式。进度会自动存在本机；把「同步码」或「存档码」复制到另一台设备即可共享。'}
          </Text>
          <View className={`sync-status ${cloud ? 'online' : ''}`}>
            <View className='sdot' />
            <Text>{cloud ? '云同步已连接 · 自动合并' : '本地模式 · 自动存档'}</Text>
          </View>
          <Text className='field-label'>我的同步码</Text>
          <View className='code-box'>
            <Text className='code-text'>{st.syncCode}</Text>
            <View className='btn small ghost' onClick={() => store.copySync()}>
              <Icon name='copy' />
              <Text>复制</Text>
            </View>
          </View>
          <Text className='field-label'>在另一台设备使用同步码</Text>
          <View className='row'>
            <Input
              className='input'
              value={store.syncCodeInput}
              maxlength={24}
              placeholder='输入同步码，例如 GB7K2M9Q'
              onInput={(e) => store.setSyncCodeInput(e.detail.value)}
            />
            <View className='btn small primary' onClick={() => store.applySyncCode()}>
              <Text>使用此码</Text>
            </View>
          </View>
          <Text className='info-note'>
            {cloud
              ? '提示：切换同步码后会载入该码对应的云端存档，并与本机进度自动合并。'
              : '提示：离线模式下请通过下方「存档码」在设备之间传递数据。'}
          </Text>
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>学习偏好</Text>
        </View>
        <View className='card'>
          <View className='card-title-row'>
            <Icon name='bulb' className='card-icon' />
            <Text className='card-title'>答题反馈</Text>
          </View>
          <View className='setting-row'>
            <View className='sr-body'>
              <Text className='sr-title'>答题提示</Text>
              <Text className='sr-desc'>答对 / 答错时的轻提示反馈</Text>
            </View>
            <View
              className={`switch ${st.settings.sound ? 'on' : ''}`}
              onClick={() => store.toggleSound()}
            >
              <View className='switch-knob' />
            </View>
          </View>
        </View>
      </View>

      <View className='section'>
        <View className='section-head'>
          <Text className='section-title'>数据管理</Text>
        </View>
        <View className='card'>
          <View className='card-title-row'>
            <Icon name='clock' className='card-icon' />
            <Text className='card-title'>自动存档</Text>
          </View>
          <Text className='card-desc'>每次答题、交卷、修改设置后立即自动保存，无需手动点击。</Text>
          <View className='setting-row'>
            <View className='sr-body'>
              <Text className='sr-title'>上次自动存档</Text>
              <Text className='sr-desc'>{saved}</Text>
            </View>
            <Text className='wc-flag ok'>已开启</Text>
          </View>
          <View className='setting-row'>
            <View className='sr-body'>
              <Text className='sr-title'>本机存档概况</Text>
              <Text className='sr-desc'>
                约 {sizeKb} KB · 已答 {cs.stats.answered} 题 · 历史 {cs.history.length} 条
              </Text>
            </View>
          </View>
          <View className='setting-row'>
            <View className='sr-body'>
              <Text className='sr-title'>重置全部数据</Text>
              <Text className='sr-desc'>清空错题库、统计与设置，操作不可恢复</Text>
            </View>
            <View className='btn small ghost danger' onClick={() => store.resetData()}>
              <Icon name='trash' />
              <Text>重置</Text>
            </View>
          </View>
        </View>

        <View className='card card-gap'>
          <View className='card-title-row'>
            <Icon name='archive' className='card-icon' />
            <Text className='card-title'>存档码（离线多端共享）</Text>
          </View>
          <Text className='card-desc'>
            点击「生成当前存档码」，把得到的文本发到另一台设备，在下方粘贴并导入，即可合并错题库与学习进度。数据只在两端之间传递，不经过第三方。
          </Text>
          <View className='row'>
            <View className='btn primary' onClick={() => store.generateArchive()}>
              <Icon name='share' />
              <Text>生成当前存档码</Text>
            </View>
            <View className='btn ghost' onClick={() => store.importArchive()}>
              <Icon name='upload' />
              <Text>导入存档码</Text>
            </View>
          </View>
          <Text className='field-label'>存档码</Text>
          <Textarea
            className='code-input'
            value={store.saveCodeText}
            placeholder='点击「生成当前存档码」后会显示在这里；也可以把另一台设备的存档码粘贴到这里，再点击「导入存档码」。'
            onInput={(e) => store.setSaveCodeText(e.detail.value)}
          />
          <Text className='info-note'>
            存档码包含错题库、词条掌握度与学习统计；导入时会与当前数据自动合并，不会覆盖你已有的进度。
          </Text>
        </View>
      </View>
    </View>
  )
}
