import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import Header from './components/Header'
import TokenStats from './components/TokenStats'
import WalletPanel from './components/WalletPanel'
import BurnTokens from './components/BurnTokens'
import LockPanel from './components/LockPanel'
import { EXPLORER_BASE, THM_ADDRESS, LOCK_ADDRESS } from './config'

export default function App() {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  const wrongNetwork = isConnected && chainId !== sepolia.id

  return (
    <div className="app">
      <Header />

      {wrongNetwork && (
        <div className="network-warning">
          <span>⚠️ Wrong network detected — you are on chain ID {chainId}. This app uses <strong>Ethereum Sepolia</strong>.</span>
          <button className="btn btn-primary" onClick={() => switchChain({ chainId: sepolia.id })}>
            Switch to Sepolia
          </button>
        </div>
      )}

      <main className="main-grid">
        <TokenStats />

        {isConnected ? (
          <>
            <WalletPanel />
            <BurnTokens />
          </>
        ) : (
          <div className="card connect-prompt">
            <div className="prompt-icon">🚀</div>
            <p>Connect your MetaMask wallet to view your THM balance, burn tokens, and interact with the token lock.</p>
          </div>
        )}

        <LockPanel />
      </main>

      <footer>
        <p>
          Token:{' '}
          <a href={`${EXPLORER_BASE}/address/${THM_ADDRESS}`} target="_blank" rel="noreferrer">
            {THM_ADDRESS}
          </a>
          {' · '}
          Lock:{' '}
          <a href={`${EXPLORER_BASE}/address/${LOCK_ADDRESS}`} target="_blank" rel="noreferrer">
            {LOCK_ADDRESS}
          </a>
        </p>
        <p style={{ marginTop: '0.4rem' }}>Ethereum Sepolia Testnet · ERC-20 · Fixed Supply · Renounced Ownership</p>
      </footer>
    </div>
  )
}
