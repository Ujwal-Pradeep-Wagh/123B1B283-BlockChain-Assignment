import { create } from 'zustand'
import { Toast, ToastType, TxRecord, WalletState } from '@/types'
import { generateId } from '@/utils/formatters'
import { loadTxHistory } from '@/services/transactionService'

// ─── Wallet Store ─────────────────────────────────────────────────────────────

interface WalletStore extends WalletState {
  setAddress: (addr: string | null) => void
  setBalance: (bal: string | null) => void
  setChainId: (id: number | null) => void
  setConnecting: (v: boolean) => void
  setEnsName: (name: string | null) => void
  disconnect: () => void
}

export const useWalletStore = create<WalletStore>((set) => ({
  address: null,
  balance: null,
  chainId: null,
  isConnecting: false,
  isConnected: false,
  ensName: null,
  setAddress: (addr) => set({ address: addr, isConnected: !!addr }),
  setBalance: (bal) => set({ balance: bal }),
  setChainId: (id) => set({ chainId: id }),
  setConnecting: (v) => set({ isConnecting: v }),
  setEnsName: (name) => set({ ensName: name }),
  disconnect: () =>
    set({ address: null, balance: null, isConnected: false, ensName: null }),
}))

// ─── Toast Store ──────────────────────────────────────────────────────────────

interface ToastStore {
  toasts: Toast[]
  addToast: (type: ToastType, title: string, message?: string, duration?: number) => string
  removeToast: (id: string) => void
  updateToast: (id: string, patch: Partial<Toast>) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (type, title, message, duration = 5000) => {
    const id = generateId()
    set((s) => ({ toasts: [...s.toasts, { id, type, title, message, duration }] }))
    if (duration > 0 && type !== 'pending') {
      setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
      }, duration)
    }
    return id
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  updateToast: (id, patch) =>
    set((s) => ({
      toasts: s.toasts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),
}))

// ─── Transaction Store ────────────────────────────────────────────────────────

interface TxStore {
  transactions: TxRecord[]
  addTx: (tx: TxRecord) => void
  updateTxStatus: (hash: string, status: TxRecord['status']) => void
  setTransactions: (txs: TxRecord[]) => void
  clearAll: () => void
}

export const useTxStore = create<TxStore>((set) => ({
  transactions: loadTxHistory(),
  addTx: (tx) =>
    set((s) => {
      const next = [tx, ...s.transactions]
      return { transactions: next }
    }),
  updateTxStatus: (hash, status) =>
    set((s) => ({
      transactions: s.transactions.map((t) => (t.hash === hash ? { ...t, status } : t)),
    })),
  setTransactions: (txs) => set({ transactions: txs }),
  clearAll: () => set({ transactions: [] }),
}))
