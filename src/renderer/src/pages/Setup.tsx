import { useState, useEffect } from 'react'
import { Steps, Card, Select, Input, Button, Typography, Space, Alert, Spin, Result, Divider, message } from 'antd'
import {
  RocketOutlined,
  ApiOutlined,
  KeyOutlined,
  RobotOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  CodeOutlined,
  SaveOutlined
} from '@ant-design/icons'
import type { ProviderInfo } from '../hooks/useConfig'
import { useI18n } from '../i18n'

const { Title, Paragraph, Text } = Typography
const { TextArea } = Input

interface SetupProps {
  onComplete: () => void
}

export function Setup({ onComplete }: SetupProps): React.ReactElement {
  const [current, setCurrent] = useState(0)
  const [providers, setProviders] = useState<ProviderInfo[]>([])
  const [selectedProvider, setSelectedProvider] = useState<string>('')
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [apiKey, setApiKey] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [setupStatus, setSetupStatus] = useState<string>('')
  const [mode, setMode] = useState<'form' | 'json'>('form')
  const [jsonText, setJsonText] = useState<string>('')
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [jsonSaving, setJsonSaving] = useState(false)
  const { t } = useI18n()

  useEffect(() => {
    window.api.config.getProviders().then(setProviders)
    // Load existing config for JSON mode
    window.api.config.readRaw().then((raw) => {
      if (raw && raw.trim()) {
        setJsonText(raw)
      } else {
        setJsonText(JSON.stringify({ model: { primary: '' }, apiKeys: {} }, null, 2))
      }
    })
  }, [])

  const currentProvider = providers.find((p) => p.id === selectedProvider)
  const models = currentProvider?.models || []

  const handleSetup = async (): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      setSetupStatus(t('setup.checkingInstall'))

      const status = await window.api.setup.status()
      if (!status.openclawInstalled) {
        setSetupStatus(t('setup.installing'))
        const installResult = await window.api.setup.install()
        if (!installResult.success) {
          throw new Error(installResult.error || 'Installation failed')
        }
      }

      setSetupStatus(t('setup.configuring'))

      const result = await window.api.setup.run({
        provider: selectedProvider,
        model: selectedModel,
        apiKey: apiKey
      })

      if (!result.success) {
        throw new Error(result.error || 'Setup failed')
      }

      setSetupStatus(t('setup.done'))
      setCurrent(3)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleJsonSave = async (): Promise<void> => {
    setJsonSaving(true)
    setJsonError(null)
    try {
      JSON.parse(jsonText)
    } catch {
      setJsonError(t('setup.jsonInvalid'))
      setJsonSaving(false)
      return
    }
    try {
      const result = await window.api.config.writeRaw(jsonText)
      if (result.success) {
        message.success(t('setup.jsonSaved'))
        await window.api.setup.markDone()
        setCurrent(3)
      } else {
        setJsonError(result.error || 'Failed to save')
      }
    } catch (err) {
      setJsonError((err as Error).message)
    } finally {
      setJsonSaving(false)
    }
  }

  const handleJsonFormat = (): void => {
    try {
      const parsed = JSON.parse(jsonText)
      setJsonText(JSON.stringify(parsed, null, 2))
      setJsonError(null)
    } catch (err) {
      setJsonError(`Invalid JSON: ${(err as Error).message}`)
    }
  }

  const steps = [
    {
      title: t('setup.stepWelcome'),
      icon: <RocketOutlined />
    },
    {
      title: t('setup.stepProvider'),
      icon: <ApiOutlined />
    },
    {
      title: t('setup.stepConfigure'),
      icon: <KeyOutlined />
    },
    {
      title: t('setup.stepReady'),
      icon: <CheckCircleOutlined />
    }
  ]

  const renderStep = (): React.ReactNode => {
    switch (current) {
      case 0:
        return (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <RobotOutlined style={{ fontSize: 64, color: '#1677ff', marginBottom: 24 }} />
            <Title level={2}>{t('setup.welcomeTitle')}</Title>
            <Paragraph style={{ fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
              {t('setup.welcomeDesc')}
            </Paragraph>
            <Space direction="vertical" size={12} style={{ marginTop: 24 }}>
              <Button
                type="primary"
                size="large"
                onClick={() => { setMode('form'); setCurrent(1) }}
              >
                {t('setup.getStarted')}
              </Button>
              <Button
                size="large"
                icon={<CodeOutlined />}
                onClick={() => { setMode('json'); setCurrent(1) }}
              >
                {t('setup.advancedJson')}
              </Button>
              <Divider style={{ margin: '8px 0' }} />
              <Button type="link" onClick={() => { window.api.setup.markDone(); onComplete() }}>
                {t('setup.skip')}
              </Button>
              <Paragraph type="secondary" style={{ fontSize: 12, margin: 0 }}>
                {t('setup.skipDesc')}
              </Paragraph>
            </Space>
          </div>
        )

      case 1:
        if (mode === 'json') {
          return (
            <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 0' }}>
              <Title level={4}>{t('setup.jsonConfigTitle')}</Title>
              <Paragraph type="secondary">
                {t('setup.jsonConfigDesc')}
              </Paragraph>
              <TextArea
                value={jsonText}
                onChange={(e) => { setJsonText(e.target.value); setJsonError(null) }}
                autoSize={{ minRows: 14, maxRows: 24 }}
                style={{ fontFamily: 'monospace', fontSize: 13 }}
              />
              {jsonError && (
                <Alert
                  type="error"
                  message={jsonError}
                  showIcon
                  closable
                  onClose={() => setJsonError(null)}
                  style={{ marginTop: 12 }}
                />
              )}
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Button onClick={() => setCurrent(0)}>{t('common.back')}</Button>
                <Space>
                  <Button onClick={handleJsonFormat}>
                    {t('model.formatJson')}
                  </Button>
                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    loading={jsonSaving}
                    onClick={handleJsonSave}
                  >
                    {t('setup.jsonSaveAndStart')}
                  </Button>
                </Space>
              </div>
            </div>
          )
        }
        return (
          <div style={{ maxWidth: 500, margin: '0 auto', padding: '24px 0' }}>
            <Title level={4}>{t('setup.chooseProvider')}</Title>
            <Paragraph type="secondary">
              {t('setup.chooseProviderDesc')}
            </Paragraph>
            <Select
              size="large"
              style={{ width: '100%' }}
              placeholder={t('setup.selectProvider')}
              value={selectedProvider || undefined}
              onChange={(value) => {
                setSelectedProvider(value)
                setSelectedModel('')
              }}
              options={providers.map((p) => ({
                value: p.id,
                label: p.name
              }))}
            />
            {selectedProvider && (
              <>
                <Title level={4} style={{ marginTop: 24 }}>
                  {t('setup.chooseModel')}
                </Title>
                <Select
                  size="large"
                  style={{ width: '100%' }}
                  placeholder={t('setup.selectModel')}
                  value={selectedModel || undefined}
                  onChange={setSelectedModel}
                  options={models.map((m) => ({
                    value: m.id,
                    label: m.name
                  }))}
                />
              </>
            )}
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
              <Button onClick={() => setCurrent(0)}>{t('common.back')}</Button>
              <Button
                type="primary"
                disabled={!selectedProvider || !selectedModel}
                onClick={() => setCurrent(2)}
              >
                {t('common.next')}
              </Button>
            </div>
          </div>
        )

      case 2:
        return (
          <div style={{ maxWidth: 500, margin: '0 auto', padding: '24px 0' }}>
            <Title level={4}>{t('setup.enterApiKey')}</Title>
            <Paragraph type="secondary">
              {t('setup.apiKeyDesc', { provider: currentProvider?.name || '' })}
            </Paragraph>
            <Input.Password
              size="large"
              placeholder={t('setup.apiKeyPlaceholder', { provider: currentProvider?.name || '' })}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              prefix={<KeyOutlined />}
            />
            {error && (
              <Alert
                type="error"
                message={t('setup.setupError')}
                description={error}
                showIcon
                closable
                onClose={() => setError(null)}
                style={{ marginTop: 16 }}
              />
            )}
            {loading && (
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Space>
                  <Spin indicator={<LoadingOutlined />} />
                  <Text type="secondary">{setupStatus}</Text>
                </Space>
              </div>
            )}
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
              <Button onClick={() => setCurrent(1)} disabled={loading}>
                {t('common.back')}
              </Button>
              <Button
                type="primary"
                disabled={!apiKey || loading}
                loading={loading}
                onClick={handleSetup}
              >
                {t('setup.completeSetup')}
              </Button>
            </div>
          </div>
        )

      case 3:
        return (
          <Result
            status="success"
            title={t('setup.allSet')}
            subTitle={t('setup.allSetDesc')}
            extra={[
              <Button type="primary" size="large" key="chat" onClick={onComplete}>
                {t('setup.startChatting')}
              </Button>
            ]}
          />
        )

      default:
        return null
    }
  }

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        padding: 24
      }}
    >
      <Card style={{ width: '100%', maxWidth: 700 }}>
        <Steps current={current} items={steps} style={{ marginBottom: 32 }} />
        {renderStep()}
      </Card>
    </div>
  )
}
