import { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Select,
  Input,
  Button,
  Typography,
  Space,
  message,
  Divider,
  Tag,
  Tabs,
  Alert
} from 'antd'
import { SaveOutlined, ReloadOutlined, KeyOutlined, CodeOutlined, FormOutlined } from '@ant-design/icons'
import { useConfig } from '../hooks/useConfig'
import { useGateway } from '../hooks/useGateway'
import { useI18n } from '../i18n'

const { Title, Paragraph, Text } = Typography
const { TextArea } = Input

export function ModelConfig(): React.ReactElement {
  const { modelConfig, providers, loading, refresh, saveModel } = useConfig()
  const { restart, status: gatewayStatus } = useGateway()
  const { t } = useI18n()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<string>('')
  // JSON editor state
  const [jsonText, setJsonText] = useState<string>('')
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [jsonSaving, setJsonSaving] = useState(false)
  const [configPath, setConfigPath] = useState<string>('')
  const [activeTab, setActiveTab] = useState<string>('form')

  useEffect(() => {
    if (modelConfig.provider) {
      setSelectedProvider(modelConfig.provider)
      form.setFieldsValue({
        provider: modelConfig.provider,
        model: modelConfig.model,
        fallbacks: modelConfig.fallbacks
      })
    }
  }, [modelConfig, form])

  // Load existing API key when provider changes
  useEffect(() => {
    if (selectedProvider) {
      window.api.config.loadApiKey(selectedProvider).then((key) => {
        if (key) {
          form.setFieldValue('apiKey', key)
        }
      })
    }
  }, [selectedProvider, form])

  // Load raw JSON and config path when switching to JSON tab
  useEffect(() => {
    if (activeTab === 'json') {
      loadRawJson()
    }
  }, [activeTab])

  useEffect(() => {
    window.api.config.getConfigPath().then(setConfigPath)
  }, [])

  const loadRawJson = async (): Promise<void> => {
    const raw = await window.api.config.readRaw()
    setJsonText(raw)
    setJsonError(null)
  }

  const currentProvider = providers.find((p) => p.id === selectedProvider)
  const models = currentProvider?.models || []

  const allModels = providers.flatMap((p) => p.models)

  const handleSave = async (values: {
    provider: string
    model: string
    apiKey: string
    fallbacks?: string[]
  }): Promise<void> => {
    setSaving(true)
    try {
      const result = await saveModel({
        primary: values.model,
        fallbacks: values.fallbacks,
        apiKey: values.apiKey,
        provider: values.provider
      })

      if (result.success) {
        message.success(t('model.saved'))
        if (gatewayStatus === 'running') {
          message.info(t('model.restartingGateway'))
          await restart()
        }
      } else {
        message.error(result.error || t('model.saveFailed'))
      }
    } catch (err) {
      message.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const handleJsonSave = async (): Promise<void> => {
    setJsonSaving(true)
    setJsonError(null)
    try {
      // Validate JSON first
      JSON.parse(jsonText)
      const result = await window.api.config.writeRaw(jsonText)
      if (result.success) {
        message.success(t('model.jsonSaved'))
        refresh()
        if (gatewayStatus === 'running') {
          message.info(t('model.jsonAutoReload'))
        }
      } else {
        setJsonError(result.error || t('model.jsonSaveFailed'))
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

  const formContent = (
    <Card loading={loading}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        autoComplete="off"
      >
        <Form.Item
          name="provider"
          label={t('model.provider')}
          rules={[{ required: true, message: t('model.providerRequired') }]}
        >
          <Select
            showSearch
            placeholder={t('model.selectProvider')}
            optionFilterProp="label"
            onChange={(value) => {
              setSelectedProvider(value)
              form.setFieldValue('model', undefined)
            }}
            options={providers.map((p) => ({
              value: p.id,
              label: p.name
            }))}
          />
        </Form.Item>

        <Form.Item
          name="model"
          label={t('model.primaryModel')}
          rules={[{ required: true, message: t('model.modelRequired') }]}
        >
          <Select
            showSearch
            placeholder={t('model.selectModel')}
            optionFilterProp="label"
            disabled={!selectedProvider}
            options={models.map((m) => ({
              value: m.id,
              label: m.name
            }))}
          />
        </Form.Item>

        <Form.Item name="fallbacks" label={t('model.fallbacks')}>
          <Select
            mode="multiple"
            showSearch
            placeholder={t('model.selectFallbacks')}
            optionFilterProp="label"
            options={allModels
              .filter((m) => m.id !== form.getFieldValue('model'))
              .map((m) => ({
                value: m.id,
                label: m.name
              }))}
          />
        </Form.Item>

        <Divider />

        <Form.Item
          name="apiKey"
          label={t('model.apiKey')}
          rules={[{ required: true, message: t('model.apiKeyRequired') }]}
        >
          <Input.Password
            placeholder={t('model.apiKeyPlaceholder', { provider: currentProvider?.name || 'provider' })}
            prefix={<KeyOutlined />}
          />
        </Form.Item>

        <Form.Item style={{ marginTop: 24 }}>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={saving}
            >
              {t('common.save')}
            </Button>
            <Button icon={<ReloadOutlined />} onClick={refresh}>
              {t('common.refresh')}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  )

  const jsonContent = (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size={12}>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          {t('model.jsonDesc', { path: configPath })}
        </Paragraph>
        <TextArea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value)
            setJsonError(null)
          }}
          autoSize={{ minRows: 16, maxRows: 30 }}
          style={{ fontFamily: 'monospace', fontSize: 13 }}
          placeholder={t('model.loadingConfig')}
        />
        {jsonError && (
          <Alert type="error" message={jsonError} showIcon closable onClose={() => setJsonError(null)} />
        )}
        <Space>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleJsonSave}
            loading={jsonSaving}
          >
            {t('common.save')}
          </Button>
          <Button onClick={handleJsonFormat}>
            {t('model.formatJson')}
          </Button>
          <Button icon={<ReloadOutlined />} onClick={loadRawJson}>
            {t('common.reload')}
          </Button>
        </Space>
      </Space>
    </Card>
  )

  return (
    <div style={{ padding: 24, maxWidth: 800, overflow: 'auto', height: '100%' }}>
      <Space direction="vertical" size={4} style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          {t('model.title')}
        </Title>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          {t('model.subtitle')}
        </Paragraph>
      </Space>

      {modelConfig.model && (
        <Card size="small" style={{ marginBottom: 24 }}>
          <Space>
            <Text type="secondary">{t('model.currentModel')}</Text>
            <Tag color="blue">{modelConfig.model}</Tag>
          </Space>
        </Card>
      )}

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'form',
            label: (
              <span>
                <FormOutlined /> {t('model.tabForm')}
              </span>
            ),
            children: formContent
          },
          {
            key: 'json',
            label: (
              <span>
                <CodeOutlined /> {t('model.tabJson')}
              </span>
            ),
            children: jsonContent
          }
        ]}
      />
    </div>
  )
}
