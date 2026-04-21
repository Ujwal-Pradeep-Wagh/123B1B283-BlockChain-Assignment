# ⛓ ChainPanel — Web3 Product Transaction Dashboard

A production-ready dApp for signing and sending product-linked Ethereum transactions via MetaMask.

---

## 📂 Folder Structure

```
chainpanel/
├── contracts/
│   └── ProductRegistry.sol        # Optional Solidity contract
├── public/
├── src/
│   ├── components/
│   │   ├── Header.tsx             # Nav + theme toggle
│   │   ├── WalletPanel.tsx        # Connect / display wallet
│   │   ├── ProductForm.tsx        # Transaction form with validation
│   │   ├── TxHistoryPanel.tsx     # Filterable transaction history
│   │   ├── StatsBar.tsx           # Aggregate stats
│   │   └── Toast.tsx              # Notification system
│   ├── constants/
│   │   └── index.ts               # Network map, ABI, env vars
│   ├── hooks/
│   │   ├── store.ts               # Zustand stores (wallet, toast, tx)
│   │   ├── useWallet.ts           # Wallet connection logic
│   │   └── useTransaction.ts      # Sign + send logic
│   ├── services/
│   │   ├── walletService.ts       # ethers.js provider/signer helpers
│   │   ├── transactionService.ts  # Send, sign, localStorage
│   │   └── contractService.ts     # Smart contract integration (optional)
│   ├── types/
│   │   ├── index.ts               # All TypeScript interfaces
│   │   └── ethereum.d.ts          # window.ethereum typings
│   ├── utils/
│   │   └── formatters.ts          # Address, ETH, validation utilities
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
cd chainpanel
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env — set VITE_CHAIN_ID=11155111 for Sepolia
```

### 3. Run development server

```bash
npm run dev
# Opens at http://localhost:5173
```

### 4. Build for production

```bash
npm run build
npm run preview
```

---

## 🔗 Blockchain Interaction Logic

### Provider & Signer (walletService.ts)

We use **ethers v6 BrowserProvider** to wrap `window.ethereum`:

```typescript
const provider = new ethers.BrowserProvider(window.ethereum)
const signer = await provider.getSigner()
```

Provider is cached as a singleton. `resetProviderCache()` is called on account/chain changes so MetaMask events always get a fresh provider.

### Wallet Events

```typescript
window.ethereum.on('accountsChanged', handler)
window.ethereum.on('chainChanged', handler)
```

Both are cleaned up via `removeListener` in `useWallet`'s `useEffect` return.

### Signing (personal_sign)

```typescript
const sig = await signer.signMessage(message)
// Internally calls eth_sign / personal_sign
```

The message is human-readable (not a hash) so MetaMask shows the plaintext.

### Gas Estimation

```typescript
const gas = await provider.estimateGas({ from, to, value, data })
const feeData = await provider.getFeeData()
```

Displayed before user confirms the send.

### Send Transaction

```typescript
const txResponse = await signer.sendTransaction({
  to: receiverAddress,
  value: ethers.parseEther(totalEth),
  data: encodedProductData,   // ABI-encoded product fields
})
const receipt = await txResponse.wait(1)
```

Product data is ABI-encoded using `ethers.AbiCoder.defaultAbiCoder()` and included in `tx.data`. This lets a smart contract decode it on-chain if needed.

### Duplicate Prevention

A 10-second window check prevents accidental double-sends by comparing `productId + receiverAddress + timestamp` in localStorage.

---

## 🧪 How to Test (MetaMask + Sepolia)

1. Install [MetaMask](https://metamask.io/download/) browser extension
2. Add Sepolia testnet in MetaMask → Networks → Sepolia
3. Get free Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com) or [faucet.sepolia.dev](https://faucet.sepolia.dev)
4. Run `npm run dev` and open http://localhost:5173
5. Click **Connect MetaMask** → approve in extension
6. Fill in the product form:
   - Product ID: `PROD-001`
   - Name: `Test Widget`
   - Quantity: `2`
   - Price: `0.001` ETH
   - Receiver: any valid 0x address
7. Click **Sign Message** → confirm in MetaMask (no gas)
8. Click **Send Transaction** → confirm in MetaMask (costs gas)
9. Watch the transaction appear in history with `Pending` → `Confirmed`
10. Click the hash to view on Sepolia Etherscan

---

## 🏗 Smart Contract Deployment (Optional)

Deploy `contracts/ProductRegistry.sol` to Sepolia using [Remix IDE](https://remix.ethereum.org):

1. Open Remix → paste `ProductRegistry.sol`
2. Compile with Solidity 0.8.24
3. Deploy with **Injected Provider (MetaMask)** on Sepolia
4. Copy the deployed address → set `VITE_CONTRACT_ADDRESS=0x...` in `.env`
5. Uncomment `contractService.ts` calls in `useTransaction.ts` to route through the contract

---

## 🚀 Optional Enhancements

| Feature | Implementation hint |
|---------|-------------------|
| ENS names | Already implemented via `resolveEns()` using mainnet provider |
| Dark/Light toggle | `Header.tsx` — toggles `dark` class on `<html>` |
| QR code for address | Add `qrcode.react` package, render `<QRCodeSVG value={address}/>` |
| Copy to clipboard | `copyToClipboard()` util already in `formatters.ts` |
| Contract event listener | `listenToProductAdded()` in `contractService.ts` |
| Pagination in history | Slice `transactions` array by page index |
| Export history as CSV | Map `TxRecord[]` to CSV string and trigger download |
| Multi-chain support | Extend `SUPPORTED_NETWORKS` map in `constants/index.ts` |

---

## 🔐 Security Notes

- **Never store or log private keys** — MetaMask handles all signing
- All form inputs validated before any blockchain call
- `window.ethereum` typed via `ethereum.d.ts` — no unsafe `any` casts
- Environment variables prefixed with `VITE_` (public) — never put secrets here
- Duplicate transaction guard prevents accidental double-spends
