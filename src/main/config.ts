import path from 'path'
import os from 'os'
import fs from 'fs/promises'
import JSON5 from 'json5'

/** Supported model providers with their display info */
export const MODEL_PROVIDERS = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    models: [
      { id: 'anthropic/claude-sonnet-4-20250514', name: 'Claude Sonnet 4' },
      { id: 'anthropic/claude-opus-4-20250514', name: 'Claude Opus 4' },
      { id: 'anthropic/claude-haiku-3-5-20241022', name: 'Claude 3.5 Haiku' },
      { id: 'anthropic/claude-sonnet-3-5-20241022', name: 'Claude 3.5 Sonnet' }
    ],
    envKey: 'ANTHROPIC_API_KEY'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    models: [
      { id: 'openai/gpt-4.1', name: 'GPT-4.1' },
      { id: 'openai/gpt-4.1-mini', name: 'GPT-4.1 Mini' },
      { id: 'openai/gpt-4.1-nano', name: 'GPT-4.1 Nano' },
      { id: 'openai/gpt-4o', name: 'GPT-4o' },
      { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini' },
      { id: 'openai/o3', name: 'o3' },
      { id: 'openai/o3-mini', name: 'o3 Mini' },
      { id: 'openai/o4-mini', name: 'o4 Mini' }
    ],
    envKey: 'OPENAI_API_KEY'
  },
  {
    id: 'google',
    name: 'Google (Gemini)',
    models: [
      { id: 'google/gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
      { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
      { id: 'google/gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
      { id: 'google/gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash Lite' }
    ],
    envKey: 'GOOGLE_API_KEY'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    models: [
      { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3' },
      { id: 'deepseek/deepseek-reasoner', name: 'DeepSeek R1' }
    ],
    envKey: 'DEEPSEEK_API_KEY'
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    models: [
      { id: 'xai/grok-3', name: 'Grok 3' },
      { id: 'xai/grok-3-mini', name: 'Grok 3 Mini' },
      { id: 'xai/grok-2', name: 'Grok 2' }
    ],
    envKey: 'XAI_API_KEY'
  },
  {
    id: 'mistral',
    name: 'Mistral',
    models: [
      { id: 'mistral/mistral-large-latest', name: 'Mistral Large' },
      { id: 'mistral/mistral-medium-latest', name: 'Mistral Medium' },
      { id: 'mistral/mistral-small-latest', name: 'Mistral Small' },
      { id: 'mistral/codestral-latest', name: 'Codestral' }
    ],
    envKey: 'MISTRAL_API_KEY'
  },
  {
    id: 'groq',
    name: 'Groq',
    models: [
      { id: 'groq/llama-3.3-70b-versatile', name: 'Llama 3.3 70B' },
      { id: 'groq/llama-3.1-8b-instant', name: 'Llama 3.1 8B' },
      { id: 'groq/mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
      { id: 'groq/gemma2-9b-it', name: 'Gemma 2 9B' }
    ],
    envKey: 'GROQ_API_KEY'
  },
  {
    id: 'together',
    name: 'Together AI',
    models: [
      { id: 'together/meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo', name: 'Llama 3.1 405B' },
      { id: 'together/meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo', name: 'Llama 3.1 70B' },
      { id: 'together/Qwen/Qwen2.5-72B-Instruct-Turbo', name: 'Qwen 2.5 72B' },
      { id: 'together/deepseek-ai/DeepSeek-R1', name: 'DeepSeek R1' }
    ],
    envKey: 'TOGETHER_API_KEY'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    models: [
      { id: 'openrouter/anthropic/claude-sonnet-4', name: 'Claude Sonnet 4 (OR)' },
      { id: 'openrouter/anthropic/claude-opus-4', name: 'Claude Opus 4 (OR)' },
      { id: 'openrouter/openai/gpt-4.1', name: 'GPT-4.1 (OR)' },
      { id: 'openrouter/google/gemini-2.5-pro', name: 'Gemini 2.5 Pro (OR)' },
      { id: 'openrouter/deepseek/deepseek-r1', name: 'DeepSeek R1 (OR)' },
      { id: 'openrouter/meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B (OR)' }
    ],
    envKey: 'OPENROUTER_API_KEY'
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    models: [
      { id: 'ollama/llama3.3', name: 'Llama 3.3' },
      { id: 'ollama/qwen2.5-coder:32b', name: 'Qwen 2.5 Coder 32B' },
      { id: 'ollama/deepseek-r1:32b', name: 'DeepSeek R1 32B' },
      { id: 'ollama/gemma2:27b', name: 'Gemma 2 27B' },
      { id: 'ollama/codellama:34b', name: 'CodeLlama 34B' }
    ],
    envKey: 'OLLAMA_API_KEY'
  },
  {
    id: 'bedrock',
    name: 'Amazon Bedrock',
    models: [
      { id: 'bedrock/anthropic.claude-sonnet-4-20250514-v1:0', name: 'Claude Sonnet 4 (Bedrock)' },
      { id: 'bedrock/anthropic.claude-opus-4-20250514-v1:0', name: 'Claude Opus 4 (Bedrock)' },
      { id: 'bedrock/amazon.nova-pro-v1:0', name: 'Amazon Nova Pro' },
      { id: 'bedrock/amazon.nova-lite-v1:0', name: 'Amazon Nova Lite' }
    ],
    envKey: 'AWS_ACCESS_KEY_ID'
  },
  {
    id: 'qwen',
    name: 'Qwen (Alibaba)',
    models: [
      { id: 'qwen/qwen-max', name: 'Qwen Max' },
      { id: 'qwen/qwen-plus', name: 'Qwen Plus' },
      { id: 'qwen/qwen-turbo', name: 'Qwen Turbo' },
      { id: 'qwen/qwen-coder-plus', name: 'Qwen Coder Plus' }
    ],
    envKey: 'DASHSCOPE_API_KEY'
  },
  {
    id: 'volcengine',
    name: 'Volcengine (Doubao)',
    models: [
      { id: 'volcengine/doubao-pro-256k', name: 'Doubao Pro 256K' },
      { id: 'volcengine/doubao-pro-32k', name: 'Doubao Pro 32K' },
      { id: 'volcengine/doubao-lite-32k', name: 'Doubao Lite 32K' }
    ],
    envKey: 'VOLCENGINE_API_KEY'
  },
  {
    id: 'moonshot',
    name: 'Moonshot (Kimi)',
    models: [
      { id: 'moonshot/moonshot-v1-128k', name: 'Moonshot V1 128K' },
      { id: 'moonshot/moonshot-v1-32k', name: 'Moonshot V1 32K' },
      { id: 'moonshot/moonshot-v1-8k', name: 'Moonshot V1 8K' }
    ],
    envKey: 'MOONSHOT_API_KEY'
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    models: [
      { id: 'minimax/abab6.5s-chat', name: 'Abab 6.5s' },
      { id: 'minimax/abab6.5-chat', name: 'Abab 6.5' }
    ],
    envKey: 'MINIMAX_API_KEY'
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    models: [
      { id: 'perplexity/sonar-pro', name: 'Sonar Pro' },
      { id: 'perplexity/sonar', name: 'Sonar' },
      { id: 'perplexity/sonar-reasoning-pro', name: 'Sonar Reasoning Pro' },
      { id: 'perplexity/sonar-reasoning', name: 'Sonar Reasoning' }
    ],
    envKey: 'PERPLEXITY_API_KEY'
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    models: [
      { id: 'nvidia/llama-3.1-nemotron-70b-instruct', name: 'Nemotron 70B' }
    ],
    envKey: 'NVIDIA_API_KEY'
  },
  {
    id: 'venice',
    name: 'Venice AI',
    models: [
      { id: 'venice/llama-3.3-70b', name: 'Llama 3.3 70B (Venice)' }
    ],
    envKey: 'VENICE_API_KEY'
  }
] as const

export type ProviderId = (typeof MODEL_PROVIDERS)[number]['id']

/** Shape of the openclaw.json config (partial, fields we care about) */
export interface OpenClawConfig {
  agents?: {
    defaults?: {
      model?: {
        primary?: string
        fallbacks?: string[]
      }
      models?: Record<string, { alias?: string }>
      workspace?: string
    }
  }
  channels?: {
    whatsapp?: Record<string, unknown>
    telegram?: Record<string, unknown>
    discord?: Record<string, unknown>
    slack?: Record<string, unknown>
    signal?: Record<string, unknown>
    [key: string]: unknown
  }
  gateway?: {
    auth?: {
      token?: string
      mode?: string
    }
    controlUi?: {
      enabled?: boolean
    }
    [key: string]: unknown
  }
  session?: Record<string, unknown>
  [key: string]: unknown
}

export class ConfigManager {
  private openclawHome: string
  private configPath: string

  constructor() {
    this.openclawHome = path.join(os.homedir(), '.openclaw')
    this.configPath = path.join(this.openclawHome, 'openclaw.json')
  }

  getConfigPath(): string {
    return this.configPath
  }

  getOpenClawHome(): string {
    return this.openclawHome
  }

  /** Check if openclaw config directory exists */
  async isInitialized(): Promise<boolean> {
    try {
      await fs.access(this.configPath)
      return true
    } catch {
      return false
    }
  }

  /** Read the raw config file text (for JSON editor) */
  async readRaw(): Promise<string> {
    try {
      return await fs.readFile(this.configPath, 'utf-8')
    } catch {
      return '{}'
    }
  }

  /** Write raw config text (from JSON editor) */
  async writeRaw(text: string): Promise<void> {
    // Validate it's parseable JSON5 first
    JSON5.parse(text)
    await fs.mkdir(path.dirname(this.configPath), { recursive: true })
    await fs.writeFile(this.configPath, text, 'utf-8')
  }

  /** Read the full config */
  async read(): Promise<OpenClawConfig> {
    try {
      const raw = await fs.readFile(this.configPath, 'utf-8')
      return JSON5.parse(raw)
    } catch {
      return {}
    }
  }

  /** Write the full config (preserves JSON5 formatting) */
  async write(config: OpenClawConfig): Promise<void> {
    await fs.mkdir(path.dirname(this.configPath), { recursive: true })
    const content = JSON.stringify(config, null, 2)
    await fs.writeFile(this.configPath, content, 'utf-8')
  }

  /** Merge partial config into existing */
  async merge(partial: Partial<OpenClawConfig>): Promise<OpenClawConfig> {
    const current = await this.read()
    const merged = deepMerge(current, partial)
    await this.write(merged)
    return merged
  }

  /** Get the current model configuration */
  async getModelConfig(): Promise<{
    provider: string | null
    model: string | null
    fallbacks: string[]
  }> {
    const config = await this.read()
    const primary = config.agents?.defaults?.model?.primary || null
    const fallbacks = config.agents?.defaults?.model?.fallbacks || []
    const provider = primary ? primary.split('/')[0] : null
    return { provider, model: primary, fallbacks }
  }

  /** Set model provider and model */
  async setModel(
    primary: string,
    fallbacks: string[] = [],
    apiKey?: string,
    provider?: string
  ): Promise<void> {
    const config = await this.read()

    // Ensure nested structure exists
    if (!config.agents) config.agents = {}
    if (!config.agents.defaults) config.agents.defaults = {}
    if (!config.agents.defaults.model) config.agents.defaults.model = {}

    config.agents.defaults.model.primary = primary
    if (fallbacks.length > 0) {
      config.agents.defaults.model.fallbacks = fallbacks
    }

    // Set default workspace if not set
    if (!config.agents.defaults.workspace) {
      config.agents.defaults.workspace = path.join(this.openclawHome, 'workspace')
    }

    await this.write(config)

    // If an API key is provided, set it as env var for the provider
    if (apiKey && provider) {
      const providerInfo = MODEL_PROVIDERS.find((p) => p.id === provider)
      if (providerInfo) {
        process.env[providerInfo.envKey] = apiKey
        // Also persist to a local env file
        await this.saveApiKey(provider, apiKey)
      }
    }
  }

  /** Save API key to a local credentials file */
  private async saveApiKey(provider: string, apiKey: string): Promise<void> {
    const credDir = path.join(this.openclawHome, 'credentials')
    await fs.mkdir(credDir, { recursive: true })
    const credFile = path.join(credDir, `${provider}.key`)
    await fs.writeFile(credFile, apiKey, { mode: 0o600 })
  }

  /** Load API key from local credentials file */
  async loadApiKey(provider: string): Promise<string | null> {
    try {
      const credFile = path.join(this.openclawHome, 'credentials', `${provider}.key`)
      return await fs.readFile(credFile, 'utf-8')
    } catch {
      return null
    }
  }

  /** Get the gateway auth token */
  async getGatewayToken(): Promise<string | null> {
    const config = await this.read()
    return (config.gateway?.auth?.token as string) || null
  }

  /** Get all configured channels */
  async getChannels(): Promise<Record<string, unknown>> {
    const config = await this.read()
    return config.channels || {}
  }

  /** Set a specific channel config */
  async setChannel(channel: string, channelConfig: Record<string, unknown>): Promise<void> {
    const config = await this.read()
    if (!config.channels) config.channels = {}
    config.channels[channel] = channelConfig
    await this.write(config)
  }

  /** Remove a channel config */
  async removeChannel(channel: string): Promise<void> {
    const config = await this.read()
    if (config.channels && config.channels[channel]) {
      delete config.channels[channel]
      await this.write(config)
    }
  }
}

/** Deep merge two objects */
function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target }
  for (const key of Object.keys(source) as (keyof T)[]) {
    const sourceVal = source[key]
    const targetVal = target[key]
    if (
      sourceVal &&
      typeof sourceVal === 'object' &&
      !Array.isArray(sourceVal) &&
      targetVal &&
      typeof targetVal === 'object' &&
      !Array.isArray(targetVal)
    ) {
      result[key] = deepMerge(
        targetVal as Record<string, unknown>,
        sourceVal as Record<string, unknown>
      ) as T[keyof T]
    } else {
      result[key] = sourceVal as T[keyof T]
    }
  }
  return result
}
