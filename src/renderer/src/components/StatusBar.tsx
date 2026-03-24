import { Tag, Button, Space, Tooltip } from 'antd'
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
  MinusCircleOutlined
} from '@ant-design/icons'
import { useGateway, GatewayStatus } from '../hooks/useGateway'
import { useI18n } from '../i18n'
import type { LocaleKeys } from '../i18n'

const statusKeys: Record<GatewayStatus, { color: string; icon: React.ReactNode; labelKey: LocaleKeys }> = {
  stopped: { color: 'default', icon: <MinusCircleOutlined />, labelKey: 'statusBar.stopped' },
  starting: { color: 'processing', icon: <LoadingOutlined />, labelKey: 'statusBar.starting' },
  running: { color: 'success', icon: <CheckCircleOutlined />, labelKey: 'statusBar.running' },
  error: { color: 'error', icon: <CloseCircleOutlined />, labelKey: 'statusBar.error' }
}

export function StatusBar(): React.ReactElement {
  const { status, info, loading, start, stop, restart } = useGateway()
  const { t } = useI18n()
  const config = statusKeys[status]

  const formatUptime = (ms: number | null): string => {
    if (!ms) return ''
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    if (hours > 0) return `${hours}h ${minutes % 60}m`
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`
    return `${seconds}s`
  }

  return (
    <div
      style={{
        height: 36,
        borderTop: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        background: '#fafafa',
        fontSize: 12
      }}
    >
      <Space size={12}>
        <Tag icon={config.icon} color={config.color}>
          {t('statusBar.gateway')}: {t(config.labelKey)}
        </Tag>
        {status === 'running' && info && (
          <>
            <span style={{ color: '#999' }}>{t('statusBar.port')}: {info.port}</span>
            {info.uptime && (
              <span style={{ color: '#999' }}>{t('statusBar.uptime')}: {formatUptime(info.uptime)}</span>
            )}
          </>
        )}
        {status === 'error' && info?.error && (
          <Tooltip title={info.error}>
            <span style={{ color: '#ff4d4f', cursor: 'help' }}>
              {info.error.slice(0, 50)}
            </span>
          </Tooltip>
        )}
      </Space>
      <Space size={4}>
        {status === 'stopped' || status === 'error' ? (
          <Button
            type="text"
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={start}
            loading={loading}
          >
            {t('common.start')}
          </Button>
        ) : status === 'running' ? (
          <>
            <Button
              type="text"
              size="small"
              icon={<ReloadOutlined />}
              onClick={restart}
              loading={loading}
            >
              {t('common.restart')}
            </Button>
            <Button
              type="text"
              size="small"
              danger
              icon={<PauseCircleOutlined />}
              onClick={stop}
              loading={loading}
            >
              {t('common.stop')}
            </Button>
          </>
        ) : null}
      </Space>
    </div>
  )
}
