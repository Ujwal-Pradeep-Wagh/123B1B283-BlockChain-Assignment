import { useState, useCallback } from 'react'
import { useToastStore, useTxStore, useWalletStore } from './store'
import {
  signProductMessage,
  sendProductTransaction,
  estimateGas,
  isDuplicateTransaction,
  clearTxHistory,
  loadTxHistory,
} from '@/services/transactionService'
import { encodeProductData, calcTotalEth } from '@/utils/formatters'
import { ProductFormData } from '@/types'
import { SUPPORTED_NETWORKS, TARGET_CHAIN_ID } from '@/constants'

export const useTransaction = () => {
  const { address, chainId } = useWalletStore()
  const { addToast, removeToast } = useToastStore()
  const { addTx, updateTxStatus, clearAll, setTransactions } = useTxStore()

  const [isSigning, setIsSigning] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [lastSignature, setLastSignature] = useState<string | null>(null)
  const [gasEstimate, setGasEstimate] = useState<string | null>(null)

  // ─── Estimate Gas ──────────────────────────────────────────────────────────

  const estimateProductGas = useCallback(
    async (data: ProductFormData) => {
      if (!address) return
      try {
        const totalEth = calcTotalEth(data.quantity, data.pricePerUnit)
        const encodedData = encodeProductData(data)
        const est = await estimateGas(address, data.receiverAddress, totalEth, encodedData)
        setGasEstimate(est)
      } catch {
        setGasEstimate('Estimation failed — proceed with caution')
      }
    },
    [address]
  )

  // ─── Sign Message ──────────────────────────────────────────────────────────

  const signProduct = useCallback(
    async (data: ProductFormData): Promise<string | null> => {
      if (!address) {
        addToast('error', 'Wallet not connected')
        return null
      }
      setIsSigning(true)
      const tid = addToast('pending', 'Awaiting signature…', 'Check MetaMask', 0)
      try {
        const sig = await signProductMessage(data)
        setLastSignature(sig)
        removeToast(tid)
        addToast('success', 'Message signed!', sig.slice(0, 20) + '…')
        return sig
      } catch (err: unknown) {
        removeToast(tid)
        const msg = err instanceof Error ? err.message : 'Signing failed'
        if (!msg.toLowerCase().includes('rejected') && !msg.toLowerCase().includes('denied'))
          addToast('error', 'Signing failed', msg)
        return null
      } finally {
        setIsSigning(false)
      }
    },
    [address, addToast, removeToast]
  )

  // ─── Send Transaction ──────────────────────────────────────────────────────

  const sendProduct = useCallback(
    async (data: ProductFormData): Promise<boolean> => {
      if (!address) {
        addToast('error', 'Wallet not connected')
        return false
      }
      if (chainId !== TARGET_CHAIN_ID) {
        const target = SUPPORTED_NETWORKS[TARGET_CHAIN_ID]
        addToast('error', 'Wrong network', `Please switch to ${target?.name ?? 'Sepolia'}`)
        return false
      }
      if (isDuplicateTransaction(data)) {
        addToast('error', 'Duplicate detected', 'Same product sent within last 10 seconds')
        return false
      }

      setIsSending(true)
      const tid = addToast('pending', 'Broadcasting transaction…', 'Confirm in MetaMask', 0)
      try {
        const record = await sendProductTransaction(data, address, chainId!)
        addTx(record)
        removeToast(tid)
        addToast('success', 'Transaction sent!', `Hash: ${record.hash.slice(0, 16)}…`)

        // Poll for status update (1 min max)
        let attempts = 0
        const poll = setInterval(() => {
          attempts++
          const stored = loadTxHistory().find((t: { hash: string }) => t.hash === record.hash)
          if (stored && stored.status !== 'pending') {
            updateTxStatus(record.hash, stored.status)
            if (stored.status === 'success') addToast('success', 'Confirmed on-chain! ✓')
            if (stored.status === 'failed') addToast('error', 'Transaction failed on-chain')
            clearInterval(poll)
          }
          if (attempts > 60) clearInterval(poll)
        }, 1000)

        return true
      } catch (err: unknown) {
        removeToast(tid)
        const msg = err instanceof Error ? err.message : 'Transaction failed'
        if (!msg.toLowerCase().includes('rejected') && !msg.toLowerCase().includes('denied'))
          addToast('error', 'Transaction failed', msg)
        return false
      } finally {
        setIsSending(false)
      }
    },
    [address, chainId, addToast, removeToast, addTx, updateTxStatus]
  )

  // ─── Clear history ─────────────────────────────────────────────────────────

  const clearHistory = useCallback(() => {
    clearTxHistory()
    clearAll()
    setTransactions([])
    addToast('info', 'History cleared')
  }, [clearAll, setTransactions, addToast])

  return {
    isSigning,
    isSending,
    lastSignature,
    gasEstimate,
    signProduct,
    sendProduct,
    estimateProductGas,
    clearHistory,
  }
}
