import { useState, useEffect, useRef } from 'react'
import { useAccount, useReadContract, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { THM_ADDRESS, LOCK_ADDRESS, THM_ABI, LOCK_ABI, EXPLORER_BASE } from '../config'

// ── Countdown hook ────────────────────────────────────────────────────────────
function useCountdown(unlockTimestamp) {
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (!unlockTimestamp) return
    const update = () => {
      const now = Math.floor(Date.now() / 1000)
      setRemaining(Math.max(0, Number(unlockTimestamp) - now))
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [unlockTimestamp])

  return remaining
}

function formatCountdown(secs) {
  if (secs <= 0) return 'Unlocked!'
  const d = Math.floor(secs / 86400)
  const h = Math.floor((secs % 86400) / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  return `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`
}

function fmt(value) {
  if (value === undefined || value === null) return '…'
  return Number(formatUnits(value, 18)).toLocaleString(undefined, { maximumFractionDigits: 2 })
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function LockPanel() {
  const { address, isConnected } = useAccount()
  const [lockAmount, setLockAmount] = useState('')

  // ── Reads ──────────────────────────────────────────────────────────────────
  const { data: lockInfo } = useReadContracts({
    contracts: [
      { address: LOCK_ADDRESS, abi: LOCK_ABI, functionName: 'beneficiary' },
      { address: LOCK_ADDRESS, abi: LOCK_ABI, functionName: 'unlockTime'  },
      { address: THM_ADDRESS,  abi: THM_ABI,  functionName: 'balanceOf', args: [LOCK_ADDRESS] },
    ],
  })

  const beneficiary   = lockInfo?.[0]?.result
  const unlockTime    = lockInfo?.[1]?.result
  const lockedBalance = lockInfo?.[2]?.result

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address:      THM_ADDRESS,
    abi:          THM_ABI,
    functionName: 'allowance',
    args:         [address ?? '0x0000000000000000000000000000000000000000', LOCK_ADDRESS],
    query:        { enabled: !!address },
  })

  const countdown  = useCountdown(unlockTime)
  const isUnlocked = unlockTime !== undefined && countdown === 0

  // ── Writes ─────────────────────────────────────────────────────────────────
  const { writeContract: doApprove,  data: approveTx,  isPending: approving,  reset: resetApprove  } = useWriteContract()
  const { writeContract: doLock,     data: lockTx,     isPending: locking,    reset: resetLock     } = useWriteContract()
  const { writeContract: doRelease,  data: releaseTx,  isPending: releasing,  reset: resetRelease,
          error: releaseError } = useWriteContract()

  const { isSuccess: approveConfirmed } = useWaitForTransactionReceipt({ hash: approveTx })
  const { isSuccess: lockConfirmed    } = useWaitForTransactionReceipt({ hash: lockTx    })
  const { isSuccess: releaseConfirmed } = useWaitForTransactionReceipt({ hash: releaseTx })

  // Store amount for use after approval confirms
  const pendingAmountRef = useRef(0n)

  // After approval confirmed → trigger lock
  useEffect(() => {
    if (approveConfirmed && pendingAmountRef.current > 0n) {
      const amount = pendingAmountRef.current
      pendingAmountRef.current = 0n
      refetchAllowance()
      doLock({ address: LOCK_ADDRESS, abi: LOCK_ABI, functionName: 'lock', args: [amount] })
    }
  }, [approveConfirmed]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Derived ────────────────────────────────────────────────────────────────
  const amountBN = lockAmount && !isNaN(lockAmount) && parseFloat(lockAmount) > 0
    ? parseUnits(lockAmount, 18)
    : 0n

  const needsApproval = allowance !== undefined && amountBN > 0n && allowance < amountBN
  const isBeneficiary = address && beneficiary &&
    address.toLowerCase() === beneficiary.toLowerCase()

  const handleLockAction = () => {
    if (!amountBN) return
    if (needsApproval) {
      pendingAmountRef.current = amountBN
      resetApprove()
      doApprove({
        address: THM_ADDRESS, abi: THM_ABI, functionName: 'approve',
        args: [LOCK_ADDRESS, amountBN],
      })
    } else {
      resetLock()
      doLock({ address: LOCK_ADDRESS, abi: LOCK_ABI, functionName: 'lock', args: [amountBN] })
    }
  }

  const lockBusy    = approving || locking
  const lockLabel   = approving ? 'Approving…' : locking ? 'Locking…'
    : needsApproval ? 'Approve & Lock' : 'Lock THM'

  return (
    <section className="card lock-card">
      <h2>Token Lock 🔒</h2>

      <div className="lock-info-grid">
        <div className="lock-stat">
          <span className="lbl">Locked THM</span>
          <span className="val">{fmt(lockedBalance)}</span>
        </div>

        <div className="lock-stat">
          <span className="lbl">Unlock In</span>
          <span className={`val countdown${isUnlocked ? ' unlocked' : ''}`}>
            {unlockTime !== undefined ? formatCountdown(countdown) : '…'}
          </span>
        </div>

        <div className="lock-stat">
          <span className="lbl">Unlock Date</span>
          <span className="val" style={{ fontSize: '0.95rem' }}>
            {unlockTime
              ? new Date(Number(unlockTime) * 1000).toLocaleString()
              : '…'}
          </span>
        </div>

        <div className="lock-stat wide">
          <span className="lbl">Beneficiary</span>
          {beneficiary ? (
            <a
              href={`${EXPLORER_BASE}/address/${beneficiary}`}
              target="_blank"
              rel="noreferrer"
              className="mono-link"
            >
              {beneficiary} ↗
            </a>
          ) : (
            <span className="val">…</span>
          )}
        </div>
      </div>

      {isConnected && (
        <>
          <hr className="divider" />
          <p className="hint">Lock your THM tokens for the same duration as the current lock contract.</p>

          <div className="input-row">
            <input
              type="number"
              className="input"
              placeholder="Amount to lock"
              value={lockAmount}
              onChange={e => setLockAmount(e.target.value)}
              min="0"
              disabled={lockBusy}
            />
            <button
              className="btn btn-primary"
              onClick={handleLockAction}
              disabled={lockBusy || !amountBN}
            >
              {lockLabel}
            </button>
          </div>

          {lockConfirmed && lockTx && (
            <div className="tx-success">
              ✅ Tokens locked!{' '}
              <a href={`${EXPLORER_BASE}/tx/${lockTx}`} target="_blank" rel="noreferrer">View ↗</a>
            </div>
          )}

          {isBeneficiary && isUnlocked && (
            <button
              className="btn btn-gold btn-full"
              style={{ marginTop: '1rem' }}
              onClick={() => { resetRelease(); doRelease({ address: LOCK_ADDRESS, abi: LOCK_ABI, functionName: 'release' }) }}
              disabled={releasing}
            >
              {releasing ? 'Releasing…' : '🎉 Release Tokens'}
            </button>
          )}

          {releaseConfirmed && releaseTx && (
            <div className="tx-success" style={{ marginTop: '0.6rem' }}>
              ✅ Tokens released!{' '}
              <a href={`${EXPLORER_BASE}/tx/${releaseTx}`} target="_blank" rel="noreferrer">View ↗</a>
            </div>
          )}

          {releaseError && (
            <div className="tx-error" style={{ marginTop: '0.6rem' }}>
              ❌ {releaseError.shortMessage ?? releaseError.message}
            </div>
          )}
        </>
      )}
    </section>
  )
}
