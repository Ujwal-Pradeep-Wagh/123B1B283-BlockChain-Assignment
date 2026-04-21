import { useCallback, useEffect, useRef } from 'react'
import { useWalletStore, useToastStore, useTxStore } from './store'
import {
  connectWallet,
  getAccounts,
  getBalance,
  getChainId,
  resolveEns,
  resetProviderCache,
} from '@/services/walletService'
import { loadTxHistory } from '@/services/transactionService'

export const useWallet = () => {
  const store = useWalletStore()
  const { addToast } = useToastStore()
  const { setTransactions } = useTxStore()
  const toastIdRef = useRef<string | null>(null)

  // ─── Refresh balance and chain ─────────────────────────────────────────────

  const refreshAccountData = useCallback(async (address: string) => {
    try {
      const [bal, chainId] = await Promise.all([getBalance(address), getChainId()])
      store.setBalance(parseFloat(bal).toFixed(6))
      store.setChainId(chainId)
      // ENS in background
      resolveEns(address).then((name) => store.setEnsName(name))
    } catch {
      // silently fail — network may be unavailable
    }
  }, [store])

  // ─── Connect ───────────────────────────────────────────────────────────────

  const connect = useCallback(async () => {
    store.setConnecting(true)
    const tid = addToast('pending', 'Connecting wallet…', undefined, 0)
    toastIdRef.current = tid
    try {
      const accounts = await connectWallet()
      if (accounts.length === 0) throw new Error('No accounts returned')
      const address = accounts[0]
      store.setAddress(address)
      await refreshAccountData(address)
      // Load persisted tx history filtered by address
      const history = loadTxHistory().filter(
        (t) => t.from.toLowerCase() === address.toLowerCase()
      )
      setTransactions(history)
      useToastStore.getState().removeToast(tid)
      addToast('success', 'Wallet connected', address.slice(0, 10) + '…')
    } catch (err: unknown) {
      useToastStore.getState().removeToast(toastIdRef.current ?? '')
      const msg = err instanceof Error ? err.message : 'Connection failed'
      if (!msg.includes('rejected') && !msg.includes('denied'))
        addToast('error', 'Connection failed', msg)
    } finally {
      store.setConnecting(false)
    }
  }, [store, addToast, refreshAccountData, setTransactions])

  // ─── Disconnect ────────────────────────────────────────────────────────────

  const disconnect = useCallback(() => {
    resetProviderCache()
    store.disconnect()
    addToast('info', 'Wallet disconnected')
  }, [store, addToast])

  // ─── MetaMask event listeners ──────────────────────────────────────────────

  useEffect(() => {
    if (!window.ethereum) return

    const handleAccountsChanged = async (...args: unknown[]) => {
      const accounts = args[0] as string[]
      resetProviderCache()
      if (accounts.length === 0) {
        store.disconnect()
        addToast('info', 'Wallet disconnected')
      } else {
        const address = accounts[0]
        store.setAddress(address)
        await refreshAccountData(address)
        addToast('info', 'Account switched', address.slice(0, 10) + '…')
      }
    }

    const handleChainChanged = (...args: unknown[]) => {
      const chainIdHex = args[0] as string
      resetProviderCache()
      const chainId = parseInt(chainIdHex, 16)
      store.setChainId(chainId)
      addToast('info', 'Network changed', `Chain ID: ${chainId}`)
      // Refresh balance for new network
      if (store.address) refreshAccountData(store.address)
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    // Auto-connect if already authorised
    getAccounts().then(async (accounts) => {
      if (accounts.length > 0) {
        const address = accounts[0]
        store.setAddress(address)
        await refreshAccountData(address)
        const history = loadTxHistory().filter(
          (t) => t.from.toLowerCase() === address.toLowerCase()
        )
        setTransactions(history)
      }
    })

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { ...store, connect, disconnect, refreshAccountData }
}
