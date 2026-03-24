import { useState, useEffect } from 'react'
import { Card, Typography, Space, Descriptions, Button, message, Popconfirm, Tag, Select } from 'antd'
import {
  ReloadOutlined,
  FolderOpenOutlined,
  InfoCircleOutlined,
  ClearOutlined,
  GlobalOutlined
} from '@ant-design/icons'
import { useGateway } from '../hooks/useGateway'
import { useI18n, type Locale } from '../i18n'

const { Title, Paragraph, Text } = Typography

export function Settings(): React.ReactElement {
  const { status, info, restart, loading } = useGateway()
  const { t, locale, setLocale } = useI18n()
  const [appVersion] = useState('1.0.0')
  const [config, setConfig] = useState<Record<string, unknown>>({})
  const [configLoading, setConfigLoading] = useState(true)

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async (): Promise<void> => {
    setConfigLoading(true)
    try {
      const result = await window.api.config.read()
      setConfig(result)
    } finally {
      setConfigLoading(false)
    }
  }

  const handleResetConfig = async (): Promise<void> => {
    try {
      await window.api.config.write({})
      message.success(t('settings.configReset'))
      loadConfig()
    } catch (err) {
      message.error((err as Error).message)
    }
  }

  const gatewayPort = (config.gateway as Record<string, unknown>)?.port ?? 18789
  const workspace =
    ((config.agents as Record<string, unknown>)?.defaults as Record<string, unknown>)?.workspace ??
    '~/.openclaw/workspace'

  return (
    <div style={{ padding: 24, maxWidth: 700, overflow: 'auto', height: '100%' }}>
      <Space direction="vertical" size={4} style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          {t('settings.title')}
        </Title>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          {t('settings.subtitle')}
        </Paragraph>
      </Space>

      {/* Language */}
      <Card
        title={<><GlobalOutlined style={{ marginRight: 8 }} />{t('settings.language')}</>}
        style={{ marginBottom: 24 }}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <Paragraph type="secondary">
            {t('settings.languageDesc')}
          </Paragraph>
          <Space>
            <Text>{t('settings.languageLabel')}:</Text>
            <Select
              value={locale}
              onChange={(val: Locale) => setLocale(val)}
              style={{ width: 160 }}
              options={[
                { value: 'zh', label: '中文' },
                { value: 'en', label: 'English' }
              ]}
            />
          </Space>
        </Space>
      </Card>

      {/* App info */}
      <Card title={t('settings.about')} style={{ marginBottom: 24 }}>
        <Descriptions column={1} size="small">
          <Descriptions.Item label={t('settings.appVersion')}>{appVersion}</Descriptions.Item>
          <Descriptions.Item label={t('settings.gatewayStatus')}>
            <Tag
              color={
                status === 'running'
                  ? 'success'
                  : status === 'error'
                    ? 'error'
                    : status === 'starting'
                      ? 'processing'
                      : 'default'
              }
            >
              {status}
            </Tag>
          </Descriptions.Item>
          {info?.pid && (
            <Descriptions.Item label={t('settings.gatewayPid')}>{info.pid}</Descriptions.Item>
          )}
          <Descriptions.Item label={t('settings.gatewayPort')}>{String(gatewayPort)}</Descriptions.Item>
          <Descriptions.Item label={t('settings.workspace')}>
            <Text code>{String(workspace)}</Text>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Gateway */}
      <Card title={t('settings.gateway')} style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Paragraph type="secondary">
            {t('settings.gatewayDesc')}
          </Paragraph>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={restart}
              loading={loading}
              disabled={status !== 'running'}
            >
              {t('settings.restartGateway')}
            </Button>
          </Space>
        </Space>
      </Card>

      {/* Config */}
      <Card title={t('settings.configuration')} style={{ marginBottom: 24 }} loading={configLoading}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Paragraph type="secondary">
            {t('settings.configDesc', { path: '~/.openclaw/openclaw.json' })}
          </Paragraph>
          <Space>
            <Button icon={<FolderOpenOutlined />} onClick={loadConfig}>
              {t('settings.reloadConfig')}
            </Button>
            <Popconfirm
              title={t('settings.resetConfirmTitle')}
              description={t('settings.resetConfirmDesc')}
              onConfirm={handleResetConfig}
            >
              <Button danger icon={<ClearOutlined />}>
                {t('settings.resetConfig')}
              </Button>
            </Popconfirm>
          </Space>
        </Space>
      </Card>

      {/* Links */}
      <Card title={t('settings.helpResources')}>
        <Space direction="vertical">
          <Button
            type="link"
            icon={<InfoCircleOutlined />}
            onClick={() => window.electron.ipcRenderer.send('open-external', 'https://docs.openclaw.ai')}
            style={{ padding: 0 }}
          >
            {t('settings.documentation')}
          </Button>
          <Button
            type="link"
            icon={<InfoCircleOutlined />}
            onClick={() => window.electron.ipcRenderer.send('open-external', 'https://github.com/openclaw/openclaw')}
            style={{ padding: 0 }}
          >
            {t('settings.github')}
          </Button>
        </Space>
      </Card>
    </div>
  )
}
