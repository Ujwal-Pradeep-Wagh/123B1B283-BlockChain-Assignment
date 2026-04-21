import { useTxStore } from '@/hooks/store'
import { useWalletStore } from '@/hooks/store'

export const StatsBar = () => {
  const { transactions } = useTxStore()
  const { isConnected } = useWalletStore()

  if (!isConnected || transactions.length === 0) return null

  const confirmed = transactions.filter((t) => t.status === 'success').length
  const pending = transactions.filter((t) => t.status === 'pending').length
  const totalEth = transactions
    .filter((t) => t.status === 'success')
    .reduce((sum, t) => sum + parseFloat(t.totalEth || '0'), 0)

  const stats = [
    { label: 'Total Txs', value: transactions.length, color: 'text-white' },
    { label: 'Confirmed', value: confirmed, color: 'text-emerald-400' },
    { label: 'Pending', value: pending, color: 'text-amber-400' },
    {
      label: 'Volume Sent',
      value: `${totalEth.toFixed(6)} ETH`,
      color: 'text-sky-400',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-panel-border bg-panel-800 px-4 py-3"
        >
          <p className="text-white/30 text-xs font-body uppercase tracking-widest mb-1">
            {s.label}
          </p>
          <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
        </div>
      ))}
    </div>
  )
}
