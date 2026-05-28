import { useAccount, useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { THM_ADDRESS, THM_ABI, EXPLORER_BASE } from '../config'

export default function WalletPanel() {
  const { address } = useAccount()

  const { data: balance } = useReadContract({
    address: THM_ADDRESS,
    abi:     THM_ABI,
    functionName: 'balanceOf',
    args:    [address],
  })

  const formatted = balance !== undefined
    ? Number(formatUnits(balance, 18)).toLocaleString(undefined, { maximumFractionDigits: 4 })
    : '…'

  const addToMetaMask = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address:  THM_ADDRESS,
            symbol:   'THM',
            decimals: 18,
          },
        },
      })
    } catch (e) {
      console.error('wallet_watchAsset failed', e)
    }
  }

  return (
    <section className="card">
      <h2>Your Wallet</h2>

      <div className="wallet-address-row">
        <span className="field-label">Address</span>
        <a
          href={`${EXPLORER_BASE}/address/${address}`}
          target="_blank"
          rel="noreferrer"
          className="mono-link"
        >
          {address?.slice(0, 10)}…{address?.slice(-8)} ↗
        </a>
      </div>

      <div className="balance-box">
        <span className="balance-label">THM Balance</span>
        <span className="balance-value">{formatted}</span>
      </div>

      <button className="btn btn-secondary" onClick={addToMetaMask} style={{ width: '100%' }}>
        + Add THM to MetaMask
      </button>
    </section>
  )
}
