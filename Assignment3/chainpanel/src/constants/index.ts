import { NetworkInfo } from '@/types'

export const SUPPORTED_NETWORKS: Record<number, NetworkInfo> = {
  1: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    currency: 'ETH',
    explorerUrl: 'https://etherscan.io',
  },
  11155111: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    currency: 'ETH',
    explorerUrl: 'https://sepolia.etherscan.io',
  },
  137: {
    chainId: 137,
    name: 'Polygon Mainnet',
    currency: 'MATIC',
    explorerUrl: 'https://polygonscan.com',
  },
  80001: {
    chainId: 80001,
    name: 'Mumbai Testnet',
    currency: 'MATIC',
    explorerUrl: 'https://mumbai.polygonscan.com',
  },
}

export const TARGET_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID ?? 11155111)

export const ETHERSCAN_URL =
  import.meta.env.VITE_ETHERSCAN_URL ?? 'https://sepolia.etherscan.io'

export const LS_KEYS = {
  TRANSACTIONS: 'chainpanel_txs',
  THEME: 'chainpanel_theme',
} as const

export const PRODUCT_REGISTRY_ABI = [
  'event ProductAdded(address indexed sender, string productId, string productName, uint256 quantity, uint256 priceWei, uint256 timestamp)',
  'function addProduct(string calldata productId, string calldata productName, uint256 quantity, uint256 priceWei) external payable',
  'function getProducts() external view returns (tuple(address sender, string productId, string productName, uint256 quantity, uint256 priceWei, uint256 timestamp)[])',
]

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS ?? ''
