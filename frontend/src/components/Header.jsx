import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { EXPLORER_BASE, THM_ADDRESS } from '../config'

const MoonLogo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="56" height="56" aria-label="THM logo">
    <circle cx="100" cy="100" r="100" fill="#0d0d2b" />
    <circle cx="25"  cy="35"  r="1.5" fill="#fff" opacity=".7" />
    <circle cx="165" cy="25"  r="2"   fill="#fff" opacity=".9" />
    <circle cx="175" cy="80"  r="1.5" fill="#fff" opacity=".6" />
    <circle cx="15"  cy="140" r="2"   fill="#fff" opacity=".8" />
    <circle cx="185" cy="155" r="1.5" fill="#fff" opacity=".7" />
    <circle cx="60"  cy="170" r="1"   fill="#fff" opacity=".5" />
    <circle cx="130" cy="70"  r="42"  fill="#f5c842" />
    <circle cx="150" cy="55"  r="32"  fill="#0d0d2b" />
    <text x="100" y="158" textAnchor="middle" fontFamily="Arial,sans-serif"
          fontSize="36" fill="#f5c842" fontWeight="bold" letterSpacing="3">THM</text>
  </svg>
)

export default function Header() {
  const { address, isConnected } = useAccount()
  const { connect }    = useConnect()
  const { disconnect } = useDisconnect()

  return (
    <header className="header">
      <div className="header-brand">
        <MoonLogo />
        <div>
          <h1>ToTheMoon</h1>
          <span className="ticker">THM · Ethereum Sepolia Testnet</span>
        </div>
      </div>

      <div className="header-actions">
        <a
          href={`${EXPLORER_BASE}/address/${THM_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-ghost"
        >
          Etherscan ↗
        </a>

        {isConnected ? (
          <div className="wallet-info">
            <span className="address-badge">
              {address.slice(0, 6)}…{address.slice(-4)}
            </span>
            <button className="btn btn-outline" onClick={() => disconnect()}>
              Disconnect
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => connect({ connector: injected() })}
          >
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  )
}
