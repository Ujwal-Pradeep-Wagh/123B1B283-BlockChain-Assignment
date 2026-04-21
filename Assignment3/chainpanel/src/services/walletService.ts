import { ethers, BrowserProvider, JsonRpcSigner } from 'ethers'
import { SUPPORTED_NETWORKS, TARGET_CHAIN_ID } from '@/constants'
import { NetworkInfo } from '@/types'

// Singleton provider / signer cache
let _provider: BrowserProvider | null = null
let _signer: JsonRpcSigner | null = null

export const getProvider = (): BrowserProvider => {
  if (!window.ethereum) throw new Error('MetaMask is not installed')
  if (!_provider) _provider = new ethers.BrowserProvider(window.ethereum)
  return _provider
}

export const getSigner = async (): Promise<JsonRpcSigner> => {
  const provider = getProvider()
  if (!_signer) _signer = await provider.getSigner()
  return _signer
}

export const resetProviderCache = () => {
  _provider = null
  _signer = null
}

// ─── Wallet Connection ────────────────────────────────────────────────────────

export const connectWallet = async (): Promise<string[]> => {
  if (!window.ethereum) throw new Error('MetaMask not detected')
  const accounts = await window.ethereum.request({
    method: 'eth_requestAccounts',
  })
  return accounts as string[]
}

export const getAccounts = async (): Promise<string[]> => {
  if (!window.ethereum) return []
  const accounts = await window.ethereum.request({ method: 'eth_accounts' })
  return accounts as string[]
}

export const getBalance = async (address: string): Promise<string> => {
  const provider = getProvider()
  const bal = await provider.getBalance(address)
  return ethers.formatEther(bal)
}

export const getChainId = async (): Promise<number> => {
  const provider = getProvider()
  const network = await provider.getNetwork()
  return Number(network.chainId)
}

export const resolveEns = async (address: string): Promise<string | null> => {
  try {
    // ENS only on mainnet — use a mainnet provider for lookup
    const mainnetProvider = new ethers.JsonRpcProvider('https://cloudflare-eth.com')
    return await mainnetProvider.lookupAddress(address)
  } catch {
    return null
  }
}

// ─── Network Management ───────────────────────────────────────────────────────

export const getCurrentNetwork = async (): Promise<NetworkInfo | null> => {
  const chainId = await getChainId()
  return SUPPORTED_NETWORKS[chainId] ?? null
}

export const switchNetwork = async (chainId: number): Promise<void> => {
  const hexChainId = `0x${chainId.toString(16)}`
  const networkInfo = SUPPORTED_NETWORKS[chainId]
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: hexChainId }],
    })
  } catch (err: unknown) {
    // Error code 4902 = chain not added yet → add it
    const rpcErr = err as { code?: number }
    if (rpcErr.code === 4902 && networkInfo?.rpcUrl) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: hexChainId,
            chainName: networkInfo.name,
            nativeCurrency: { name: networkInfo.currency, symbol: networkInfo.currency, decimals: 18 },
            rpcUrls: [networkInfo.rpcUrl],
            blockExplorerUrls: [networkInfo.explorerUrl],
          },
        ],
      })
    } else {
      throw err
    }
  }
}

export const isCorrectNetwork = async (): Promise<boolean> => {
  const chainId = await getChainId()
  return chainId === TARGET_CHAIN_ID
}
