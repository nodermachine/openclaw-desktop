import { useState, useEffect } from 'react'
import { Layout, ConfigProvider, Spin } from 'antd'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { StatusBar } from './components/StatusBar'
import { Chat } from './pages/Chat'
import { ModelConfig } from './pages/ModelConfig'
import { ChannelConfig } from './pages/ChannelConfig'
import { Settings } from './pages/Settings'
import { Setup } from './pages/Setup'

const { Content } = Layout

function App(): React.JSX.Element {
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null)

  useEffect(() => {
    window.api.setup.needsSetup().then(setNeedsSetup)
  }, [])

  // Loading state
  if (needsSetup === null) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Spin size="large" />
      </div>
    )
  }

  // First-run setup wizard
  if (needsSetup) {
    return (
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1677ff'
          }
        }}
      >
        <Setup onComplete={() => setNeedsSetup(false)} />
      </ConfigProvider>
    )
  }

  // Main app with sidebar navigation
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff'
        }
      }}
    >
      <HashRouter>
        <Layout style={{ height: '100vh' }}>
          <Sidebar />
          <Layout style={{ display: 'flex', flexDirection: 'column' }}>
            <Content style={{ flex: 1, overflow: 'hidden' }}>
              <Routes>
                <Route path="/chat" element={<Chat />} />
                <Route path="/model" element={<ModelConfig />} />
                <Route path="/channels" element={<ChannelConfig />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/chat" replace />} />
              </Routes>
            </Content>
            <StatusBar />
          </Layout>
        </Layout>
      </HashRouter>
    </ConfigProvider>
  )
}

export default App
