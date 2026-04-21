import { useState } from 'react'
import { useTxStore } from '@/hooks/store'
import { useTransaction } from '@/hooks/useTransaction'
import { TxRecord } from '@/types'
import { SUPPORTED_NETWORKS } from '@/constants'
import { shortenAddress, formatTimestamp, copyToClipboard } from '@/utils/formatters'

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/30', dot: 'bg-amber-400 animate-pulse' },
  success: { label: 'Confirmed', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/30', dot: 'bg-emerald-400' },
  failed: { label: 'Failed', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30', dot: 'bg-red-400' },
  signed: { label: 'Signed', color: 'text-sky-400', bg: 'bg-sky-400/10 border-sky-400/30', dot: 'bg-sky-400' },
}

const TxCard = ({ tx }: { tx: TxRecord }) => {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const network = SUPPORTED_NETWORKS[tx.chainId]
  const status = STATUS_CONFIG[tx.status]

  const handleCopy = async (text: string) => {
    await copyToClipboard(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-panel-border bg-panel-700 overflow-hidden transition-all animate-slide-up">
      {/* Main row */}
      <div
        className="flex items-start gap-3 px-4 py-3.5 cursor-pointer hover:bg-panel-600/50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Status dot */}
        <div className="mt-1.5 flex-shrink-0">
          <span className={`block w-2 h-2 rounded-full ${status.dot}`} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-body font-semibold text-sm truncate">
              {tx.product.productName}
            </span>
            <span className="text-white/30 font-mono text-xs">#{tx.product.productId}</span>
            <span className={`text-xs font-body px-2 py-0.5 rounded-full border ${status.bg} ${status.color}`}>
              {status.label}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
            <span className="text-amber-400 font-mono text-xs font-semibold">
              {tx.totalEth} ETH
            </span>
            <span className="text-white/30 text-xs font-body">
              Qty: {tx.product.quantity}
            </span>
            <span className="text-white/30 text-xs font-body">
              {formatTimestamp(tx.timestamp)}
            </span>
          </div>
        </div>

        {/* Arrow */}
        <span className={`text-white/20 text-xs transition-transform flex-shrink-0 ${expanded ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-panel-border px-4 py-4 flex flex-col gap-3 animate-fade-in bg-panel-800/50">
          <Detail label="Tx Hash">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-white/70 truncate">{tx.hash}</span>
              <button
                onClick={() => handleCopy(tx.hash)}
                className="text-white/30 hover:text-amber-400 transition-colors flex-shrink-0"
                title="Copy hash"
              >
                {copied ? '✓' : '⧉'}
              </button>
              {network?.explorerUrl && (
                <a
                  href={`${network.explorerUrl}/tx/${tx.hash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 hover:text-sky-300 text-xs font-body underline flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  Etherscan ↗
                </a>
              )}
            </div>
          </Detail>

          <div className="grid grid-cols-2 gap-3">
            <Detail label="From">
              <span className="font-mono text-xs text-white/70">{shortenAddress(tx.from)}</span>
            </Detail>
            <Detail label="To">
              <span className="font-mono text-xs text-white/70">
                {shortenAddress(tx.product.receiverAddress)}
              </span>
            </Detail>
            <Detail label="Qty × Price">
              <span className="font-mono text-xs text-white/70">
                {tx.product.quantity} × {tx.product.pricePerUnit} ETH
              </span>
            </Detail>
            <Detail label="Network">
              <span className="font-mono text-xs text-white/70">
                {network?.name ?? `Chain ${tx.chainId}`}
              </span>
            </Detail>
          </div>

          {tx.signature && (
            <Detail label="Signature">
              <p className="font-mono text-xs text-white/40 break-all leading-relaxed">
                {tx.signature}
              </p>
            </Detail>
          )}
        </div>
      )}
    </div>
  )
}

const Detail = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="text-white/30 text-xs font-body uppercase tracking-widest mb-0.5">{label}</p>
    {children}
  </div>
)

export const TxHistoryPanel = () => {
  const { transactions } = useTxStore()
  const { clearHistory } = useTransaction()
  const [filter, setFilter] = useState<'all' | TxRecord['status']>('all')

  const filtered =
    filter === 'all' ? transactions : transactions.filter((t) => t.status === filter)

  const counts = {
    all: transactions.length,
    pending: transactions.filter((t) => t.status === 'pending').length,
    success: transactions.filter((t) => t.status === 'success').length,
    failed: transactions.filter((t) => t.status === 'failed').length,
  }

  return (
    <div className="rounded-2xl border border-panel-border bg-panel-800 p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-lg leading-none">
            Transaction History
          </h2>
          <p className="text-white/40 text-xs font-body mt-0.5">
            {transactions.length} record{transactions.length !== 1 ? 's' : ''} • Stored locally
          </p>
        </div>
        {transactions.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Clear all transaction history?')) clearHistory()
            }}
            className="text-xs text-white/20 hover:text-red-400 font-body transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filter tabs */}
      {transactions.length > 0 && (
        <div className="flex gap-1.5 p-1 rounded-xl bg-panel-900 border border-panel-border w-fit">
          {(['all', 'pending', 'success', 'failed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-body font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${
                filter === f
                  ? 'bg-panel-600 text-white'
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              {f} {counts[f as keyof typeof counts] > 0 && `(${counts[f as keyof typeof counts]})`}
            </button>
          ))}
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 gap-3 text-white/20">
          <span className="text-4xl">◎</span>
          <p className="font-body text-sm">
            {transactions.length === 0
              ? 'No transactions yet'
              : `No ${filter} transactions`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 max-h-[520px] overflow-y-auto pr-0.5 scrollbar-thin">
          {filtered.map((tx) => (
            <TxCard key={tx.id} tx={tx} />
          ))}
        </div>
      )}
    </div>
  )
}
