import { useReadContracts } from 'wagmi'
import { THM_ADDRESS, THM_ABI } from '../config'

function fmt(value) {
  if (value === undefined || value === null) return '…'
  const divisor = 10n ** 18n
  return (value / divisor).toLocaleString()
}

export default function TokenStats() {
  const { data } = useReadContracts({
    contracts: [
      { address: THM_ADDRESS, abi: THM_ABI, functionName: 'TOTAL_SUPPLY' },
      { address: THM_ADDRESS, abi: THM_ABI, functionName: 'totalSupply'  },
    ],
  })

  const initialSupply = data?.[0]?.result
  const currentSupply = data?.[1]?.result
  const burned        = initialSupply != null && currentSupply != null
    ? initialSupply - currentSupply
    : undefined

  return (
    <section className="card stats-card">
      <h2>Token Statistics</h2>
      <div className="stats-row">
        <div className="stat">
          <span className="stat-label">Initial Supply</span>
          <span className="stat-value">{fmt(initialSupply)} THM</span>
        </div>
        <div className="stat circulating">
          <span className="stat-label">Circulating Supply</span>
          <span className="stat-value">{fmt(currentSupply)} THM</span>
        </div>
        <div className="stat burn">
          <span className="stat-label">Total Burned 🔥</span>
          <span className="stat-value">{fmt(burned)} THM</span>
        </div>
      </div>
    </section>
  )
}
