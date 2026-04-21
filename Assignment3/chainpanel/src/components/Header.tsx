import { useState, useEffect } from 'react'
import { useWalletStore } from '@/hooks/store'
import { SUPPORTED_NETWORKS, TARGET_CHAIN_ID } from '@/constants'
import { LS_KEYS } from '@/constants'

export const Header = () => {
  const { isConnected, chainId } = useWalletStore()
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(LS_KEYS.THEME)
    return saved !== 'light'
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      localStorage.setItem(LS_KEYS.THEME, 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem(LS_KEYS.THEME, 'light')
    }
  }, [isDark])

  const network = chainId ? SUPPORTED_NETWORKS[chainId] : null
  const isTargetNet = chainId === TARGET_CHAIN_ID

  return (
    <header className="sticky top-0 z-40 border-b border-panel-border bg-panel-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1L16 5V13L9 17L2 13V5L9 1Z" stroke="#0A0A0B" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M9 5L12.5 7V11L9 13L5.5 11V7L9 5Z" fill="#0A0A0B"/>
            </svg>
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">
            Chain<span className="text-amber-400">Panel</span>
          </span>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Network badge */}
          {isConnected && (
            <div
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-body font-medium ${
                isTargetNet
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isTargetNet ? 'bg-emerald-400' : 'bg-red-400 animate-pulse'}`} />
              {network?.name ?? `Chain ${chainId}`}
            </div>
          )}

          {/* MetaMask indicator */}
          {isConnected && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-panel-border bg-panel-700 text-xs font-body text-white/50">
              🦊 MetaMask
            </div>
          )}

          {/* Theme toggle */}
          <button
            onClick={() => setIsDark((v) => !v)}
            className="w-9 h-9 rounded-xl border border-panel-border bg-panel-700 hover:bg-panel-600 flex items-center justify-center text-sm transition-all"
            title="Toggle theme"
          >
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>
  )
}
