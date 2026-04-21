import { useState, useEffect, useCallback } from 'react'
import { useWalletStore } from '@/hooks/store'
import { useTransaction } from '@/hooks/useTransaction'
import { validateProductForm, calcTotalEth } from '@/utils/formatters'
import { ProductFormData, ProductFormErrors } from '@/types'

const INITIAL_FORM: ProductFormData = {
  productId: '',
  productName: '',
  quantity: '',
  pricePerUnit: '',
  receiverAddress: '',
}

const Field = ({
  label,
  id,
  error,
  hint,
  children,
}: {
  label: string
  id: string
  error?: string
  hint?: string
  children: React.ReactNode
}) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-xs font-body font-semibold text-white/50 uppercase tracking-widest">
      {label}
    </label>
    {children}
    {hint && !error && <p className="text-xs text-white/30 font-body">{hint}</p>}
    {error && <p className="text-xs text-red-400 font-body">{error}</p>}
  </div>
)

const inputClass = (error?: string) =>
  `w-full rounded-xl px-4 py-3 font-mono text-sm text-white placeholder-white/20 bg-panel-700 border transition-all outline-none focus:ring-2 focus:ring-amber-500/40 ${
    error ? 'border-red-500/60' : 'border-panel-border focus:border-amber-500/50'
  }`

export const ProductForm = () => {
  const { isConnected } = useWalletStore()
  const { isSigning, isSending, lastSignature, gasEstimate, signProduct, sendProduct, estimateProductGas } =
    useTransaction()

  const [form, setForm] = useState<ProductFormData>(INITIAL_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [showPreview, setShowPreview] = useState(false)
  const [signatureVisible, setSignatureVisible] = useState(false)

  const totalEth = calcTotalEth(form.quantity, form.pricePerUnit)

  const handleChange = (field: keyof ProductFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleBlur = (field: keyof ProductFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  // Debounced gas estimate
  const debouncedEstimate = useCallback(() => {
    const errs = validateProductForm(form)
    if (Object.keys(errs).length === 0 && isConnected) {
      estimateProductGas(form)
    }
  }, [form, isConnected, estimateProductGas])

  useEffect(() => {
    const t = setTimeout(debouncedEstimate, 800)
    return () => clearTimeout(t)
  }, [debouncedEstimate])

  // Validate on change
  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      setErrors(validateProductForm(form))
    }
  }, [form, touched])

  const isValid = Object.keys(validateProductForm(form)).length === 0

  const handleSign = async () => {
    const errs = validateProductForm(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setTouched(Object.fromEntries(Object.keys(INITIAL_FORM).map((k) => [k, true])))
      return
    }
    await signProduct(form)
    setSignatureVisible(true)
  }

  const handleSend = async () => {
    const errs = validateProductForm(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setTouched(Object.fromEntries(Object.keys(INITIAL_FORM).map((k) => [k, true])))
      return
    }
    setShowPreview(false)
    const ok = await sendProduct(form)
    if (ok) setForm(INITIAL_FORM)
  }

  const isProcessing = isSigning || isSending

  return (
    <div className="rounded-2xl border border-panel-border bg-panel-800 p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-lg leading-none">
            New Transaction
          </h2>
          <p className="text-white/40 text-xs font-body mt-0.5">
            Send product data to the blockchain
          </p>
        </div>
        {isValid && isConnected && (
          <span className="text-xs text-emerald-400 font-body px-2.5 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20">
            Ready
          </span>
        )}
      </div>

      {!isConnected && (
        <div className="rounded-xl bg-amber-950/40 border border-amber-900/50 px-4 py-3 text-sm text-amber-300 font-body">
          ⚠️ Connect your wallet to send transactions.
        </div>
      )}

      {/* Form Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Product ID" id="productId" error={touched.productId ? errors.productId : undefined} hint="Alphanumeric, hyphens allowed">
          <input
            id="productId"
            className={inputClass(touched.productId ? errors.productId : undefined)}
            placeholder="e.g. PROD-001"
            value={form.productId}
            onChange={(e) => handleChange('productId', e.target.value)}
            onBlur={() => handleBlur('productId')}
            disabled={isProcessing}
          />
        </Field>

        <Field label="Product Name" id="productName" error={touched.productName ? errors.productName : undefined}>
          <input
            id="productName"
            className={inputClass(touched.productName ? errors.productName : undefined)}
            placeholder="e.g. Wireless Headphones"
            value={form.productName}
            onChange={(e) => handleChange('productName', e.target.value)}
            onBlur={() => handleBlur('productName')}
            disabled={isProcessing}
          />
        </Field>

        <Field label="Quantity" id="quantity" error={touched.quantity ? errors.quantity : undefined}>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            className={inputClass(touched.quantity ? errors.quantity : undefined)}
            placeholder="e.g. 10"
            value={form.quantity}
            onChange={(e) => handleChange('quantity', e.target.value)}
            onBlur={() => handleBlur('quantity')}
            disabled={isProcessing}
          />
        </Field>

        <Field label="Price per Unit (ETH)" id="pricePerUnit" error={touched.pricePerUnit ? errors.pricePerUnit : undefined}>
          <input
            id="pricePerUnit"
            type="number"
            min="0.000001"
            step="0.000001"
            className={inputClass(touched.pricePerUnit ? errors.pricePerUnit : undefined)}
            placeholder="e.g. 0.001"
            value={form.pricePerUnit}
            onChange={(e) => handleChange('pricePerUnit', e.target.value)}
            onBlur={() => handleBlur('pricePerUnit')}
            disabled={isProcessing}
          />
        </Field>
      </div>

      <Field label="Receiver Address" id="receiverAddress" error={touched.receiverAddress ? errors.receiverAddress : undefined} hint="0x… Ethereum wallet address">
        <input
          id="receiverAddress"
          className={inputClass(touched.receiverAddress ? errors.receiverAddress : undefined)}
          placeholder="0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
          value={form.receiverAddress}
          onChange={(e) => handleChange('receiverAddress', e.target.value)}
          onBlur={() => handleBlur('receiverAddress')}
          disabled={isProcessing}
        />
      </Field>

      {/* Total + Gas */}
      {(parseFloat(totalEth) > 0 || gasEstimate) && (
        <div className="rounded-xl bg-panel-700 border border-panel-border p-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-white/40 text-xs font-body uppercase tracking-widest mb-1">
              Total Value
            </p>
            <p className="text-amber-400 font-display font-bold text-xl">
              {totalEth} <span className="text-sm font-semibold">ETH</span>
            </p>
            <p className="text-white/30 text-xs font-body">
              {form.quantity || '0'} × {form.pricePerUnit || '0'} ETH
            </p>
          </div>
          {gasEstimate && (
            <div>
              <p className="text-white/40 text-xs font-body uppercase tracking-widest mb-1">
                Gas Estimate
              </p>
              <p className="text-sky-400 font-mono text-xs break-all">{gasEstimate}</p>
            </div>
          )}
        </div>
      )}

      {/* Preview toggle */}
      {isValid && (
        <button
          onClick={() => setShowPreview((v) => !v)}
          className="text-xs text-white/40 hover:text-white/70 font-body underline text-left transition-colors"
        >
          {showPreview ? '▲ Hide' : '▼ Preview'} transaction message
        </button>
      )}

      {showPreview && isValid && (
        <pre className="rounded-xl bg-panel-900 border border-panel-border p-4 text-xs text-white/60 font-mono overflow-x-auto leading-relaxed animate-fade-in">
{`=== ChainPanel Product Transaction ===
Product ID   : ${form.productId}
Product Name : ${form.productName}
Quantity     : ${form.quantity}
Price/Unit   : ${form.pricePerUnit} ETH
Total        : ${totalEth} ETH
Receiver     : ${form.receiverAddress}
Timestamp    : ${new Date().toISOString()}`}
        </pre>
      )}

      {/* Signature display */}
      {lastSignature && signatureVisible && (
        <div className="rounded-xl bg-emerald-950/30 border border-emerald-900/50 p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <p className="text-emerald-400 text-xs font-body font-semibold uppercase tracking-widest">
              ✓ Signed
            </p>
            <button
              onClick={() => setSignatureVisible(false)}
              className="text-white/30 hover:text-white/60 text-xs"
            >
              ✕
            </button>
          </div>
          <p className="text-white/50 font-mono text-xs break-all leading-relaxed">
            {lastSignature}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleSign}
          disabled={isProcessing || !isConnected}
          className="flex-1 rounded-xl border border-panel-border bg-panel-700 hover:bg-panel-600 active:scale-95 text-white font-display font-semibold py-3 px-4 text-sm transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSigning ? (
            <>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white/70 animate-spin" />
              Signing…
            </>
          ) : (
            '✍ Sign Message'
          )}
        </button>

        <button
          onClick={handleSend}
          disabled={isProcessing || !isConnected}
          className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-panel-900 font-display font-bold py-3 px-4 text-sm transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSending ? (
            <>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-panel-900/30 border-t-panel-900 animate-spin" />
              Sending…
            </>
          ) : (
            '⚡ Send Transaction'
          )}
        </button>
      </div>

      {/* Reset */}
      <button
        onClick={() => {
          setForm(INITIAL_FORM)
          setErrors({})
          setTouched({})
          setShowPreview(false)
          setSignatureVisible(false)
        }}
        disabled={isProcessing}
        className="text-xs text-white/20 hover:text-white/50 font-body transition-colors self-start"
      >
        Reset form
      </button>
    </div>
  )
}
