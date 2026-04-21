/**
 * contractService.ts
 * ------------------
 * Optional: integrates with the deployed ProductRegistry smart contract.
 * Set VITE_CONTRACT_ADDRESS in your .env to enable.
 *
 * Usage:
 *   import { getContractProducts, addProductViaContract } from './contractService'
 */

import { ethers, Contract } from 'ethers'
import { getSigner, getProvider } from './walletService'
import { PRODUCT_REGISTRY_ABI, CONTRACT_ADDRESS } from '@/constants'
import { ProductFormData } from '@/types'
import { etherToWei, calcTotalEth } from '@/utils/formatters'

const getContract = (withSigner = false): Contract => {
  if (!CONTRACT_ADDRESS) throw new Error('VITE_CONTRACT_ADDRESS is not set')
  const runner = withSigner
    ? (null as unknown as ethers.Signer) // placeholder, resolved below
    : getProvider()
  return new Contract(CONTRACT_ADDRESS, PRODUCT_REGISTRY_ABI, runner)
}

export const getContractProducts = async () => {
  const contract = getContract(false)
  return contract.getProducts()
}

export const addProductViaContract = async (data: ProductFormData) => {
  const signer = await getSigner()
  const contract = new Contract(CONTRACT_ADDRESS, PRODUCT_REGISTRY_ABI, signer)
  const totalEth = calcTotalEth(data.quantity, data.pricePerUnit)
  const priceWei = etherToWei(totalEth)

  const tx = await contract.addProduct(
    data.productId,
    data.productName,
    BigInt(data.quantity),
    priceWei,
    { value: priceWei }
  )
  return tx.wait()
}

export const listenToProductAdded = (
  callback: (sender: string, productId: string, productName: string) => void
) => {
  const contract = getContract(false)
  contract.on(
    'ProductAdded',
    (sender: string, productId: string, productName: string) => {
      callback(sender, productId, productName)
    }
  )
  return () => contract.removeAllListeners('ProductAdded')
}
