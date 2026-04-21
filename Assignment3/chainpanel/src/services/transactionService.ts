import { ethers } from 'ethers'
import { getSigner, getProvider } from './walletService'
import { ProductFormData, TxRecord } from '@/types'
import { encodeProductData, calcTotalEth, etherToWei, generateId } from '@/utils/formatters'
import { LS_KEYS } from '@/constants'

// ─── LocalStorage helpers ─────────────────────────────────────────────────────

export const loadTxHistory = (): TxRecord[] => {
  try {
    const raw = localStorage.getItem(LS_KEYS.TRANSACTIONS)
    return raw ? (JSON.parse(raw) as TxRecord[]) : []
  } catch {
    return []
  }
}

export const saveTxHistory = (txs: TxRecord[]): void => {
  localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(txs))
}

export const clearTxHistory = (): void => {
  localStorage.removeItem(LS_KEYS.TRANSACTIONS)
}

// ─── Signing ──────────────────────────────────────────────────────────────────

export const signProductMessage = async (data: ProductFormData): Promise<string> => {
  const signer = await getSigner()
  const totalEth = calcTotalEth(data.quantity, data.pricePerUnit)
  const message = [
    '=== ChainPanel Product Transaction ===',
    `Product ID   : ${data.productId}`,
    `Product Name : ${data.productName}`,
    `Quantity     : ${data.quantity}`,
    `Price/Unit   : ${data.pricePerUnit} ETH`,
    `Total        : ${totalEth} ETH`,
    `Receiver     : ${data.receiverAddress}`,
    `Timestamp    : ${new Date().toISOString()}`,
  ].join('\n')
  return signer.signMessage(message)
}

// ─── Gas Estimation ───────────────────────────────────────────────────────────

export const estimateGas = async (
  from: string,
  to: string,
  valueEth: string,
  data: string
): Promise<string> => {
  const provider = getProvider()
  const gas = await provider.estimateGas({
    from,
    to,
    value: etherToWei(valueEth),
    data,
  })
  // return readable gwei price too
  const feeData = await provider.getFeeData()
  const gasPriceGwei = feeData.gasPrice
    ? parseFloat(ethers.formatUnits(feeData.gasPrice, 'gwei')).toFixed(2)
    : 'unknown'
  return `~${gas.toString()} gas units @ ${gasPriceGwei} gwei`
}

// ─── Send Transaction ─────────────────────────────────────────────────────────

export const sendProductTransaction = async (
  data: ProductFormData,
  from: string,
  chainId: number
): Promise<TxRecord> => {
  const signer = await getSigner()
  const totalEth = calcTotalEth(data.quantity, data.pricePerUnit)
  const encodedData = encodeProductData(data)

  const txResponse = await signer.sendTransaction({
    to: data.receiverAddress,
    value: etherToWei(totalEth),
    data: encodedData,
  })

  const record: TxRecord = {
    id: generateId(),
    hash: txResponse.hash,
    product: data,
    totalEth,
    status: 'pending',
    timestamp: Date.now(),
    chainId,
    from,
  }

  // Persist immediately as pending
  const history = loadTxHistory()
  history.unshift(record)
  saveTxHistory(history)

  // Wait for 1 confirmation in background — callers can await this
  txResponse.wait(1).then((receipt) => {
    const updated = loadTxHistory()
    const idx = updated.findIndex((t) => t.hash === txResponse.hash)
    if (idx !== -1) {
      updated[idx].status = receipt?.status === 1 ? 'success' : 'failed'
      saveTxHistory(updated)
    }
  })

  return record
}

// ─── Check for duplicate ──────────────────────────────────────────────────────

export const isDuplicateTransaction = (data: ProductFormData): boolean => {
  const history = loadTxHistory()
  const TEN_SECONDS = 10_000
  return history.some(
    (tx) =>
      tx.product.productId === data.productId &&
      tx.product.receiverAddress === data.receiverAddress &&
      Date.now() - tx.timestamp < TEN_SECONDS
  )
}
