import React, { useState, useEffect } from 'react'

interface AppCheckStatusProps {
  className?: string
}

export function AppCheckStatus({ className = '' }: AppCheckStatusProps) {
  const [status, setStatus] = useState<'unknown' | 'enabled' | 'disabled' | 'error'>('unknown')
  const [isDev, setIsDev] = useState(false)

  useEffect(() => {
    setIsDev(import.meta.env.DEV)
    
    // Check if App Check is configured
    if (import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
      setStatus('enabled')
    } else {
      setStatus('disabled')
    }
  }, [])

  const getStatusIcon = () => {
    switch (status) {
      case 'enabled': return '🔒'
      case 'disabled': return '🔓'
      case 'error': return '⚠️'
      default: return '❓'
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'enabled': return isDev ? 'App Check (Debug)' : 'App Check Enabled'
      case 'disabled': return 'App Check Disabled'
      case 'error': return 'App Check Error'
      default: return 'Checking...'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'enabled': return isDev ? 'text-yellow-600' : 'text-green-600'
      case 'disabled': return 'text-red-600'
      case 'error': return 'text-orange-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className={`flex items-center gap-1 text-xs ${getStatusColor()} ${className}`}>
      <span>{getStatusIcon()}</span>
      <span>{getStatusText()}</span>
    </div>
  )
}
