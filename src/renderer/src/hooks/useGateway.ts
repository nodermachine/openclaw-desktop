import { useState, useEffect, useCallback } from 'react'

export type GatewayStatus = 'stopped' | 'starting' | 'running' | 'error'

export interface GatewayInfo {
  status: GatewayStatus
  port: number
  pid: number | null
  error: string | null
  uptime: number | null
}

export function useGateway() {
  const [status, setStatus] = useState<GatewayStatus>('stopped')
  const [info, setInfo] = useState<GatewayInfo | null>(null)
  const [loading, setLoading] = useState(false)

  // Poll status on mount and subscribe to changes
  useEffect(() => {
    const fetchStatus = async (): Promise<void> => {
      const result = await window.api.gateway.status()
      setStatus(result.status as GatewayStatus)
      setInfo(result as GatewayInfo)
    }

    fetchStatus()

    const unsubscribe = window.api.gateway.onStatusChange((newStatus) => {
      setStatus(newStatus as GatewayStatus)
      // Re-fetch full info after status change
      fetchStatus()
    })

    // Poll every 10 seconds
    const timer = setInterval(fetchStatus, 10000)

    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [])

  const start = useCallback(async () => {
    setLoading(true)
    try {
      const result = await window.api.gateway.start()
      if (!result.success) {
        throw new Error(result.error || 'Failed to start gateway')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const stop = useCallback(async () => {
    setLoading(true)
    try {
      await window.api.gateway.stop()
    } finally {
      setLoading(false)
    }
  }, [])

  const restart = useCallback(async () => {
    setLoading(true)
    try {
      await window.api.gateway.restart()
    } finally {
      setLoading(false)
    }
  }, [])

  const getToken = useCallback(async () => {
    return await window.api.gateway.token()
  }, [])

  return {
    status,
    info,
    loading,
    start,
    stop,
    restart,
    getToken
  }
}
