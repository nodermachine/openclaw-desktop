import { useState, useEffect, useCallback } from 'react'

export interface ModelConfig {
  provider: string | null
  model: string | null
  fallbacks: string[]
}

export interface ProviderInfo {
  id: string
  name: string
  models: Array<{ id: string; name: string }>
  envKey: string
}

export function useConfig() {
  const [modelConfig, setModelConfig] = useState<ModelConfig>({
    provider: null,
    model: null,
    fallbacks: []
  })
  const [providers, setProviders] = useState<ProviderInfo[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [model, providerList] = await Promise.all([
        window.api.config.getModel(),
        window.api.config.getProviders()
      ])
      setModelConfig(model)
      setProviders(providerList)
    } catch (err) {
      console.error('Failed to load config:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const saveModel = useCallback(
    async (params: {
      primary: string
      fallbacks?: string[]
      apiKey?: string
      provider?: string
    }) => {
      const result = await window.api.config.setModel(params)
      if (result.success) {
        await refresh()
      }
      return result
    },
    [refresh]
  )

  return {
    modelConfig,
    providers,
    loading,
    refresh,
    saveModel
  }
}
