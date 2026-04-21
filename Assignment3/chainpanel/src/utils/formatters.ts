import { ethers } from 'ethers'
import { ProductFormData, ProductFormErrors } from '@/types'

// ─── Address Helpers ──────────────────────────────────────────────────────────

export const shortenAddress = (addr: string): string =>
  `${addr.slice(0, 6)}…${addr.slice(-4)}`

export const isValidAddress = (addr: string): boolean => {
  try {
    ethers.getAddress(addr)
    return true
  } catch {
    return false
  }
}

// ─── Number / ETH Formatting ─────────────────────────────────────────────────

export const formatEth = (wei: bigint | string, decimals = 6): string => {
  const value = ethers.formatEther(wei)
  return parseFloat(value).toFixed(decimals).replace(/\.?0+$/, '')
}

export const etherToWei = (eth: string): bigint => ethers.parseEther(eth)

export const formatTimestamp = (ts: number): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts))
}

export const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

// ─── Product Form Validation ──────────────────────────────────────────────────

export const validateProductForm = (data: ProductFormData): ProductFormErrors => {
  const errors: ProductFormErrors = {}

  if (!data.productId.trim()) errors.productId = 'Product ID is required'
  else if (!/^[A-Za-z0-9_-]{1,32}$/.test(data.productId.trim()))
    errors.productId = 'Only letters, numbers, hyphens, underscores (max 32 chars)'

  if (!data.productName.trim()) errors.productName = 'Product name is required'
  else if (data.productName.trim().length > 100)
    errors.productName = 'Name must be ≤ 100 characters'

  if (!data.quantity) errors.quantity = 'Quantity is required'
  else if (!/^\d+$/.test(data.quantity) || Number(data.quantity) <= 0)
    errors.quantity = 'Must be a positive integer'

  if (!data.pricePerUnit) errors.pricePerUnit = 'Price per unit is required'
  else if (isNaN(Number(data.pricePerUnit)) || Number(data.pricePerUnit) <= 0)
    errors.pricePerUnit = 'Must be a positive number'

  if (!data.receiverAddress.trim()) errors.receiverAddress = 'Receiver address is required'
  else if (!isValidAddress(data.receiverAddress.trim()))
    errors.receiverAddress = 'Invalid Ethereum address'

  return errors
}

export const calcTotalEth = (qty: string, price: string): string => {
  const q = parseFloat(qty)
  const p = parseFloat(price)
  if (isNaN(q) || isNaN(p) || q <= 0 || p <= 0) return '0'
  return (q * p).toFixed(8).replace(/\.?0+$/, '')
}

// ─── Encode product data for tx.data ─────────────────────────────────────────

export const encodeProductData = (data: ProductFormData): string => {
  const coder = ethers.AbiCoder.defaultAbiCoder()
  return coder.encode(
    ['string', 'string', 'uint256', 'uint256'],
    [
      data.productId.trim(),
      data.productName.trim(),
      BigInt(data.quantity),
      etherToWei(calcTotalEth(data.quantity, data.pricePerUnit)),
    ]
  )
}

// ─── Copy to clipboard ────────────────────────────────────────────────────────

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
