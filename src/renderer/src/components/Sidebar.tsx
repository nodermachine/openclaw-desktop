import { Layout, Menu } from 'antd'
import {
  MessageOutlined,
  SettingOutlined,
  ApiOutlined,
  RobotOutlined,
  NodeIndexOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n'

const { Sider } = Layout

const isMac = navigator.userAgent.includes('Macintosh')

export function Sidebar(): React.ReactElement {
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useI18n()

  const menuItems = [
    { key: '/chat', icon: <MessageOutlined />, label: t('sidebar.chat') },
    { key: '/model', icon: <RobotOutlined />, label: t('sidebar.model') },
    { key: '/channels', icon: <NodeIndexOutlined />, label: t('sidebar.channels') },
    { key: '/settings', icon: <SettingOutlined />, label: t('sidebar.settings') }
  ]

  return (
    <Sider
      width={200}
      style={{
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
        paddingTop: isMac ? 36 : 8
      }}
    >
      <div
        style={{
          padding: '8px 16px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}
      >
        <ApiOutlined style={{ fontSize: 20, color: '#1677ff' }} />
        <span style={{ fontSize: 16, fontWeight: 600 }}>OpenClaw</span>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ borderRight: 0 }}
      />
    </Sider>
  )
}
