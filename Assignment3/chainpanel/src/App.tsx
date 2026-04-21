import { Header } from '@/components/Header'
import { WalletPanel } from '@/components/WalletPanel'
import { ProductForm } from '@/components/ProductForm'
import { TxHistoryPanel } from '@/components/TxHistoryPanel'
import { StatsBar } from '@/components/StatsBar'
import { ToastContainer } from '@/components/Toast'

export default function App() {
  return (
    <div className="min-h-screen bg-panel-900 text-white font-body antialiased">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero label */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="text-amber-400 text-xs font-body font-semibold uppercase tracking-[0.2em]">
              Web3 Dashboard
            </span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
            Product Transaction
            <br />
            <span className="text-amber-400">Interface</span>
          </h1>
          <p className="text-white/40 font-body text-sm mt-2 max-w-md">
            Sign and broadcast product-linked transactions to the Ethereum blockchain using
            MetaMask.
          </p>
        </div>

        {/* Stats */}
        <StatsBar />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
          {/* Left column: wallet */}
          <div className="flex flex-col gap-6">
            <WalletPanel />

            {/* Info card */}
            <div className="rounded-2xl border border-panel-border bg-panel-800 p-5">
              <h3 className="font-display font-bold text-white text-sm mb-3">How it works</h3>
              <ol className="flex flex-col gap-2.5">
                {[
                  'Connect MetaMask wallet',
                  'Fill in product details',
                  'Optionally sign the message',
                  'Send the transaction',
                  'Track status in history',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs font-body text-white/50">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-panel-600 border border-panel-border flex items-center justify-center text-amber-400 font-display font-bold text-[10px]">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Security note */}
            <div className="rounded-2xl border border-panel-border bg-panel-800 p-5">
              <h3 className="font-display font-bold text-white text-sm mb-2 flex items-center gap-2">
                <span className="text-emerald-400">🔒</span> Security
              </h3>
              <ul className="flex flex-col gap-1.5">
                {[
                  'Private keys never leave MetaMask',
                  'All inputs validated client-side',
                  'Duplicate tx prevention (10s window)',
                  'No backend — fully client-side',
                ].map((note) => (
                  <li key={note} className="text-xs font-body text-white/40 flex items-start gap-2">
                    <span className="text-emerald-400/70 flex-shrink-0">✓</span>
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right column: form + history */}
          <div className="flex flex-col gap-6">
            <ProductForm />
            <TxHistoryPanel />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-panel-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-white/20 text-xs font-body">
          <p>ChainPanel — Ethereum Transaction Dashboard</p>
          <div className="flex items-center gap-4">
            <a
              href="https://sepolia.etherscan.io"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white/50 transition-colors"
            >
              Sepolia Explorer ↗
            </a>
            <a
              href="https://metamask.io"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white/50 transition-colors"
            >
              MetaMask ↗
            </a>
          </div>
        </footer>
      </main>

      <ToastContainer />
    </div>
  )
}
