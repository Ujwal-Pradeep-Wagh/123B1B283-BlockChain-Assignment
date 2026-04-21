import { useState } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { useWalletStore } from '@/hooks/store'
import { SUPPORTED_NETWORKS, TARGET_CHAIN_ID } from '@/constants'
import { shortenAddress, copyToClipboard } from '@/utils/formatters'
import { switchNetwork } from '@/services/walletService'
import { useToastStore } from '@/hooks/store'

export const WalletPanel = () => {
  const { connect, disconnect, isConnecting } = useWallet()
  const { address, balance, chainId, isConnected, ensName } = useWalletStore()
  const { addToast } = useToastStore()
  const [copied, setCopied] = useState(false)

  const networkInfo = chainId ? SUPPORTED_NETWORKS[chainId] : null
  const isWrongNetwork = isConnected && chainId !== TARGET_CHAIN_ID
  const targetNetwork = SUPPORTED_NETWORKS[TARGET_CHAIN_ID]

  const handleCopy = async () => {
    if (!address) return
    const ok = await copyToClipboard(address)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSwitchNetwork = async () => {
    try {
      await switchNetwork(TARGET_CHAIN_ID)
      addToast('success', 'Network switched!')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Switch failed'
      addToast('error', 'Network switch failed', msg)
    }
  }

  if (!isConnected) {
    return (
      <div className="rounded-2xl border border-panel-border bg-panel-800 p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-panel-600 flex items-center justify-center text-xl">
            🦊
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-lg leading-none">Wallet</h2>
            <p className="text-white/40 text-xs font-body mt-0.5">MetaMask required</p>
          </div>
        </div>

        {!window.ethereum ? (
          <div className="rounded-xl bg-red-950/50 border border-red-900/60 p-4 text-sm text-red-300 font-body">
            MetaMask not detected.{' '}
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noreferrer"
              className="underline text-red-200"
            >
              Install MetaMask →
            </a>
          </div>
        ) : (
          <button
            onClick={connect}
            disabled={isConnecting}
            className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-panel-900 font-display font-bold py-3 px-6 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isConnecting ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-panel-900/30 border-t-panel-900 animate-spin" />
                Connecting…
              </>
            ) : (
              'Connect MetaMask'
            )}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-panel-border bg-panel-800 p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-xl">
              🦊
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-panel-800" />
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-lg leading-none">Connected</h2>
            <p className="text-emerald-400 text-xs font-body mt-0.5">Wallet Active</p>
          </div>
        </div>
        <button
          onClick={disconnect}
          className="text-xs text-white/30 hover:text-red-400 font-body transition-colors px-3 py-1.5 rounded-lg border border-transparent hover:border-red-900/50"
        >
          Disconnect
        </button>
      </div>

      {/* Address */}
      <div className="rounded-xl bg-panel-700 border border-panel-border p-4">
        <p className="text-white/40 text-xs font-body mb-1.5">Wallet Address</p>
        <div className="flex items-center justify-between gap-2">
          <div>
            {ensName && (
              <p className="text-amber-400 font-mono text-sm font-semibold">{ensName}</p>
            )}
            <p className="text-white font-mono text-sm">
              {address ? shortenAddress(address) : '—'}
            </p>
          </div>
          <button
            onClick={handleCopy}
            title="Copy full address"
            className="text-white/30 hover:text-amber-400 transition-colors text-sm p-1.5 rounded-lg hover:bg-amber-500/10"
          >
            {copied ? '✓' : '⧉'}
          </button>
        </div>
      </div>

      {/* Balance */}
      <div className="rounded-xl bg-panel-700 border border-panel-border p-4">
        <p className="text-white/40 text-xs font-body mb-1">Balance</p>
        <p className="text-white font-display font-bold text-2xl">
          {balance ?? '—'}{' '}
          <span className="text-amber-400 text-base font-semibold">
            {networkInfo?.currency ?? 'ETH'}
          </span>
        </p>
      </div>

      {/* Network */}
      <div
        className={`rounded-xl border p-4 ${
          isWrongNetwork
            ? 'bg-red-950/40 border-red-900/60'
            : 'bg-panel-700 border-panel-border'
        }`}
      >
        <p className="text-white/40 text-xs font-body mb-2">Network</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isWrongNetwork ? 'bg-red-400 animate-pulse' : 'bg-emerald-400'
              }`}
            />
            <span className="text-white text-sm font-body font-medium">
              {networkInfo?.name ?? `Chain ${chainId}`}
            </span>
          </div>
          {isWrongNetwork && (
            <button
              onClick={handleSwitchNetwork}
              className="text-xs text-amber-400 hover:text-amber-300 font-body font-semibold border border-amber-500/40 rounded-lg px-2.5 py-1 hover:bg-amber-500/10 transition-all"
            >
              Switch to {targetNetwork?.name}
            </button>
          )}
        </div>
        {isWrongNetwork && (
          <p className="text-red-400 text-xs font-body mt-1.5">
            Wrong network — transactions may fail.
          </p>
        )}
      </div>
    </div>
  )
}
