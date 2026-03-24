import { useState, useEffect, useRef } from 'react'
import { Spin, Result, Button } from 'antd'
import { LoadingOutlined, DisconnectOutlined } from '@ant-design/icons'
import { useGateway } from '../hooks/useGateway'
import { useI18n } from '../i18n'

export function Chat(): React.ReactElement {
  const { status, getToken, start, loading } = useGateway()
  const { t } = useI18n()
  const [url, setUrl] = useState<string | null>(null)
  const webviewRef = useRef<HTMLWebViewElement>(null)

  useEffect(() => {
    if (status === 'running') {
      getToken().then((token) => {
        if (token) {
          setUrl(`http://127.0.0.1:18789/#token=${token}`)
        } else {
          setUrl('http://127.0.0.1:18789/')
        }
      })
    } else {
      setUrl(null)
    }
  }, [status, getToken])

  if (status === 'starting') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          flexDirection: 'column',
          gap: 16
        }}
      >
        <Spin indicator={<LoadingOutlined style={{ fontSize: 36 }} />} />
        <span style={{ color: '#999' }}>{t('chat.startingGateway')}</span>
      </div>
    )
  }

  if (status === 'stopped' || status === 'error') {
    return (
      <Result
        icon={<DisconnectOutlined />}
        title={t('chat.gatewayNotRunning')}
        subTitle={
          status === 'error'
            ? t('chat.gatewayError')
            : t('chat.startToChat')
        }
        extra={
          <Button type="primary" onClick={start} loading={loading}>
            {t('chat.startGateway')}
          </Button>
        }
      />
    )
  }

  if (!url) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%'
        }}
      >
        <Spin indicator={<LoadingOutlined style={{ fontSize: 36 }} />} />
      </div>
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <webview
        ref={webviewRef as never}
        src={url}
        style={{ flex: 1, border: 'none' }}
        // @ts-ignore - webview attributes
        allowpopups="true"
      />
    </div>
  )
}
