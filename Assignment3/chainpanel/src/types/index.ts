// ─── Wallet ──────────────────────────────────────────────────────────────────

export interface WalletState {
  address: string | null
  balance: string | null
  chainId: number | null
  isConnecting: boolean
  isConnected: boolean
  ensName: string | null
}

// ─── Network ──────────────────────────────────────────────────────────────────

export interface NetworkInfo {
  chainId: number
  name: string
  currency: string
  explorerUrl: string
  rpcUrl?: string
}

// ─── Product / Transaction ────────────────────────────────────────────────────

export interface ProductFormData {
  productId: string
  productName: string
  quantity: string
  pricePerUnit: string
  receiverAddress: string
}

export interface ProductFormErrors {
  productId?: string
  productName?: string
  quantity?: string
  pricePerUnit?: string
  receiverAddress?: string
}

export type TxStatus = 'pending' | 'success' | 'failed' | 'signed'

export interface TxRecord {
  id: string
  hash: string
  signature?: string
  product: ProductFormData
  totalEth: string
  status: TxStatus
  timestamp: number
  chainId: number
  from: string
}

// ─── Toast ────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'pending' | 'info'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
}
