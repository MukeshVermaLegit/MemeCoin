import { useState } from 'react'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseUnits } from 'viem'
import { THM_ADDRESS, THM_ABI, EXPLORER_BASE } from '../config'

export default function BurnTokens() {
  const [amount, setAmount] = useState('')

  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash })

  const handleBurn = () => {
    const parsed = parseFloat(amount)
    if (!amount || isNaN(parsed) || parsed <= 0) return
    reset()
    writeContract({
      address:      THM_ADDRESS,
      abi:          THM_ABI,
      functionName: 'burn',
      args:         [parseUnits(amount, 18)],
    })
  }

  const busy = isPending || isConfirming
  const label = isPending ? 'Confirm in wallet…' : isConfirming ? 'Burning…' : 'Burn 🔥'

  return (
    <section className="card">
      <h2>Burn THM 🔥</h2>
      <p className="hint">
        Burning permanently removes tokens from circulation, reducing total supply forever.
        This action is irreversible.
      </p>

      <div className="input-row">
        <input
          type="number"
          className="input"
          placeholder="Amount to burn"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          min="0"
          disabled={busy}
        />
        <button className="btn btn-danger" onClick={handleBurn} disabled={busy || !amount}>
          {label}
        </button>
      </div>

      {isSuccess && txHash && (
        <div className="tx-success">
          ✅ Tokens burned!{' '}
          <a href={`${EXPLORER_BASE}/tx/${txHash}`} target="_blank" rel="noreferrer">
            View transaction ↗
          </a>
        </div>
      )}

      {error && (
        <div className="tx-error">
          ❌ {error.shortMessage ?? error.message}
        </div>
      )}
    </section>
  )
}
