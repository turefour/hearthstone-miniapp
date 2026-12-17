import hbSDK from '@heybox/hb-sdk'
import './styles.css'
import './app.js'

/** Match the host navigation bar to the dark tavern theme. */
function syncNavigationBar() {
  hbSDK.viewport
    .setNavigationBarStyle({ foregroundStyle: 'light' })
    .catch((error) => console.warn('无法同步导航栏样式', error))
}

syncNavigationBar()
