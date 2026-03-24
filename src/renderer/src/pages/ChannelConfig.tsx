import { useState, useEffect } from 'react'
import {
  Card,
  Typography,
  Space,
  Button,
  Form,
  Input,
  message,
  List,
  Tag,
  Popconfirm,
  Modal,
  Select
} from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { useI18n } from '../i18n'
import type { LocaleKeys } from '../i18n'

const { Title, Paragraph } = Typography

interface ChannelField {
  name: string
  labelKey: LocaleKeys
  required?: boolean
  type?: 'text' | 'password' | 'select'
  options?: Array<{ value: string; labelKey: LocaleKeys }>
  placeholderKey?: LocaleKeys
}

interface ChannelInfo {
  nameKey: LocaleKeys
  key: string
  descKey: LocaleKeys
  fields: ChannelField[]
}

const CHANNEL_DEFS: ChannelInfo[] = [
  {
    nameKey: 'channels.telegram',
    key: 'telegram',
    descKey: 'channels.telegramDesc',
    fields: [
      { name: 'botToken', labelKey: 'channels.botToken', required: true, type: 'password', placeholderKey: 'channels.botTokenPlaceholder' },
      {
        name: 'dmPolicy',
        labelKey: 'channels.dmPolicy',
        type: 'select',
        options: [
          { value: 'pairing', labelKey: 'channels.dmPairing' },
          { value: 'allowlist', labelKey: 'channels.dmAllowlist' },
          { value: 'open', labelKey: 'channels.dmOpen' },
          { value: 'disabled', labelKey: 'channels.dmDisabled' }
        ]
      }
    ]
  },
  {
    nameKey: 'channels.discord',
    key: 'discord',
    descKey: 'channels.discordDesc',
    fields: [
      { name: 'token', labelKey: 'channels.botToken', required: true, type: 'password', placeholderKey: 'channels.discordTokenPlaceholder' },
      {
        name: 'dmPolicy',
        labelKey: 'channels.dmPolicy',
        type: 'select',
        options: [
          { value: 'pairing', labelKey: 'channels.dmPairing' },
          { value: 'allowlist', labelKey: 'channels.dmAllowlist' },
          { value: 'open', labelKey: 'channels.dmOpen' },
          { value: 'disabled', labelKey: 'channels.dmDisabled' }
        ]
      }
    ]
  },
  {
    nameKey: 'channels.whatsapp',
    key: 'whatsapp',
    descKey: 'channels.whatsappDesc',
    fields: [
      {
        name: 'dmPolicy',
        labelKey: 'channels.dmPolicy',
        type: 'select',
        options: [
          { value: 'pairing', labelKey: 'channels.dmPairing' },
          { value: 'allowlist', labelKey: 'channels.dmAllowlist' },
          { value: 'open', labelKey: 'channels.dmOpen' },
          { value: 'disabled', labelKey: 'channels.dmDisabled' }
        ]
      },
      { name: 'allowFrom', labelKey: 'channels.allowFrom', placeholderKey: 'channels.allowFromPlaceholder' }
    ]
  },
  {
    nameKey: 'channels.slack',
    key: 'slack',
    descKey: 'channels.slackDesc',
    fields: [
      { name: 'botToken', labelKey: 'channels.slackBotToken', required: true, type: 'password', placeholderKey: 'channels.slackBotTokenPlaceholder' },
      { name: 'appToken', labelKey: 'channels.slackAppToken', required: true, type: 'password', placeholderKey: 'channels.slackAppTokenPlaceholder' }
    ]
  }
]

export function ChannelConfig(): React.ReactElement {
  const [channels, setChannels] = useState<Record<string, unknown>>({})
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingChannel, setEditingChannel] = useState<ChannelInfo | null>(null)
  const [form] = Form.useForm()
  const { t } = useI18n()

  const loadChannels = async (): Promise<void> => {
    setLoading(true)
    try {
      const result = await window.api.channels.getAll()
      setChannels(result)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChannels()
  }, [])

  const configuredChannels = Object.keys(channels)

  const handleAdd = (channelDef: ChannelInfo): void => {
    setEditingChannel(channelDef)
    form.resetFields()
    // Pre-populate with existing config if editing
    const existing = channels[channelDef.key]
    if (existing && typeof existing === 'object') {
      form.setFieldsValue(existing)
    }
    setModalOpen(true)
  }

  const handleSave = async (values: Record<string, unknown>): Promise<void> => {
    if (!editingChannel) return

    // Process allowFrom: convert comma-separated string to array
    if (typeof values.allowFrom === 'string') {
      values.allowFrom = (values.allowFrom as string)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    }

    const config = { enabled: true, ...values }
    const result = await window.api.channels.set({
      channel: editingChannel.key,
      config
    })

    if (result.success) {
      message.success(t('channels.channelSaved', { name: t(editingChannel.nameKey) }))
      setModalOpen(false)
      loadChannels()
    } else {
      message.error(result.error || t('channels.saveFailed'))
    }
  }

  const handleRemove = async (key: string): Promise<void> => {
    const result = await window.api.channels.remove(key)
    if (result.success) {
      message.success(t('channels.removed'))
      loadChannels()
    } else {
      message.error(result.error || t('channels.removeFailed'))
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 700, overflow: 'auto', height: '100%' }}>
      <Space direction="vertical" size={4} style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          {t('channels.title')}
        </Title>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          {t('channels.subtitle')}
        </Paragraph>
      </Space>

      {configuredChannels.length > 0 && (
        <Card title={t('channels.activeChannels')} style={{ marginBottom: 24 }} loading={loading}>
          <List
            dataSource={configuredChannels}
            renderItem={(key) => {
              const def = CHANNEL_DEFS.find((d) => d.key === key)
              return (
                <List.Item
                  actions={[
                    <Button
                      key="edit"
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => def && handleAdd(def)}
                    >
                      {t('common.edit')}
                    </Button>,
                    <Popconfirm
                      key="delete"
                      title={t('channels.removeConfirm')}
                      onConfirm={() => handleRemove(key)}
                    >
                      <Button type="text" size="small" danger icon={<DeleteOutlined />}>
                        {t('common.remove')}
                      </Button>
                    </Popconfirm>
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        {def ? t(def.nameKey) : key}
                        <Tag color="green">{t('channels.active')}</Tag>
                      </Space>
                    }
                    description={def ? t(def.descKey) : `Channel: ${key}`}
                  />
                </List.Item>
              )
            }}
          />
        </Card>
      )}

      {/* Add new channel */}
      <Card title={t('channels.addChannel')}>
        <List
          dataSource={CHANNEL_DEFS.filter((d) => !configuredChannels.includes(d.key))}
          locale={{ emptyText: t('channels.allConfigured') }}
          renderItem={(def) => (
            <List.Item
              actions={[
                <Button
                  key="add"
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => handleAdd(def)}
                >
                  {t('common.add')}
                </Button>
              ]}
            >
              <List.Item.Meta title={t(def.nameKey)} description={t(def.descKey)} />
            </List.Item>
          )}
        />
      </Card>

      {/* Edit modal */}
      <Modal
        title={editingChannel ? t('channels.configure', { name: t(editingChannel.nameKey) }) : ''}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          {editingChannel?.fields.map((field) => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={t(field.labelKey)}
              rules={field.required ? [{ required: true, message: t('channels.fieldRequired', { label: t(field.labelKey) }) }] : []}
            >
              {field.type === 'password' ? (
                <Input.Password placeholder={field.placeholderKey ? t(field.placeholderKey) : ''} />
              ) : field.type === 'select' ? (
                <Select options={field.options?.map((o) => ({ value: o.value, label: t(o.labelKey) }))} />
              ) : (
                <Input placeholder={field.placeholderKey ? t(field.placeholderKey) : ''} />
              )}
            </Form.Item>
          ))}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {t('common.save')}
              </Button>
              <Button onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
